/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CloudflareKvNamespace } from './rateLimit';

export interface DoiConfirmEnv {
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  BREVO_DOUBLE_OPT_IN?: string;
  NEWSLETTER_CONFIRM_SECRET?: string;
  NEWSLETTER_KV?: CloudflareKvNamespace;
  PUBLIC_SITE_URL?: string;
}

export type DoiTokenLanguage = 'pt' | 'es' | 'en';

interface StoredDoiRecord {
  version: 1;
  status: 'pending' | 'consumed';
  createdAt: string;
  expiresAt: string;
  consumedAt?: string;
  language: DoiTokenLanguage;
  source: string;
  ivHex: string;
  cipherHex: string;
}

export interface DoiTokenMintInput {
  email: string;
  language: DoiTokenLanguage;
  source: string;
  ttlSeconds?: number;
}

export interface DoiTokenMintResult {
  token: string;
  jti: string;
  expiresAt: string;
}

export interface DoiConfirmVerificationResult {
  confirmed: boolean;
  conversionEligible: boolean;
  conversionToken?: string;
  language: DoiTokenLanguage;
  source?: string;
  reason:
    | 'confirmed'
    | 'doi_disabled'
    | 'not_configured'
    | 'invalid_token'
    | 'expired_token'
    | 'token_reused'
    | 'not_in_list'
    | 'provider_error';
}

