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

export type NewsletterLanguage = 'pt' | 'es' | 'en';
export type NewsletterLocale = 'pt-BR' | 'es-419' | 'en-US';

export type NewsletterStatus =
  | 'subscribed'
  | 'pending_confirmation'
  | 'already_subscribed'
  | 'duplicate'
  | 'unsubscribed'
  | 'suppressed'
  | 'rate_limited'
  | 'validation_error'
  | 'service_unavailable'
  | 'provider_error';

export type NewsletterResponseCode =
  | 'SUBSCRIBED'
  | 'CONFIRMATION_PENDING'
  | 'ALREADY_SUBSCRIBED'
  | 'DUPLICATE_CONTACT'
  | 'CONTACT_UNSUBSCRIBED'
  | 'CONTACT_SUPPRESSED'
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
  | 'NEWSLETTER_NOT_CONFIGURED'
  | 'NEWSLETTER_INVALID_LIST_ID'
  | 'NEWSLETTER_DOI_NOT_CONFIGURED'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_UNAVAILABLE';

export interface NewsletterApiEnv extends RateLimitEnv {
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  BREVO_DOUBLE_OPT_IN?: string;
  BREVO_DOI_TEMPLATE_ID?: string;
  BREVO_DOI_REDIRECT_URL?: string;
  PUBLIC_SITE_URL?: string;
  ENABLE_INDEXING?: string;
  NODE_ENV?: string;
}

export interface NewsletterHandlerOptions {
  isDevLocal?: boolean;
  fetchImpl?: typeof fetch;
  rateLimiter?: RateLimiterAdapter;
  timeoutMs?: number;
  now?: () => Date;
}

export const NEWSLETTER_CONSENT_VERSION = 'v1.0-2026-12';
export const NEWSLETTER_MAX_BODY_BYTES = 8192;
export const BREVO_API_BASE_URL = 'https://api.brevo.com/v3';
const DEFAULT_BREVO_TIMEOUT_MS = 8000;
const EMAIL_REGEX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const LANGUAGE_TO_LOCALE: Record<NewsletterLanguage, NewsletterLocale> = {
  pt: 'pt-BR',
  es: 'es-419',
  en: 'en-US',
};

const LOCALIZED_MESSAGES: Record<
  NewsletterLanguage,
  {
    subscribed: string;
    pendingConfirmation: string;
    alreadySubscribed: string;
    unsubscribed: string;
    suppressed: string;
    invalidEmail: string;
    consentRequired: string;
    rateLimited: string;
    serviceUnavailable: string;
    invalidSubmission: string;
    payloadTooLarge: string;
    invalidJson: string;
    methodNotAllowed: string;
    forbiddenOrigin: string;
  }
