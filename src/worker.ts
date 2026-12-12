/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ApiEnv,
  handleHealthGet,
  handleNewsletterConfirmPost,
  handleNewsletterPost,
  handleRoutePost,
} from './api/handlers';
import type { NewsletterQueue, NewsletterSubmission } from './api/newsletter';
import { buildSitemapXml } from './lib/sitemapTemplate';

interface AssetsFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface WorkerEnv extends ApiEnv {
  ASSETS: AssetsFetcher;
  NEWSLETTER_QUEUE?: NewsletterQueue;
}

interface HtmlRewriterElement {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): HtmlRewriterElement;
  remove(): HtmlRewriterElement;
}

interface HtmlRewriterInstance {
  on(
    selector: string,
    handlers: { element(el: HtmlRewriterElement): void }
  ): HtmlRewriterInstance;
  transform(response: Response): Response;
}

declare const HTMLRewriter: {
  new (): HtmlRewriterInstance;
};

function isLocalHostname(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.local')
  );
}

function getCorsHeaders(request: Request, env: WorkerEnv): Record<string, string> {
  const origin = request.headers.get('origin');
  if (!origin) return {};
  try {
    const originUrl = new URL(origin);
    const reqUrl = new URL(request.url);
    const originHost = originUrl.hostname.toLowerCase();
    const reqHost = reqUrl.hostname.toLowerCase();
    const isLocalReq = isLocalHostname(reqHost);
    const allowedCanonical = env.PUBLIC_SITE_URL
      ? new URL(env.PUBLIC_SITE_URL).hostname.toLowerCase()
      : '';
    const isHttpsOrigin = originUrl.protocol === 'https:';
    const allowed =
      (isLocalReq && isLocalHostname(originHost)) ||
      (isHttpsOrigin && (originHost === reqHost || (Boolean(allowedCanonical) && originHost === allowedCanonical)));
    if (!allowed) return {};
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
  } catch {
    return {};
  }
}

interface NewsletterQueueMessage {
  body: NewsletterSubmission;
  ack(): void;
  retry(options?: { delaySeconds: number }): void;
}

