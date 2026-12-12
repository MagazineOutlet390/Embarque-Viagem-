/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  RateLimitEnv,
  RateLimiterAdapter,
  enforceNewsletterRateLimit,
  extractClientIp,
} from './rateLimit';
import {
  DoiConfirmEnv,
  isDoiConfirmationConfigured,
  mintDoiConfirmationToken,
  verifyDoiConfirmationToken,
} from './newsletterConfirm';

export type NewsletterLanguage = 'pt' | 'es' | 'en';
export type NewsletterLocale = 'pt-BR' | 'es-419' | 'en-US';

export type NewsletterPublicStatus =
  | 'received'
  | 'rate_limited'
  | 'validation_error'
  | 'service_unavailable';

export type NewsletterInternalOutcome =
  | 'subscribed_new'
  | 'subscribed_attached_list'
  | 'doi_pending_new_contact'
  | 'doi_pending_existing_contact'
  | 'already_subscribed'
  | 'duplicate_race'
  | 'contact_unsubscribed'
  | 'contact_suppressed'
  | 'honeypot_rejected'
  | 'rate_limited_ip'
  | 'rate_limited_email'
  | 'missing_api_key'
  | 'missing_list_id'
  | 'invalid_list_id'
  | 'doi_not_configured'
  | 'provider_timeout'
  | 'provider_network_error'
  | 'provider_rate_limited'
  | 'provider_upstream_error';

export type NewsletterErrorCode =
  | 'INVALID_EMAIL'
  | 'CONSENT_REQUIRED'
  | 'INVALID_SUBMISSION'
  | 'EMPTY_PAYLOAD'
  | 'INVALID_JSON'
  | 'INVALID_PAYLOAD'
  | 'PAYLOAD_TOO_LARGE'
  | 'METHOD_NOT_ALLOWED'
  | 'FORBIDDEN_ORIGIN'
  | 'RATE_LIMITED'
  | 'SERVICE_UNAVAILABLE';

export interface NewsletterApiEnv extends RateLimitEnv, DoiConfirmEnv {
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  BREVO_DOUBLE_OPT_IN?: string;
  BREVO_DOI_TEMPLATE_ID?: string;
  BREVO_DOI_REDIRECT_URL?: string;
  NEWSLETTER_CONFIRM_SECRET?: string;
  HEALTH_DIAGNOSTICS_TOKEN?: string;
  PUBLIC_SITE_URL?: string;
  ENABLE_INDEXING?: string;
  NODE_ENV?: string;
}

export interface NewsletterSubmission {
  email: string;
  name: string;
  language: NewsletterLanguage;
  source: string;
  consentGiven: true;
  consentDate: string;
}

export interface NewsletterQueue {
  send(submission: NewsletterSubmission): Promise<void>;
}

export interface NewsletterHandlerOptions {
  // The fetch entry point always supplies this option, even without a binding.
  enqueue?: (submission: NewsletterSubmission) => Promise<void>;
  isDevLocal?: boolean;
  fetchImpl?: typeof fetch;
  rateLimiter?: RateLimiterAdapter;
  timeoutMs?: number;
  now?: () => Date;
  /**
   * Minimum response duration floor (ms) for contact-state branches to mitigate
   * timing side-channels between 1-request (existing/suppressed) and 2-request (new) paths.
   * Defaults to 650ms in production; configurable in automated tests.
   */
  minResponseMs?: number;
  /**
   * Maximum random CSPRNG jitter (ms) added above minResponseMs.
   * Defaults to 60ms in production; configurable in automated tests.
   */
  maxJitterMs?: number;
}

export const NEWSLETTER_CONSENT_VERSION = 'v1.0-2026-12';
export const NEWSLETTER_MAX_BODY_BYTES = 8192;
export const BREVO_API_BASE_URL = 'https://api.brevo.com/v3';
const DEFAULT_BREVO_TIMEOUT_MS = 8000;
const DEFAULT_MIN_RESPONSE_MS = 650;
const DEFAULT_MAX_JITTER_MS = 60;

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const LANGUAGE_TO_LOCALE: Record<NewsletterLanguage, NewsletterLocale> = {
  pt: 'pt-BR',
  es: 'es-419',
  en: 'en-US',
};

