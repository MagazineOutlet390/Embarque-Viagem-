/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  NewsletterApiEnv,
  NewsletterHandlerOptions,
  getRuntimeVar,
  parsePositiveInteger,
  processNewsletterConfirmation,
  processNewsletterSubscription,
  validateDoiRedirectUrl,
} from './newsletter';
import { isDoiConfirmationConfigured, verifyBearerDiagnosticsToken } from './newsletterConfirm';

export interface ApiEnv extends NewsletterApiEnv {
  GOOGLE_MAPS_API_KEY?: string;
}

const MAX_BODY_BYTES = 8192;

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

function sanitizeSingleLine(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

async function readJsonWithLimit(
  request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; response: Response }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > MAX_BODY_BYTES) {
      return {
        ok: false,
        response: apiJson(
          { success: false, code: 'PAYLOAD_TOO_LARGE', message: 'Carga da requisição excede o limite permitido.' },
          413
        ),
      };
    }
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: apiJson(
        { success: false, code: 'INVALID_BODY', message: 'Não foi possível ler o corpo da requisição.' },
        400
      ),
    };
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: apiJson(
        { success: false, code: 'PAYLOAD_TOO_LARGE', message: 'Carga da requisição excede o limite permitido.' },
        413
      ),
    };
  }

  if (!rawText.trim()) {
    return {
      ok: false,
      response: apiJson(
        { success: false, code: 'EMPTY_PAYLOAD', message: 'Corpo JSON obrigatório.' },
        400
      ),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      response: apiJson(
        { success: false, code: 'INVALID_JSON', message: 'Formato JSON inválido.' },
        400
      ),
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      response: apiJson(
        { success: false, code: 'INVALID_PAYLOAD', message: 'O corpo da requisição deve ser um objeto JSON.' },
        400
      ),
    };
  }

  return { ok: true, data: parsed as Record<string, unknown> };
}

export async function handleNewsletterPost(
  request: Request,
  env: ApiEnv,
  options: NewsletterHandlerOptions = {}
): Promise<Response> {
  return processNewsletterSubscription(request, env, options);
}

export async function handleNewsletterConfirmPost(
  request: Request,
  env: ApiEnv,
  options: NewsletterHandlerOptions = {}
): Promise<Response> {
  return processNewsletterConfirmation(request, env, options);
}

export async function handleRoutePost(request: Request, env: ApiEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return apiJson(
      { error: 'Método não permitido. Utilize POST.' },
      405,
      { Allow: 'POST' }
    );
  }

  const parsedResult = await readJsonWithLimit(request);
  if (!parsedResult.ok) {
    return parsedResult.response;
  }

  const body = parsedResult.data;
  const origin = sanitizeSingleLine(body.origin, 200);
  const destination = sanitizeSingleLine(body.destination, 200);
  const waypoints = Array.isArray(body.waypoints)
    ? body.waypoints
        .map((w) => sanitizeSingleLine(w, 200))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  if (!origin || !destination) {
    return apiJson({ error: 'Origem e destino são obrigatórios.' }, 400);
  }

  const nodeMaps =
    typeof process !== 'undefined' && process.env ? process.env.GOOGLE_MAPS_API_KEY : undefined;
  const apiKey = (env?.GOOGLE_MAPS_API_KEY || nodeMaps || '').trim();

  if (apiKey) {
    try {
      const intermediates = waypoints.map((wp) => ({ address: wp }));
      const routesReqBody: Record<string, unknown> = {
        origin: { address: origin },
        destination: { address: destination },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
        computeAlternativeRoutes: false,
        extraComputations: ['TOLLS'],
      };

      if (intermediates.length > 0) {
        routesReqBody.intermediates = intermediates;
      }

      const gRes = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        signal: AbortSignal.timeout(8_000),
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'routes.distanceMeters,routes.duration,routes.description,routes.travelAdvisory.tollInfo',
        },
        body: JSON.stringify(routesReqBody),
      });

      if (gRes.ok) {
        const data = (await gRes.json()) as {
          routes?: Array<{
            distanceMeters?: number;
            duration?: string;
            description?: string;
            travelAdvisory?: {
              tollInfo?: { estimatedPrice?: Array<{ units?: string; nanos?: number; currencyCode?: string }> };
            };
          }>;
        };
        const route = data?.routes?.[0];
        if (route) {
          const distanceKm = (route.distanceMeters || 0) / 1000;
          let durationMinutes = 0;
          if (typeof route.duration === 'string' && route.duration.endsWith('s')) {
            durationMinutes = Math.round((parseInt(route.duration.slice(0, -1), 10) || 0) / 60);
          }

          let tollEstimate: number | null = null;
          const price = route.travelAdvisory?.tollInfo?.estimatedPrice?.[0];
          if (price) {
            const units = parseInt(price.units || '0', 10) || 0;
            const nanos = (price.nanos || 0) / 1e9;
            tollEstimate = Math.round((units + nanos) * 100) / 100;
          }

          return apiJson(
            {
              source: 'google_maps_routes',
              distanceKm,
              durationMinutes,
              tollEstimate,
              tollCurrency: price?.currencyCode ?? null,
              highway: route.description || 'Google Maps Routes',
            },
            200
          );
        }
      }
    } catch {
      // Fallback gracefully to verified Brazilian highway matrix
    }
  }

  return apiJson(
    {
      source: 'highway_matrix',
      status: 'fallback_to_matrix',
    },
    200
  );
}