export default {
  async queue(batch: { messages: NewsletterQueueMessage[] }, env: WorkerEnv): Promise<void> {
    for (const message of batch.messages) {
      const origin = env.PUBLIC_SITE_URL ?? 'https://embarqueviagem.com';
      const { consentDate, ...submission } = message.body;
      // The HTTP entry point has already applied admission rate limits.
      const response = await handleNewsletterPost(new Request(new URL('/api/newsletter', origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin },
        body: JSON.stringify(submission),
      }), env, {
        now: () => new Date(consentDate),
        minResponseMs: 0,
        maxJitterMs: 0,
        rateLimiter: {
          async check() {
            return { allowed: true, remaining: 0, retryAfterSeconds: 0, backend: 'memory-dev' };
          },
        },
      });
      if (response.status === 429 || response.status >= 500) {
        message.retry({ delaySeconds: 60 });
      } else {
        message.ack();
      }
    }
  },

  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    // 1. Redireciona variantes HTTP -> HTTPS (301) mantendo exatamente host/path/query
    // Não altera www -> apex para não concorrer com a regra já ativa na Cloudflare.
    const cfVisitor = request.headers.get('cf-visitor') || '';
    const isHttpScheme =
      url.protocol === 'http:' || cfVisitor.includes('"scheme":"http"');
    if (isHttpScheme && !isLocalHostname(hostname)) {
      const httpsUrl = new URL(request.url);
      httpsUrl.protocol = 'https:';
      return Response.redirect(httpsUrl.toString(), 301);
    }

    // 2. Endpoints de API executados diretamente no Worker (evita 405 em Static Assets)
    if (url.pathname === '/api/newsletter' || url.pathname === '/api/newsletter/confirm') {
      const corsHeaders = getCorsHeaders(request, env);
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            ...corsHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      const res =
        url.pathname === '/api/newsletter/confirm'
          ? await handleNewsletterConfirmPost(request, env, { isDevLocal: isLocalHostname(hostname) })
          : await handleNewsletterPost(request, env, {
              isDevLocal: isLocalHostname(hostname),
              async enqueue(submission) {
                if (!env.NEWSLETTER_QUEUE) throw new Error('Missing newsletter queue');
                // DOI remains gated until the confirmation flow is replay-safe.
                if (env.BREVO_DOUBLE_OPT_IN === 'true') throw new Error('DOI delivery unavailable');
                await env.NEWSLETTER_QUEUE.send(submission);
              },
            });
      if (Object.keys(corsHeaders).length === 0) {
        return res;
      }
      const mergedHeaders = new Headers(res.headers);
      for (const [k, v] of Object.entries(corsHeaders)) {
        mergedHeaders.set(k, v);
      }
      return new Response(res.body, { status: res.status, headers: mergedHeaders });
    }

    if (url.pathname === '/api/route') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            ...getCorsHeaders(request, env),
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      return handleRoutePost(request, env);
    }

    if (url.pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { Allow: 'GET, HEAD', 'X-Robots-Tag': 'noindex, nofollow' },
        });
      }
      return handleHealthGet(env, request);
    }

    // 3. Regra explícita de Produção vs. Preview/Workers.dev
    const canonicalBaseUrl = (env.PUBLIC_SITE_URL || 'https://embarqueviagem.com')
      .trim()
      .replace(/\/+$/, '');
    let canonicalHost = 'embarqueviagem.com';
    try {
      canonicalHost = new URL(canonicalBaseUrl).hostname.toLowerCase();
    } catch {
      canonicalHost = 'embarqueviagem.com';
    }

    const isIndexingFlagEnabled = (env.ENABLE_INDEXING || '').trim() === 'true';
    const isCanonicalProd = hostname === canonicalHost && isIndexingFlagEnabled;

    // 4. robots.txt dinâmico por ambiente (nunca libera rastreamento em *.workers.dev/preview)
    if (url.pathname === '/robots.txt') {
      if (!isCanonicalProd) {
        return new Response('User-agent: *\nDisallow: /\n', {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      return new Response(
        `User-agent: *\nAllow: /\n\nSitemap: ${canonicalBaseUrl}/sitemap.xml\n`,
        {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }
      );
    }

    // 5. sitemap.xml (somente no domínio oficial indexável, com Content-Type XML real)
    if (url.pathname === '/sitemap.xml') {
      if (!isCanonicalProd) {
        return new Response('Sitemap disabled in preview environment.', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }

      const assetSitemap = await env.ASSETS.fetch(request);
      const assetContentType = (assetSitemap.headers.get('content-type') || '').toLowerCase();
      if (assetSitemap.status === 200 && assetContentType.includes('xml')) {
        const headers = new Headers(assetSitemap.headers);
        headers.set('Content-Type', 'application/xml; charset=utf-8');
        headers.set('Cache-Control', 'public, max-age=3600');
        headers.delete('X-Robots-Tag');
        return new Response(assetSitemap.body, { status: 200, headers });
      }

      const generatedXml = buildSitemapXml({
        publicBaseUrl: canonicalBaseUrl,
        isIndexingEnabled: true,
      });
      if (generatedXml) {
        return new Response(generatedXml, {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      }

      return new Response('Sitemap unavailable.', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    // 6. Entrega de Static Assets pré-renderizados + tratamento real de 404 e proteção de preview
    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    const contentType = (headers.get('content-type') || '').toLowerCase();

    // Qualquer resposta 404 deve manter status 404 e diretiva noindex
    if (assetRes.status === 404 || url.pathname === '/404' || url.pathname === '/404.html') {
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(assetRes.body, {
        status: assetRes.status === 404 ? 404 : 404,
        headers,
      });
    }

    // Redirecionamentos automáticos de Static Assets (ex: strip .html / trailing slash)
    if (assetRes.status >= 300 && assetRes.status < 400) {
      if (!isCanonicalProd) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }
      return new Response(assetRes.body, { status: assetRes.status, headers });
    }

    // Protege estritamente subdomínios *.workers.dev e ambientes de preview contra indexação
    if (!isCanonicalProd) {
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      if (contentType.includes('text/html') && typeof HTMLRewriter !== 'undefined') {
        const previewRes = new Response(assetRes.body, { status: assetRes.status, headers });
        return new HTMLRewriter()
          .on('meta[name="robots"]', {
            element(el) {
              el.setAttribute('content', 'noindex, nofollow');
            },
          })
          .on('link[rel="canonical"]', {
            element(el) {
              el.remove();
            },
          })
          .on('link[rel="alternate"][hreflang]', {
            element(el) {
              el.remove();
            },
          })
          .transform(previewRes);
      }
      return new Response(assetRes.body, { status: assetRes.status, headers });
    }

    // Em produção canônica (https://embarqueviagem.com), remove qualquer bloqueio global acidental de X-Robots-Tag
    // (páginas intencionalmente não indexáveis como legacy_review mantêm <meta name="robots" content="noindex, nofollow"> no HTML)
    headers.delete('X-Robots-Tag');
    return new Response(assetRes.body, { status: assetRes.status, headers });
  },
};