/**
 * Exact uniform public messages (Missão 26-C) — identical across new, existing,
 * other-list, unsubscribed, suppressed, duplicate, and DOI-pending states so
 * contact status can never be enumerated.
 */
export const UNIFORM_RECEIVED_MESSAGES: Record<NewsletterLanguage, string> = {
  pt: 'Solicitação recebida. Caso necessário, você receberá instruções por e-mail.',
  es: 'Solicitud recibida. Si es necesario, recibirás instrucciones por correo electrónico.',
  en: 'Request received. If necessary, you will receive further instructions by email.',
};

const LOCALIZED_ERROR_MESSAGES: Record<
  NewsletterLanguage,
  {
    invalidEmail: string;
    consentRequired: string;
    rateLimited: string;
    serviceUnavailable: string;
    invalidSubmission: string;
    payloadTooLarge: string;
    invalidJson: string;
    methodNotAllowed: string;
    forbiddenOrigin: string;
    confirmUnavailable: string;
    confirmSuccess: string;
    confirmNeutralInvalid: string;
  }
> = {
  pt: {
    invalidEmail: 'Informe um endereço de e-mail válido.',
    consentRequired: 'É necessário confirmar o consentimento para receber a newsletter por e-mail.',
    rateLimited: 'Muitas tentativas em sequência. Aguarde alguns minutos antes de tentar novamente.',
    serviceUnavailable:
      'O serviço de newsletter está temporariamente indisponível. Tente novamente em alguns instantes.',
    invalidSubmission: 'Não foi possível validar sua solicitação. Verifique os campos e tente novamente.',
    payloadTooLarge: 'A requisição excede o tamanho máximo permitido.',
    invalidJson: 'Formato de requisição inválido.',
    methodNotAllowed: 'Método não permitido. Utilize POST.',
    forbiddenOrigin: 'Origem da requisição não autorizada.',
    confirmUnavailable: 'A confirmação de newsletter não está disponível no momento.',
    confirmSuccess: 'Inscrição confirmada na newsletter do Embarque.',
    confirmNeutralInvalid:
      'Não foi possível validar este link de confirmação. Ele pode ter expirado ou já ter sido utilizado.',
  },
  es: {
    invalidEmail: 'Ingresa una dirección de correo electrónico válida.',
    consentRequired: 'Es obligatorio confirmar el consentimiento para recibir la newsletter por correo.',
    rateLimited: 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.',
    serviceUnavailable:
      'El servicio de newsletter no está disponible temporalmente. Inténtalo de nuevo en unos minutos.',
    invalidSubmission: 'No pudimos validar tu solicitud. Revisa los datos e inténtalo nuevamente.',
    payloadTooLarge: 'La solicitud supera el tamaño máximo permitido.',
    invalidJson: 'Formato de solicitud no válido.',
    methodNotAllowed: 'Método no permitido. Utiliza POST.',
    forbiddenOrigin: 'Origen de la solicitud no autorizado.',
    confirmUnavailable: 'La confirmación de la newsletter no está disponible en este momento.',
    confirmSuccess: 'Suscripción confirmada en la newsletter de Embarque.',
    confirmNeutralInvalid:
      'No fue posible validar este enlace de confirmación. Puede haber expirado o ya haber sido utilizado.',
  },
  en: {
    invalidEmail: 'Please enter a valid email address.',
    consentRequired: 'Explicit consent is required to subscribe to the email newsletter.',
    rateLimited: 'Too many attempts in a short period. Please wait a few minutes before trying again.',
    serviceUnavailable:
      'The newsletter service is temporarily unavailable. Please try again in a few moments.',
    invalidSubmission: 'We could not validate your submission. Please check the form and try again.',
    payloadTooLarge: 'The request exceeds the maximum allowed size.',
    invalidJson: 'Invalid request format.',
    methodNotAllowed: 'Method not allowed. Use POST.',
    forbiddenOrigin: 'Request origin is not authorized.',
    confirmUnavailable: 'Newsletter confirmation is currently unavailable.',
    confirmSuccess: 'Your subscription to the Embarque newsletter is confirmed.',
    confirmNeutralInvalid:
      'We could not validate this confirmation link. It may have expired or already been used.',
  },
};

function apiJson(
  payload: Record<string, unknown>,
  status: number,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders,
    },
  });
}

