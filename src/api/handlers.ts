/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ApiEnv {
  BREVO_API_KEY?: string;
  GOOGLE_MAPS_API_KEY?: string;
  PUBLIC_SITE_URL?: string;
  ENABLE_INDEXING?: string;
  NODE_ENV?: string;
}

const MAX_BODY_BYTES = 8192;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_LANGUAGES = new Set(['pt', 'es', 'en']);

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

function isAllowedOrigin(request: Request, env: ApiEnv): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Server-to-server, curl or same-origin without Origin header
  try {
    const parsedOrigin = new URL(origin);
    const reqUrl = new URL(request.url);
    if (parsedOrigin.hostname === reqUrl.hostname) return true;
    if (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1') {
      return true;
    }
    if (parsedOrigin.hostname.endsWith('.workers.dev') || parsedOrigin.hostname.endsWith('.pages.dev')) {
      return true;
    }
    if (env.PUBLIC_SITE_URL) {
      const configuredHost = new URL(env.PUBLIC_SITE_URL).hostname;
      if (parsedOrigin.hostname === configuredHost) return true;
    }
    return false;
  } catch {
    return false;
  }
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

  if (rawText.length > MAX_BODY_BYTES) {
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
        { success: false, code: 'EMPTY_PAYLOAD', message: 'Corpo JSON obrigatório para inscrição na newsletter.' },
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
  options: { isDevLocal?: boolean } = {}
): Promise<Response> {
  if (request.method !== 'POST') {
    return apiJson(
      { success: false, code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido. Utilize POST.' },
      405,
      { Allow: 'POST' }
    );
  }

  if (!isAllowedOrigin(request, env)) {
    return apiJson(
      { success: false, code: 'FORBIDDEN_ORIGIN', message: 'Origem da requisição não autorizada.' },
      403
    );
  }

  const parsedResult = await readJsonWithLimit(request);
  if (!parsedResult.ok) {
    return parsedResult.response;
  }

  const body = parsedResult.data;

  // Honeypot anti-bot check (campo invisível opcional nunca preenchido por usuários reais)
  if (
    (typeof body.website === 'string' && body.website.trim().length > 0) ||
    (typeof body.company === 'string' && body.company.trim().length > 0)
  ) {
    return apiJson(
      { success: false, code: 'INVALID_SUBMISSION', message: 'Submissão rejeitada na validação.' },
      400
    );
  }

  const email = sanitizeSingleLine(body.email, 254).toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    return apiJson(
      { success: false, code: 'INVALID_EMAIL', message: 'Informe um endereço de e-mail válido.' },
      422
    );
  }

  // Consentimento explícito LGPD obrigatório (jamais assumir true por padrão)
  if (body.consentGiven !== true) {
    return apiJson(
      {
        success: false,
        code: 'CONSENT_REQUIRED',
        message: 'É obrigatório confirmar o consentimento LGPD para inscrição na newsletter.',
      },
      422
    );
  }

  const name = sanitizeSingleLine(body.name, 120);
  const rawLang = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'pt';
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'pt';
  const source =
    sanitizeSingleLine(body.source, 64).replace(/[^a-zA-Z0-9_-]/g, '_') || 'website';

  const nodeBrevo =
    typeof process !== 'undefined' && process.env ? process.env.BREVO_API_KEY : undefined;
  const apiKey = (env?.BREVO_API_KEY || nodeBrevo || '').trim();

  if (!apiKey) {
    if (options.isDevLocal) {
      return apiJson(
        {
          success: true,
          simulated: true,
          message: 'Inscrição simulada com sucesso em desenvolvimento local.',
        },
        200
      );
    }

    return apiJson(
      {
        success: false,
        code: 'BREVO_NOT_CONFIGURED',
        message: 'Serviço de newsletter indisponível: BREVO_API_KEY não configurada no ambiente.',
      },
      503
    );
  }

  try {
    const brevoRes = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email,
        attributes: {
          NOME: name,
          LANGUAGE: language,
          SOURCE: source,
          CONSENT_LGPD: 'true',
          SIGNUP_DATE: new Date().toISOString(),
        },
        updateEnabled: true,
      }),
    });

    if (brevoRes.ok || brevoRes.status === 201 || brevoRes.status === 204) {
      return apiJson({ success: true, message: 'Inscrição realizada com sucesso!' }, 200);
    }

    const errorData = (await brevoRes.json().catch(() => ({}))) as {
      code?: string;
      message?: string;
    };

    if (errorData.code === 'duplicate_parameter') {
      return apiJson(
        {
          success: true,
          message: 'Seu e-mail já estava registrado em nossa lista editorial. Preferências atualizadas!',
        },
        200
      );
    }

    return apiJson(
      {
        success: false,
        code: 'BREVO_UPSTREAM_ERROR',
        message: errorData.message || 'Erro ao comunicar com o serviço de e-mail.',
      },
      brevoRes.status >= 400 && brevoRes.status < 500 ? 400 : 502
    );
  } catch {
    return apiJson(
      {
        success: false,
        code: 'BREVO_NETWORK_ERROR',
        message: 'Falha temporária ao conectar ao serviço de newsletter.',
      },
      502
    );
  }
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
              tollInfo?: { estimatedPrice?: Array<{ units?: string; nanos?: number }> };
            };
          }>;
        };
        const route = data?.routes?.[0];
        if (route) {
          const distanceKm = Math.round((route.distanceMeters || 0) / 1000);
          let durationMinutes = 0;
          if (typeof route.duration === 'string' && route.duration.endsWith('s')) {
            durationMinutes = Math.round((parseInt(route.duration.slice(0, -1), 10) || 0) / 60);
          }

          let tollEstimate = 0;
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

export function handleHealthGet(env: ApiEnv): Response {
  const nodeBrevo =
    typeof process !== 'undefined' && process.env ? process.env.BREVO_API_KEY : undefined;
  return apiJson(
    {
      status: 'ok',
      service: 'Embarque Editorial API',
      timestamp: new Date().toISOString(),
      hasBrevoKey: Boolean((env?.BREVO_API_KEY || nodeBrevo || '').trim()),
    },
    200
  );
}