> = {
  pt: {
    subscribed:
      'Inscrição confirmada na newsletter do Embarque. Você passará a receber nossas edições editoriais selecionadas.',
    pendingConfirmation:
      'Quase lá! Enviamos um e-mail de confirmação para sua caixa de entrada. Clique no link recebido para concluir sua inscrição.',
    alreadySubscribed:
      'Este e-mail já está inscrito na newsletter do Embarque. Nenhuma ação adicional é necessária.',
    unsubscribed:
      'Este e-mail optou anteriormente por sair da newsletter. Por respeito à sua privacidade, não realizamos reativação automática; caso deseje voltar a receber, escreva para contato@embarqueviagem.com.',
    suppressed:
      'Este endereço de e-mail está temporariamente impedido de receber envios automáticos. Caso precise de suporte, fale com contato@embarqueviagem.com.',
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
  },
  es: {
    subscribed:
      'Suscripción confirmada en la newsletter de Embarque. Recibirás nuestras ediciones editoriales seleccionadas.',
    pendingConfirmation:
      '¡Casi listo! Enviamos un correo de confirmación a tu bandeja de entrada. Haz clic en el enlace para completar tu suscripción.',
    alreadySubscribed:
      'Este correo electrónico ya está suscrito a la newsletter de Embarque. No hace falta realizar otra acción.',
    unsubscribed:
      'Este correo solicitó anteriormente darse de baja. Por respeto a tu privacidad, no reactivamos suscripciones automáticamente; si deseas volver a recibirla, escríbenos a contato@embarqueviagem.com.',
    suppressed:
      'Esta dirección de correo no puede recibir envíos automáticos en este momento. Si necesitas ayuda, escribe a contato@embarqueviagem.com.',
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
  },
  en: {
    subscribed:
      'Your subscription to the Embarque newsletter is confirmed. You will receive our curated editorial dispatches.',
    pendingConfirmation:
      'Almost there! We sent a confirmation email to your inbox. Click the link inside to complete your subscription.',
    alreadySubscribed:
      'This email address is already subscribed to the Embarque newsletter. No further action is needed.',
    unsubscribed:
      'This email address previously unsubscribed from our newsletter. To respect your privacy, we do not automatically re-subscribe it; contact contato@embarqueviagem.com if you wish to opt back in.',
    suppressed:
      'This email address cannot receive automated newsletter deliveries at the moment. Please reach out to contato@embarqueviagem.com if you need assistance.',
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

function getRuntimeVar(env: NewsletterApiEnv | undefined, key: keyof NewsletterApiEnv): string {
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
    // Allow requests without Origin header (same-origin non-CORS or server checks),
    // unless Referer explicitly indicates a foreign origin in production.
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

function validateDoiRedirectUrl(rawUrl: string, env: NewsletterApiEnv): string | null {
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
 * Never logs email, name, IP address, request body, or API keys.
 */
function logNewsletterEvent(event: {
  outcome: string;
  code: NewsletterResponseCode;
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

  // 1. Strict HTTP method enforcement
  if (request.method !== 'POST') {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'METHOD_NOT_ALLOWED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.methodNotAllowed,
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
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'FORBIDDEN_ORIGIN' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.forbiddenOrigin,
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
          status: 'validation_error' satisfies NewsletterStatus,
          code: 'PAYLOAD_TOO_LARGE' satisfies NewsletterResponseCode,
          isNewSubscription: false,
          message: LOCALIZED_MESSAGES.pt.payloadTooLarge,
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
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'INVALID_JSON' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  const rawBytes = new TextEncoder().encode(rawText).byteLength;
  if (rawBytes > NEWSLETTER_MAX_BODY_BYTES) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'PAYLOAD_TOO_LARGE' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.payloadTooLarge,
      },
      413
    );
  }

  if (!rawText.trim()) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'EMPTY_PAYLOAD' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.invalidJson,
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
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'INVALID_JSON' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'INVALID_PAYLOAD' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES.pt.invalidJson,
      },
      400
    );
  }

  const body = parsed as Record<string, unknown>;
  const lang = normalizeNewsletterLanguage(body.language);
  const locale = LANGUAGE_TO_LOCALE[lang];
  const msg = LOCALIZED_MESSAGES[lang];
  const source = sanitizeSignupSource(body.source);

  // 4. Honeypot anti-bot verification (preserved & checked before any downstream work)
  if (
    (typeof body.website === 'string' && body.website.trim().length > 0) ||
    (typeof body.company === 'string' && body.company.trim().length > 0)
  ) {
    logNewsletterEvent({
      outcome: 'honeypot_rejected',
      code: 'INVALID_SUBMISSION',
      locale,
      source,
      httpStatus: 400,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'INVALID_SUBMISSION' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.invalidSubmission,
      },
      400
    );
  }

  // 5. Email format validation
  const email = sanitizeSingleLine(body.email, 254).toLowerCase();
  if (!isValidEmailAddress(email)) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'INVALID_EMAIL' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.invalidEmail,
      },
      422
    );
  }

  // 6. Explicit email marketing consent verification (strictly separate from GA4 consent)
  if (body.consentGiven !== true) {
    return apiJson(
      {
        success: false,
        status: 'validation_error' satisfies NewsletterStatus,
        code: 'CONSENT_REQUIRED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.consentRequired,
      },
      422
    );
  }

  // 7. Distributed rate limiting (hashed IP + hashed email, zero PII stored)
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
      code: 'RATE_LIMITED',
      locale,
      source,
      httpStatus: 429,
      rateLimitBackend: ipRate.backend,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterStatus,
        code: 'RATE_LIMITED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.rateLimited,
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
      code: 'RATE_LIMITED',
      locale,
      source,
      httpStatus: 429,
      rateLimitBackend: emailRate.backend,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterStatus,
        code: 'RATE_LIMITED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.rateLimited,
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
      code: 'NEWSLETTER_NOT_CONFIGURED',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterStatus,
        code: 'NEWSLETTER_NOT_CONFIGURED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.serviceUnavailable,
      },
      503
    );
  }

  const rawListId = getRuntimeVar(env, 'BREVO_LIST_ID');
  if (!rawListId) {
    logNewsletterEvent({
      outcome: 'missing_list_id',
      code: 'NEWSLETTER_NOT_CONFIGURED',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterStatus,
        code: 'NEWSLETTER_NOT_CONFIGURED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.serviceUnavailable,
      },
      503
    );
  }

  const listId = parsePositiveInteger(rawListId);
  if (listId === null) {
    logNewsletterEvent({
      outcome: 'invalid_list_id',
      code: 'NEWSLETTER_INVALID_LIST_ID',
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'service_unavailable' satisfies NewsletterStatus,
        code: 'NEWSLETTER_INVALID_LIST_ID' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.serviceUnavailable,
      },
      503
    );
  }

  // Optional Double Opt-In configuration (strictly validated when enabled)
  const doubleOptInEnabled = getRuntimeVar(env, 'BREVO_DOUBLE_OPT_IN').toLowerCase() === 'true';
  let doiTemplateId: number | null = null;
  let doiRedirectUrl: string | null = null;

  if (doubleOptInEnabled) {
    doiTemplateId = parsePositiveInteger(getRuntimeVar(env, 'BREVO_DOI_TEMPLATE_ID'));
    doiRedirectUrl = validateDoiRedirectUrl(getRuntimeVar(env, 'BREVO_DOI_REDIRECT_URL'), env);
    if (doiTemplateId === null || !doiRedirectUrl) {
      logNewsletterEvent({
        outcome: 'doi_not_configured',
        code: 'NEWSLETTER_DOI_NOT_CONFIGURED',
        locale,
        source,
        httpStatus: 503,
        durationMs: Date.now() - startedAt,
      });
      return apiJson(
        {
          success: false,
          status: 'service_unavailable' satisfies NewsletterStatus,
          code: 'NEWSLETTER_DOI_NOT_CONFIGURED' satisfies NewsletterResponseCode,
          isNewSubscription: false,
          message: msg.serviceUnavailable,
        },
        503
      );
    }
  }

  // 9. Prepare sanitized contact attributes (server-authoritative consent date & version)
  const name = sanitizeSingleLine(body.name, 120);
  const consentDateIso = now().toISOString();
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
      const existing = (await lookupRes.json().catch(() => ({}))) as BrevoContactRecord;
      const existingLists = Array.isArray(existing.listIds) ? existing.listIds : [];
      const unsubscribedLists = Array.isArray(existing.listUnsubscribed)
        ? existing.listUnsubscribed
        : [];

      // 10a. Suppressed / globally blacklisted contact — NEVER auto-reactivate
      if (existing.emailBlacklisted === true) {
        logNewsletterEvent({
          outcome: 'contact_suppressed',
          code: 'CONTACT_SUPPRESSED',
          locale,
          source,
          httpStatus: 409,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return apiJson(
          {
            success: false,
            status: 'suppressed' satisfies NewsletterStatus,
            code: 'CONTACT_SUPPRESSED' satisfies NewsletterResponseCode,
            isNewSubscription: false,
            message: msg.suppressed,
          },
          409
        );
      }

      // 10b. Previously unsubscribed from the exclusive newsletter list — NEVER auto-reactivate
      if (unsubscribedLists.includes(listId)) {
        logNewsletterEvent({
          outcome: 'contact_unsubscribed',
          code: 'CONTACT_UNSUBSCRIBED',
          locale,
          source,
          httpStatus: 409,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return apiJson(
          {
            success: false,
            status: 'unsubscribed' satisfies NewsletterStatus,
            code: 'CONTACT_UNSUBSCRIBED' satisfies NewsletterResponseCode,
            isNewSubscription: false,
            message: msg.unsubscribed,
          },
          409
        );
      }

      // 10c. Already subscribed to the exclusive newsletter list — do not report as new signup
      if (existingLists.includes(listId)) {
        logNewsletterEvent({
          outcome: 'already_subscribed',
          code: 'ALREADY_SUBSCRIBED',
          locale,
          source,
          httpStatus: 409,
          upstreamStatus: 200,
          durationMs: Date.now() - startedAt,
        });
        return apiJson(
          {
            success: false,
            status: 'already_subscribed' satisfies NewsletterStatus,
            code: 'ALREADY_SUBSCRIBED' satisfies NewsletterResponseCode,
            isNewSubscription: false,
            message: msg.alreadySubscribed,
          },
          409
        );
      }

      // 10d. Contact exists in another preserved Brevo list (not suppressed, not unsubscribed from listId)
      if (doubleOptInEnabled && doiTemplateId !== null && doiRedirectUrl) {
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
              redirectionUrl: doiRedirectUrl,
            }),
          },
          timeoutMs
        );

        if (doiRes.status === 201 || doiRes.status === 204 || doiRes.ok) {
          logNewsletterEvent({
            outcome: 'doi_pending_existing_contact',
            code: 'CONFIRMATION_PENDING',
            locale,
            source,
            httpStatus: 202,
            upstreamStatus: doiRes.status,
            durationMs: Date.now() - startedAt,
          });
          return apiJson(
            {
              success: true,
              status: 'pending_confirmation' satisfies NewsletterStatus,
              code: 'CONFIRMATION_PENDING' satisfies NewsletterResponseCode,
              isNewSubscription: false,
              locale,
              source,
              message: msg.pendingConfirmation,
            },
            202
          );
        }

        return handleBrevoErrorResponse(doiRes, lang, locale, source, startedAt);
      }

      // Associate contact exclusively with listId via PUT without touching emailBlacklisted or other lists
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
        logNewsletterEvent({
          outcome: 'subscribed_attached_list',
          code: 'SUBSCRIBED',
          locale,
          source,
          httpStatus: 201,
          upstreamStatus: attachRes.status,
          durationMs: Date.now() - startedAt,
        });
        return apiJson(
          {
            success: true,
            status: 'subscribed' satisfies NewsletterStatus,
            code: 'SUBSCRIBED' satisfies NewsletterResponseCode,
            isNewSubscription: true,
            locale,
            source,
            message: msg.subscribed,
          },
          201
        );
      }

      return handleBrevoErrorResponse(attachRes, lang, locale, source, startedAt);
    }

    if (lookupRes.status !== 404) {
      return handleBrevoErrorResponse(lookupRes, lang, locale, source, startedAt);
    }

    // 11. Genuinely new contact (GET returned 404)
    if (doubleOptInEnabled && doiTemplateId !== null && doiRedirectUrl) {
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
            redirectionUrl: doiRedirectUrl,
          }),
        },
        timeoutMs
      );

      if (doiRes.status === 201 || doiRes.status === 204 || doiRes.ok) {
        logNewsletterEvent({
          outcome: 'doi_pending_new_contact',
          code: 'CONFIRMATION_PENDING',
          locale,
          source,
          httpStatus: 202,
          upstreamStatus: doiRes.status,
          durationMs: Date.now() - startedAt,
        });
        return apiJson(
          {
            success: true,
            status: 'pending_confirmation' satisfies NewsletterStatus,
            code: 'CONFIRMATION_PENDING' satisfies NewsletterResponseCode,
            isNewSubscription: false,
            locale,
            source,
            message: msg.pendingConfirmation,
          },
          202
        );
      }

      return handleBrevoErrorResponse(doiRes, lang, locale, source, startedAt);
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
      logNewsletterEvent({
        outcome: 'subscribed_new',
        code: 'SUBSCRIBED',
        locale,
        source,
        httpStatus: 201,
        upstreamStatus: createRes.status,
        durationMs: Date.now() - startedAt,
      });
      return apiJson(
        {
          success: true,
          status: 'subscribed' satisfies NewsletterStatus,
          code: 'SUBSCRIBED' satisfies NewsletterResponseCode,
          isNewSubscription: true,
          locale,
          source,
          message: msg.subscribed,
        },
        201
      );
    }

    // Never treat duplicate_parameter as confirmed subscription
    const errPayload = (await createRes.json().catch(() => ({}))) as BrevoErrorPayload;
    if (errPayload.code === 'duplicate_parameter') {
      logNewsletterEvent({
        outcome: 'duplicate_race',
        code: 'DUPLICATE_CONTACT',
        locale,
        source,
        httpStatus: 409,
        upstreamStatus: createRes.status,
        durationMs: Date.now() - startedAt,
      });
      return apiJson(
        {
          success: false,
          status: 'duplicate' satisfies NewsletterStatus,
          code: 'DUPLICATE_CONTACT' satisfies NewsletterResponseCode,
          isNewSubscription: false,
          message: msg.alreadySubscribed,
        },
        409
      );
    }

    return handleBrevoErrorStatus(createRes.status, lang, locale, source, startedAt);
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    const code: NewsletterResponseCode = isTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_UNAVAILABLE';
    logNewsletterEvent({
      outcome: isTimeout ? 'provider_timeout' : 'provider_network_error',
      code,
      locale,
      source,
      httpStatus: 503,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'provider_error' satisfies NewsletterStatus,
        code,
        isNewSubscription: false,
        message: msg.serviceUnavailable,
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
  startedAt: number
): Promise<Response> {
  // Drain/discard body safely without exposing raw provider error messages
  const errPayload = (await res.json().catch(() => ({}))) as BrevoErrorPayload;
  if (errPayload.code === 'duplicate_parameter') {
    logNewsletterEvent({
      outcome: 'duplicate_parameter',
      code: 'DUPLICATE_CONTACT',
      locale,
      source,
      httpStatus: 409,
      upstreamStatus: res.status,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'duplicate' satisfies NewsletterStatus,
        code: 'DUPLICATE_CONTACT' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: LOCALIZED_MESSAGES[lang].alreadySubscribed,
      },
      409
    );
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
  const msg = LOCALIZED_MESSAGES[lang];

  if (upstreamStatus === 429) {
    logNewsletterEvent({
      outcome: 'provider_rate_limited',
      code: 'RATE_LIMITED',
      locale,
      source,
      httpStatus: 429,
      upstreamStatus,
      durationMs: Date.now() - startedAt,
    });
    return apiJson(
      {
        success: false,
        status: 'rate_limited' satisfies NewsletterStatus,
        code: 'RATE_LIMITED' satisfies NewsletterResponseCode,
        isNewSubscription: false,
        message: msg.rateLimited,
      },
      429
    );
  }

  logNewsletterEvent({
    outcome: 'provider_upstream_error',
    code: 'PROVIDER_UNAVAILABLE',
    locale,
    source,
    httpStatus: 503,
    upstreamStatus,
    durationMs: Date.now() - startedAt,
  });

  return apiJson(
    {
      success: false,
      status: 'provider_error' satisfies NewsletterStatus,
      code: 'PROVIDER_UNAVAILABLE' satisfies NewsletterResponseCode,
      isNewSubscription: false,
      message: msg.serviceUnavailable,
    },
    503
  );
}