/**
 * Returns the exact uniform public 202 Accepted response for every valid
 * contact-state outcome (new, existing, other list, unsubscribed, suppressed,
 * duplicate race, or DOI pending). Identical HTTP code, JSON keys, byte length,
 * message, and headers prevent contact enumeration.
 */
function uniformAcceptedResponse(lang: NewsletterLanguage): Response {
  return apiJson(
    {
      success: true,
      status: 'received' satisfies NewsletterPublicStatus,
      message: UNIFORM_RECEIVED_MESSAGES[lang],
    },
    202
  );
}

function getCryptoJitterMs(maxJitterMs: number): number {
  if (maxJitterMs <= 0) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % (maxJitterMs + 1);
  }
  return Math.floor(Math.random() * (maxJitterMs + 1));
}

async function enforceUniformResponseDelay(
  startedAt: number,
  minResponseMs: number,
  maxJitterMs: number
): Promise<void> {
  if (minResponseMs <= 0 && maxJitterMs <= 0) return;
  const targetMs = Math.max(0, minResponseMs) + getCryptoJitterMs(Math.max(0, maxJitterMs));
  const elapsed = Date.now() - startedAt;
  const remaining = targetMs - elapsed;
  if (remaining > 0) {
    await new Promise<void>((resolve) => setTimeout(resolve, remaining));
  }
}

export function sanitizeSingleLine(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function normalizeNewsletterLanguage(raw: unknown): NewsletterLanguage {
  if (typeof raw !== 'string') return 'pt';
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'es' || normalized.startsWith('es-')) return 'es';
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en';
  return 'pt';
}

export function sanitizeSignupSource(raw: unknown): string {
  const cleaned = sanitizeSingleLine(raw, 64)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'website';
}