const DEFAULT_DOI_TTL_SECONDS = 48 * 60 * 60; // 48 hours
const BREVO_API_BASE_URL = 'https://api.brevo.com/v3';
const DEFAULT_BREVO_TIMEOUT_MS = 8000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function deriveHmacKey(secret: string): Promise<CryptoKey> {
  const keyMaterial = new TextEncoder().encode(`embarque:doi:hmac:v1:${secret}`);
  const digest = await crypto.subtle.digest('SHA-256', keyMaterial);
  return crypto.subtle.importKey('raw', digest, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const keyMaterial = new TextEncoder().encode(`embarque:doi:aes:v1:${secret}`);
  const digest = await crypto.subtle.digest('SHA-256', keyMaterial);
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

async function encryptEmail(email: string, secret: string): Promise<{ ivHex: string; cipherHex: string }> {
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(email.trim().toLowerCase());
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  return { ivHex: bytesToHex(iv), cipherHex: bytesToHex(encrypted) };
}

async function decryptEmail(ivHex: string, cipherHex: string, secret: string): Promise<string | null> {
  const iv = hexToBytes(ivHex);
  const cipher = hexToBytes(cipherHex);
  if (!iv || !cipher || iv.length !== 12) return null;
  try {
    const key = await deriveAesKey(secret);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      cipher as BufferSource
    );
    return new TextDecoder().decode(plain).trim().toLowerCase();
  } catch {
    return null;
  }
}

export function isDoiConfirmationConfigured(env: DoiConfirmEnv): boolean {
  const secret = (env.NEWSLETTER_CONFIRM_SECRET || '').trim();
  return secret.length >= 32 && Boolean(env.NEWSLETTER_KV && typeof env.NEWSLETTER_KV.get === 'function');
}

/**
 * Generates an opaque, HMAC-signed, single-use confirmation token and stores
 * an AES-GCM encrypted email reference in KV (zero plaintext PII in URL or token).
 */
export async function mintDoiConfirmationToken(
  env: DoiConfirmEnv,
  input: DoiTokenMintInput,
  now: () => Date = () => new Date()
): Promise<DoiTokenMintResult | null> {
  if (!isDoiConfirmationConfigured(env) || !env.NEWSLETTER_KV) {
    return null;
  }

  const secret = env.NEWSLETTER_CONFIRM_SECRET!.trim();
  const jtiBytes = crypto.getRandomValues(new Uint8Array(16));
  const jti = bytesToHex(jtiBytes);
  const ttlSeconds = Math.max(300, Math.min(input.ttlSeconds ?? DEFAULT_DOI_TTL_SECONDS, 7 * 24 * 3600));
  const createdAtDate = now();
  const expiresAtDate = new Date(createdAtDate.getTime() + ttlSeconds * 1000);
  const expUnix = Math.floor(expiresAtDate.getTime() / 1000);

  const payloadText = `v1.${jti}.${expUnix}`;
  const hmacKey = await deriveHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', hmacKey, new TextEncoder().encode(payloadText));
  const token = `${payloadText}.${toBase64Url(new Uint8Array(sigBuf))}`;

  const { ivHex, cipherHex } = await encryptEmail(input.email, secret);
  const record: StoredDoiRecord = {
    version: 1,
    status: 'pending',
    createdAt: createdAtDate.toISOString(),
    expiresAt: expiresAtDate.toISOString(),
    language: input.language,
    source: input.source,
    ivHex,
    cipherHex,
  };

  await env.NEWSLETTER_KV.put(`doi:tok:${jti}`, JSON.stringify(record), {
    expirationTtl: ttlSeconds,
  });

  return {
    token,
    jti,
    expiresAt: record.expiresAt,
  };
}

/**
 * Verifies a single-use opaque DOI confirmation token against:
 * 1. HMAC signature & expiry
 * 2. KV single-use lock (prevents token replay)
 * 3. Live Brevo contact lookup proving active membership in listId (9)
 *    without emailBlacklisted or listUnsubscribed.
 */
export async function verifyDoiConfirmationToken(
  token: string,
  env: DoiConfirmEnv,
  listId: number,
  options?: {
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    now?: () => Date;
  }
): Promise<DoiConfirmVerificationResult> {
  const defaultLang: DoiTokenLanguage = 'pt';
  const doiEnabled = (env.BREVO_DOUBLE_OPT_IN || '').trim().toLowerCase() === 'true';
  if (!doiEnabled) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'doi_disabled' };
  }

  const apiKey = (env.BREVO_API_KEY || '').trim();
  if (!apiKey || !isDoiConfirmationConfigured(env) || !env.NEWSLETTER_KV) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'not_configured' };
  }

  const trimmed = (token || '').trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  const [, jti, expRaw, sigB64] = parts;
  if (!/^[0-9a-f]{32}$/.test(jti) || !/^\d+$/.test(expRaw)) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  const providedSig = fromBase64Url(sigB64);
  if (!providedSig || providedSig.length !== 32) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  const secret = env.NEWSLETTER_CONFIRM_SECRET!.trim();
  const payloadText = `v1.${jti}.${expRaw}`;
  const hmacKey = await deriveHmacKey(secret);
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign('HMAC', hmacKey, new TextEncoder().encode(payloadText))
  );
  if (!constantTimeEqualBytes(providedSig, expectedSig)) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  const nowDate = (options?.now ?? (() => new Date()))();
  const expUnix = Number.parseInt(expRaw, 10);
  if (!Number.isFinite(expUnix) || Math.floor(nowDate.getTime() / 1000) > expUnix) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'expired_token' };
  }

  const kvKey = `doi:tok:${jti}`;
  const rawRecord = await env.NEWSLETTER_KV.get(kvKey);
  if (!rawRecord) {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  let record: StoredDoiRecord;
  try {
    record = JSON.parse(rawRecord) as StoredDoiRecord;
  } catch {
    return { confirmed: false, conversionEligible: false, language: defaultLang, reason: 'invalid_token' };
  }

  const lang: DoiTokenLanguage =
    record.language === 'es' || record.language === 'en' ? record.language : 'pt';

  // Replay protection: token can only ever confirm once
  if (record.status === 'consumed') {
    return { confirmed: false, conversionEligible: false, language: lang, reason: 'token_reused' };
  }

  const email = await decryptEmail(record.ivHex, record.cipherHex, secret);
  if (!email) {
    return { confirmed: false, conversionEligible: false, language: lang, reason: 'invalid_token' };
  }

  // Prove active membership in exclusive Brevo listId (9) directly against Brevo
  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_BREVO_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`${BREVO_API_BASE_URL}/contacts/${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'api-key': apiKey,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (res.status !== 200) {
      return {
        confirmed: false,
        conversionEligible: false,
        language: lang,
        reason: res.status === 404 ? 'not_in_list' : 'provider_error',
      };
    }

    const contact = (await res.json().catch(() => ({}))) as {
      emailBlacklisted?: boolean;
      listIds?: number[];
      listUnsubscribed?: number[];
    };

    const lists = Array.isArray(contact.listIds) ? contact.listIds : [];
    const unsub = Array.isArray(contact.listUnsubscribed) ? contact.listUnsubscribed : [];

    const isVerifiedMember =
      contact.emailBlacklisted !== true &&
      !unsub.includes(listId) &&
      lists.includes(listId);

    if (!isVerifiedMember) {
      return {
        confirmed: false,
        conversionEligible: false,
        language: lang,
        reason: 'not_in_list',
      };
    }

    // Lock token as consumed (and clear ciphertext so even short-lived encrypted email is purged)
    const consumedRecord: StoredDoiRecord = {
      ...record,
      status: 'consumed',
      consumedAt: nowDate.toISOString(),
      ivHex: '',
      cipherHex: '',
    };
    const remainingTtl = Math.max(60, expUnix - Math.floor(nowDate.getTime() / 1000));
    await env.NEWSLETTER_KV.put(kvKey, JSON.stringify(consumedRecord), {
      expirationTtl: remainingTtl,
    });

    return {
      confirmed: true,
      conversionEligible: true,
      conversionToken: jti,
      language: lang,
      source: record.source,
      reason: 'confirmed',
    };
  } catch {
    return {
      confirmed: false,
      conversionEligible: false,
      language: lang,
      reason: 'provider_error',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function verifyBearerDiagnosticsToken(
  authHeader: string | null,
  expectedToken: string
): Promise<boolean> {
  if (!authHeader || !expectedToken) return false;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) return false;
  const provided = match[1].trim();
  if (!provided) return false;

  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(provided)),
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(expectedToken)),
  ]);
  return constantTimeEqualBytes(new Uint8Array(providedHash), new Uint8Array(expectedHash));
}