/**
 * Hardened /api/health endpoint:
 * - Public callers receive minimal liveness status only (zero secrets or internal config exposure).
 * - Authenticated operators presenting `Authorization: Bearer <HEALTH_DIAGNOSTICS_TOKEN>`
 *   (when configured as a runtime secret) receive safe boolean readiness diagnostics.
 */
export async function handleHealthGet(env: ApiEnv, request?: Request): Promise<Response> {
  const basePayload: Record<string, unknown> = {
    status: 'ok',
    service: 'Embarque Editorial API',
    timestamp: new Date().toISOString(),
  };

  const diagToken = getRuntimeVar(env, 'HEALTH_DIAGNOSTICS_TOKEN');
  const authHeader = request?.headers.get('authorization') ?? null;

  if (diagToken && authHeader) {
    const authorized = await verifyBearerDiagnosticsToken(authHeader, diagToken);
    if (authorized) {
      const hasBrevoKey = Boolean(getRuntimeVar(env, 'BREVO_API_KEY'));
      const hasValidBrevoListId = parsePositiveInteger(getRuntimeVar(env, 'BREVO_LIST_ID')) !== null;
      const doubleOptInEnabled =
        getRuntimeVar(env, 'BREVO_DOUBLE_OPT_IN').toLowerCase() === 'true';
      const hasDoiTemplate =
        parsePositiveInteger(getRuntimeVar(env, 'BREVO_DOI_TEMPLATE_ID')) !== null;
      const hasDoiRedirect = Boolean(
        validateDoiRedirectUrl(getRuntimeVar(env, 'BREVO_DOI_REDIRECT_URL'), env)
      );
      const hasDoiTokenStore = isDoiConfirmationConfigured({
        ...env,
        NEWSLETTER_CONFIRM_SECRET: getRuntimeVar(env, 'NEWSLETTER_CONFIRM_SECRET'),
      });

      basePayload.diagnostics = {
        newsletterReady: hasBrevoKey && hasValidBrevoListId,
        brevoListIdValid: hasValidBrevoListId,
        doubleOptInEnabled,
        doubleOptInReady: doubleOptInEnabled && hasDoiTemplate && hasDoiRedirect && hasDoiTokenStore,
        rateLimitBindingActive: Boolean(
          env?.NEWSLETTER_RATE_LIMITER && typeof env.NEWSLETTER_RATE_LIMITER.limit === 'function'
        ),
        kvBindingActive: Boolean(env?.NEWSLETTER_KV && typeof env.NEWSLETTER_KV.get === 'function'),
      };
    }
  }

  return apiJson(basePayload, 200, { Vary: 'Authorization' });
}