export function parsePositiveInteger(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function isValidEmailAddress(email: string): boolean {
  if (!email || email.length > 254) return false;
  const atIndex = email.indexOf('@');
  if (atIndex <= 0 || atIndex > 64) return false;
  if (email.includes('..')) return false;
  return EMAIL_REGEX.test(email);
}

export function getRuntimeVar(env: NewsletterApiEnv | undefined, key: keyof NewsletterApiEnv): string {
  if (env && Object.prototype.hasOwnProperty.call(env, key)) {
    const fromEnv = env[key];
    return typeof fromEnv === 'string' ? fromEnv.trim() : '';
  }
  if (typeof process !== 'undefined' && process.env) {
    const fromProcess = process.env[key as string];
    if (typeof fromProcess === 'string' && fromProcess.trim()) {
      return fromProcess.trim();
    }
  }
  return '';
}

function isAllowedNewsletterOrigin(
  request: Request,
  env: NewsletterApiEnv,
  isDevLocal: boolean
): boolean {
  const secFetchSite = (request.headers.get('sec-fetch-site') || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const origin = request.headers.get('origin');
  const reqUrl = new URL(request.url);
  const reqHost = reqUrl.hostname.toLowerCase();
  const isLocalReq =
    isDevLocal || reqHost === 'localhost' || reqHost === '127.0.0.1' || reqHost === '::1';

  let configuredHost = '';
  const publicSiteUrl = getRuntimeVar(env, 'PUBLIC_SITE_URL');
  if (publicSiteUrl) {
    try {
      configuredHost = new URL(publicSiteUrl).hostname.toLowerCase();
    } catch {
      configuredHost = '';
    }
  }

  if (!origin) {
    const referer = request.headers.get('referer');
    if (!referer || isLocalReq) return true;
    try {
      const refHost = new URL(referer).hostname.toLowerCase();
      return refHost === reqHost || (Boolean(configuredHost) && refHost === configuredHost);
    } catch {
      return false;
    }
  }

  try {
    const parsedOrigin = new URL(origin);
    const originHost = parsedOrigin.hostname.toLowerCase();

    if (isLocalReq && (originHost === 'localhost' || originHost === '127.0.0.1')) {
      return true;
    }

    if (parsedOrigin.protocol !== 'https:' && !isLocalReq) {
      return false;
    }

    if (originHost === reqHost) return true;
    if (configuredHost && originHost === configuredHost) return true;
    return false;
  } catch {
    return false;
  }
}

export function validateDoiRedirectUrl(rawUrl: string, env: NewsletterApiEnv): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const publicSiteUrl = getRuntimeVar(env, 'PUBLIC_SITE_URL') || 'https://embarqueviagem.com';
    const allowedHost = new URL(publicSiteUrl).hostname.toLowerCase();
    if (parsed.hostname.toLowerCase() !== allowedHost) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Privacy-safe structured observability logger.
 * Internal logs track operational state without ever logging email, name, IP,
 * raw request body, tokens, or API keys.
 */
function logNewsletterEvent(event: {
  outcome: NewsletterInternalOutcome;
  locale: NewsletterLocale;
  source?: string;
  httpStatus: number;
  upstreamStatus?: number;
  rateLimitBackend?: string;
  durationMs: number;
}): void {
  try {
    console.info(
      JSON.stringify({
        service: 'embarque-newsletter',
        ...event,
      })
    );
  } catch {
    // Never break request flow on logging failure
  }
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

interface BrevoContactRecord {
  id?: number;
  emailBlacklisted?: boolean;
  listIds?: number[];
  listUnsubscribed?: number[];
}

interface BrevoErrorPayload {
  code?: string;
  message?: string;
}

export async function processNewsletterSubscription(
  request: Request,
  env: NewsletterApiEnv,
  options: NewsletterHandlerOptions = {}
): Promise<Response> {
  const startedAt = Date.now();
  const isDevLocal = Boolean(options.isDevLocal);
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_BREVO_TIMEOUT_MS;
  const now = options.now ?? (() => new Date());
  const minResponseMs = options.minResponseMs ?? DEFAULT_MIN_RESPONSE_MS;
  const maxJitterMs = options.maxJitterMs ?? DEFAULT_MAX_JITTER_MS;

  // 1. Strict HTTP method enforcement
  if (request.method !== 'POST') {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'METHOD_NOT_ALLOWED' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.methodNotAllowed,
      },
      405,
      { Allow: 'POST' }
    );
  }

  // 2. Origin & Fetch-Metadata validation
  if (!isAllowedNewsletterOrigin(request, env, isDevLocal)) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'FORBIDDEN_ORIGIN' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.forbiddenOrigin,
      },
      403
    );
  }

  // 3. Body size limit (Content-Length pre-check + actual UTF-8 byte length check)
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > NEWSLETTER_MAX_BODY_BYTES) {
      return apiJson(
        {
          success: false,
          status: 'validation_error' satisfies NewsletterPublicStatus,
          code: 'PAYLOAD_TOO_LARGE' satisfies NewsletterErrorCode,
          message: LOCALIZED_ERROR_MESSAGES.pt.payloadTooLarge,
        },
        413
      );
    }
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'INVALID_JSON' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  const rawBytes = new TextEncoder().encode(rawText).byteLength;
  if (rawBytes > NEWSLETTER_MAX_BODY_BYTES) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'PAYLOAD_TOO_LARGE' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.payloadTooLarge,
      },
      413
    );
  }

  if (!rawText.trim()) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'EMPTY_PAYLOAD' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'INVALID_JSON' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'INVALID_PAYLOAD' satisfies NewsletterErrorCode,
        message: LOCALIZED_ERROR_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  const body = parsed as Record<string, unknown>;
  const lang = normalizeNewsletterLanguage(body.language);
  const locale = LANGUAGE_TO_LOCALE[lang];
  const errMsg = LOCALIZED_ERROR_MESSAGES[lang];
  const source = sanitizeSignupSource(body.source);

  // 4. Honeypot anti-bot verification (independent of contact state)
  if (
    (typeof body.website === 'string' && body.website.trim().length > 0) ||
    (typeof body.company === 'string' && body.company.trim().length > 0)
  ) {
    logNewsletterEvent({
      outcome: 'honeypot_rejected',
      locale,
      source,
      httpStatus: 400,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'INVALID_SUBMISSION' satisfies NewsletterErrorCode,
        message: errMsg.invalidSubmission,
      },
      400
    );
  }

  // 5. Email format validation (independent of contact state)
  const email = sanitizeSingleLine(body.email, 254).toLowerCase();
  if (!isValidEmailAddress(email)) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'INVALID_EMAIL' satisfies NewsletterErrorCode,
        message: errMsg.invalidEmail,
      },
      422
    );
  }

  // 6. Explicit email marketing consent verification (strictly separate from GA4 consent)
  if (body.consentGiven !== true) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterPublicStatus,
        code: 'CONSENT_REQUIRED' satisfies NewsletterErrorCode,
        message: errMsg.consentRequired,
      },
      422
    );
  }

  // 7. Rate limiting (hashed IP + hashed email, zero PII stored)
  const clientIp = extractClientIp(request);
  const ipRate = await enforceNewsletterRateLimit(
    env,
    `ip:${clientIp}`,
    { maxRequests: 5, windowSeconds: 600 },
    options.rateLimiter
  );
  if (!ipRate.allowed) {
    logNewsletterEvent({
      outcome: 'rate_limited_ip',
      locale,
      source,
      httpStatus: 429,
      rateLimitBackend: ipRate.backend,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterPublicStatus,
        code: 'RATE_LIMITED' satisfies NewsletterErrorCode,
        message: errMsg.rateLimited,
      },
      429,
      { 'Retry-After': String(ipRate.retryAfterSeconds) }
    );
  }

  const emailRate = await enforceNewsletterRateLimit(
    env,
    `email:${email}`,
    { maxRequests: 3, windowSeconds: 600 },
    options.rateLimiter
  );
  if (!emailRate.allowed) {
    logNewsletterEvent({
      outcome: 'rate_limited_email',
      locale,
      source,
      httpStatus: 429,
      rateLimitBackend: emailRate.backend,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterPublicStatus,
        code: 'RATE_LIMITED' satisfies NewsletterErrorCode,
        message: errMsg.rateLimited,
      },
      429,
      { 'Retry-After': String(emailRate.retryAfterSeconds) }
    );
  }

  // 8. Validate backend-only Brevo configuration BEFORE any external call
  const apiKey = getRuntimeVar(env, 'BREVO_API_KEY');
  if (!apiKey) {
    logNewsletterEvent({
      outcome: 'missing_api_key',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterPublicStatus,
        code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
        message: errMsg.serviceUnavailable,
      },
      503
    );
  }

  const rawListId = getRuntimeVar(env, 'BREVO_LIST_ID');
  const listId = parsePositiveInteger(rawListId);
  if (!rawListId || listId === null) {
    logNewsletterEvent({
      outcome: rawListId ? 'invalid_list_id' : 'missing_list_id',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterPublicStatus,
        code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
        message: errMsg.serviceUnavailable,
      },
      503
    );
  }

  // Optional Double Opt-In configuration (requires template, canonical HTTPS redirect,
  // HMAC secret >= 32 chars, and KV binding for verifiable single-use confirmation)
  const doubleOptInEnabled = getRuntimeVar(env, 'BREVO_DOUBLE_OPT_IN').toLowerCase() === 'true';
  let doiTemplateId: number | null = null;
  let doiRedirectBaseUrl: string | null = null;

  if (doubleOptInEnabled) {
    doiTemplateId = parsePositiveInteger(getRuntimeVar(env, 'BREVO_DOI_TEMPLATE_ID'));
    doiRedirectBaseUrl = validateDoiRedirectUrl(getRuntimeVar(env, 'BREVO_DOI_REDIRECT_URL'), env);
    const hasTokenInfra = isDoiConfirmationConfigured({
      ...env,
      NEWSLETTER_CONFIRM_SECRET: getRuntimeVar(env, 'NEWSLETTER_CONFIRM_SECRET'),
    });
    if (doiTemplateId === null || !doiRedirectBaseUrl || !hasTokenInfra) {
      logNewsletterEvent({
        outcome: 'doi_not_configured',
        locale,
        source,
        httpStatus: 503,
        durationMs: Date.now() - startedAt,
      });
      return apiJson(
        {
          success: false,
          status: 'service_unavailable' satisfies NewsletterPublicStatus,
          code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
          message: errMsg.serviceUnavailable,
        },
        503
      );
    }
  }

  // 9. Prepare sanitized attributes (NOME only sent when non-empty; external schema never modified)
  const name = sanitizeSingleLine(body.name, 120);
  const consentDateIso = now().toISOString();
  if (options.enqueue) {
    try {
      await options.enqueue({ email, name, language: lang, source, consentGiven: true, consentDate: consentDateIso });
      return uniformAcceptedResponse(lang);
    } catch {
      return apiJson(
        {
          success: false,
          status: 'service_unavailable' satisfies NewsletterPublicStatus,
          code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
          message: errMsg.serviceUnavailable,
        },
        503
      );
    }
  }

  const attributes: Record<string, string | boolean> = {
    IDIOMA: locale,
    ORIGEM_CADASTRO: source,
    CONSENTIMENTO_MARKETING: true,
    DATA_CONSENTIMENTO: consentDateIso,
    VERSAO_CONSENTIMENTO: NEWSLETTER_CONSENT_VERSION,
  };
  if (name) {
    attributes.NOME = name;
  }

  const brevoHeaders: Record<string, string> = {
    'api-key': apiKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const encodedEmail = encodeURIComponent(email);

  const sendDoubleOptIn = async (outcomeLabel: 'doi_pending_new_contact' | 'doi_pending_existing_contact') => {
    const minted = await mintDoiConfirmationToken(
      {
        ...env,
        NEWSLETTER_CONFIRM_SECRET: getRuntimeVar(env, 'NEWSLETTER_CONFIRM_SECRET'),
      },
      { email, language: lang, source },
      now
    );

    if (!minted || doiTemplateId === null || !doiRedirectBaseUrl) {
      logNewsletterEvent({
        outcome: 'doi_not_configured',
        locale,
        source,
        httpStatus: 503,
        durationMs: Date.now() - startedAt,
      });
      return apiJson(
        {
          success: false,
          status: 'service_unavailable' satisfies NewsletterPublicStatus,
          code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
          message: errMsg.serviceUnavailable,
        },
        503
      );
    }

    const redirectWithToken = new URL(doiRedirectBaseUrl);
    redirectWithToken.searchParams.set('token', minted.token);

    const doiRes = await fetchWithTimeout(
      fetchImpl,
      `${BREVO_API_BASE_URL}/contacts/doubleOptinConfirmation`,
      {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({
          email,
          attributes,
          includeListIds: [listId],
          templateId: doiTemplateId,
          redirectionUrl: redirectWithToken.toString(),
        }),
      },
      timeoutMs
    );

    if (doiRes.status === 201 || doiRes.status === 204 || doiRes.ok) {
      await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
      logNewsletterEvent({
        outcome: outcomeLabel,
        locale,
        source,
        httpStatus: 202,
        upstreamStatus: doiRes.status,
        durationMs: Date.now() - startedAt,
      });
      return uniformAcceptedResponse(lang);
    }

    return handleBrevoErrorResponse(doiRes, lang, locale, source, startedAt, minResponseMs, maxJitterMs);
  };

  try {
    // 10. Pre-check existing contact state so suppressed/unsubscribed contacts are NEVER auto-reactivated
    const lookupRes = await fetchWithTimeout(
      fetchImpl,
      `${BREVO_API_BASE_URL}/contacts/${encodedEmail}`,
      {
        method: 'GET',
        headers: {
          'api-key': apiKey,
          Accept: 'application/json',
        },
      },
      timeoutMs
    );

    if (lookupRes.status === 200) {
      const existing = (await lookupRes.json()) as BrevoContactRecord;
      if (typeof existing.emailBlacklisted !== 'boolean' || !Array.isArray(existing.listIds)) {
        throw new Error('Invalid Brevo contact record');
      }
      const existingLists = Array.isArray(existing.listIds) ? existing.listIds : [];
      const unsubscribedLists = Array.isArray(existing.listUnsubscribed)
        ? existing.listUnsubscribed
        : [];

      // 10a. Suppressed / globally blacklisted contact — NEVER auto-reactivate; return uniform 202
      if (existing.emailBlacklisted === true) {
        await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
        logNewsletterEvent({
          outcome: 'contact_suppressed',
          locale,
          source,
          httpStatus: 202,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return uniformAcceptedResponse(lang);
      }

      // 10b. Previously unsubscribed from exclusive list 9 — NEVER auto-reactivate; return uniform 202
      if (unsubscribedLists.includes(listId)) {
        await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
        logNewsletterEvent({
          outcome: 'contact_unsubscribed',
          locale,
          source,
          httpStatus: 202,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return uniformAcceptedResponse(lang);
      }

      // 10c. Already subscribed to exclusive list 9 — zero writes; return uniform 202
      if (existingLists.includes(listId)) {
        await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
        logNewsletterEvent({
          outcome: 'already_subscribed',
          locale,
          source,
          httpStatus: 202,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return uniformAcceptedResponse(lang);
      }

      // 10d. Existing contact in another preserved Brevo list (not suppressed, not unsubscribed from list 9)
      if (doubleOptInEnabled) {
        return sendDoubleOptIn('doi_pending_existing_contact');
      }

      // Attach exclusive list 9 via PUT without touching emailBlacklisted or removing other lists
      const attachRes = await fetchWithTimeout(
        fetchImpl,
        `${BREVO_API_BASE_URL}/contacts/${encodedEmail}`,
        {
          method: 'PUT',
          headers: brevoHeaders,
          body: JSON.stringify({
            attributes,
            listIds: [listId],
          }),
        },
        timeoutMs
      );

      if (attachRes.status === 204 || attachRes.ok) {
        await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
        logNewsletterEvent({
          outcome: 'subscribed_attached_list',
          locale,
          source,
          httpStatus: 202,
          upstreamStatus: attachRes.status,
          durationMs: Date.now() - startedAt,
        });
        return uniformAcceptedResponse(lang);
      }

      return handleBrevoErrorResponse(attachRes, lang, locale, source, startedAt, minResponseMs, maxJitterMs);
    }

    if (lookupRes.status !== 404) {
      return handleBrevoErrorResponse(lookupRes, lang, locale, source, startedAt, minResponseMs, maxJitterMs);
    }

    // 11. Genuinely new contact (GET returned 404)
    if (doubleOptInEnabled) {
      return sendDoubleOptIn('doi_pending_new_contact');
    }

    // Direct opt-in: explicitly pass listIds: [listId] and updateEnabled: false
    const createRes = await fetchWithTimeout(
      fetchImpl,
      `${BREVO_API_BASE_URL}/contacts`,
      {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({
          email,
          attributes,
          listIds: [listId],
          updateEnabled: false,
        }),
      },
      timeoutMs
    );

    if (createRes.status === 201 || createRes.status === 204 || createRes.ok) {
      await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
      logNewsletterEvent({
        outcome: 'subscribed_new',
        locale,
        source,
        httpStatus: 202,
        upstreamStatus: createRes.status,
        durationMs: Date.now() - startedAt,
      });
      return uniformAcceptedResponse(lang);
    }

    // Never treat duplicate_parameter as a confirmed new subscription; return uniform 202 to prevent enumeration
    const errPayload = (await createRes.json().catch(() => ({}))) as BrevoErrorPayload;
    if (errPayload.code === 'duplicate_parameter') {
      await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
      logNewsletterEvent({
        outcome: 'duplicate_race',
        locale,
        source,
        httpStatus: 202,
        upstreamStatus: createRes.status,
        durationMs: Date.now() - startedAt,
      });
      return uniformAcceptedResponse(lang);
    }

    return handleBrevoErrorStatus(createRes.status, lang, locale, source, startedAt);
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    logNewsletterEvent({
      outcome: isTimeout ? 'provider_timeout' : 'provider_network_error',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterPublicStatus,
        code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
        message: errMsg.serviceUnavailable,
      },
      503
    );
  }
}

async function handleBrevoErrorResponse(
  res: Response,
  lang: NewsletterLanguage,
  locale: NewsletterLocale,
  source: string,
  startedAt: number,
  minResponseMs: number,
  maxJitterMs: number
): Promise<Response> {
  const errPayload = (await res.json().catch(() => ({}))) as BrevoErrorPayload;
  if (errPayload.code === 'duplicate_parameter') {
    await enforceUniformResponseDelay(startedAt, minResponseMs, maxJitterMs);
    logNewsletterEvent({
      outcome: 'duplicate_race',
      locale,
      source,
      httpStatus: 202,
      upstreamStatus: res.status,
      durationMs: Date.now() - startedAt,
    });
    return uniformAcceptedResponse(lang);
  }
  return handleBrevoErrorStatus(res.status, lang, locale, source, startedAt);
}

function handleBrevoErrorStatus(
  upstreamStatus: number,
  lang: NewsletterLanguage,
  locale: NewsletterLocale,
  source: string,
  startedAt: number
): Response {
  const errMsg = LOCALIZED_ERROR_MESSAGES[lang];

  if (upstreamStatus === 429) {
    logNewsletterEvent({
      outcome: 'provider_rate_limited',
      locale,
      source,
      httpStatus: 429,
      upstreamStatus,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterPublicStatus,
        code: 'RATE_LIMITED' satisfies NewsletterErrorCode,
        message: errMsg.rateLimited,
      },
      429
    );
  }

  logNewsletterEvent({
    outcome: 'provider_upstream_error',
    locale,
    source,
    httpStatus: 503,
    upstreamStatus,
    durationMs: Date.now() - startedAt,
  });

  return apiJson(
    {
      success: false,
      status: 'service_unavailable' satisfies NewsletterPublicStatus,
      code: 'SERVICE_UNAVAILABLE' satisfies NewsletterErrorCode,
      message: errMsg.serviceUnavailable,
    },
    503
  );
}

/**
 * Verifiable Double Opt-In confirmation endpoint (`POST /api/newsletter/confirm`).
 * Disabled by default until BREVO_DOUBLE_OPT_IN="true" + NEWSLETTER_CONFIRM_SECRET + NEWSLETTER_KV
 * are configured and homologated. Never reveals prior contact state on invalid/expired/reused tokens.
 */
export async function processNewsletterConfirmation(
  request: Request,
  env: NewsletterApiEnv,
  options: NewsletterHandlerOptions = {}
): Promise<Response> {
  const isDevLocal = Boolean(options.isDevLocal);

  if (request.method !== 'POST') {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: LOCALIZED_ERROR_MESSAGES.pt.methodNotAllowed,
      },
      405,
      { Allow: 'POST' }
    );
  }

  if (!isAllowedNewsletterOrigin(request, env, isDevLocal)) {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: LOCALIZED_ERROR_MESSAGES.pt.forbiddenOrigin,
      },
      403
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 2048) {
      return apiJson(
        {
          confirmed: false,
          conversionEligible: false,
          message: LOCALIZED_ERROR_MESSAGES.pt.payloadTooLarge,
        },
        413
      );
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid object');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: LOCALIZED_ERROR_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  const lang = normalizeNewsletterLanguage(body.language);
  const errMsg = LOCALIZED_ERROR_MESSAGES[lang];

  const clientIp = extractClientIp(request);
  const ipRate = await enforceNewsletterRateLimit(
    env,
    `confirm:ip:${clientIp}`,
    { maxRequests: 10, windowSeconds: 600 },
    options.rateLimiter
  );
  if (!ipRate.allowed) {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: errMsg.rateLimited,
      },
      429,
      { 'Retry-After': String(ipRate.retryAfterSeconds) }
    );
  }

  const doiEnabled = getRuntimeVar(env, 'BREVO_DOUBLE_OPT_IN').toLowerCase() === 'true';
  const listId = parsePositiveInteger(getRuntimeVar(env, 'BREVO_LIST_ID'));
  if (!doiEnabled || listId === null) {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: errMsg.confirmUnavailable,
      },
      503
    );
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  const result = await verifyDoiConfirmationToken(
    token,
    {
      ...env,
      BREVO_API_KEY: getRuntimeVar(env, 'BREVO_API_KEY'),
      BREVO_DOUBLE_OPT_IN: getRuntimeVar(env, 'BREVO_DOUBLE_OPT_IN'),
      NEWSLETTER_CONFIRM_SECRET: getRuntimeVar(env, 'NEWSLETTER_CONFIRM_SECRET'),
    },
    listId,
    {
      fetchImpl: options.fetchImpl,
      timeoutMs: options.timeoutMs,
      now: options.now,
    }
  );

  if (result.confirmed && result.conversionEligible && result.conversionToken) {
    return apiJson(
      {
        confirmed: true,
        conversionEligible: true,
        conversionToken: result.conversionToken,
        language: result.language,
        source: result.source || 'newsletter',
        message: LOCALIZED_ERROR_MESSAGES[result.language].confirmSuccess,
      },
      200
    );
  }

  if (result.reason === 'not_configured' || result.reason === 'provider_error') {
    return apiJson(
      {
        confirmed: false,
        conversionEligible: false,
        message: errMsg.confirmUnavailable,
      },
      503
    );
  }

  // Uniform neutral response on invalid, expired, reused, or unconfirmed token (never reveals prior state)
  return apiJson(
    {
      confirmed: false,
      conversionEligible: false,
      message: errMsg.confirmNeutralInvalid,
    },
    400
  );
}
