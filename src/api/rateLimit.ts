/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CloudflareRateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface CloudflareKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface RateLimitEnv {
  NEWSLETTER_RATE_LIMITER?: CloudflareRateLimitBinding;
  NEWSLETTER_KV?: CloudflareKvNamespace;
}

export interface RateLimitConfig {
  maxRequests: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  backend: 'cf-ratelimiter' | 'cf-kv' | 'cf-cache' | 'memory-dev';
}

export interface RateLimiterAdapter {
  check(key: string, config: RateLimitConfig): Promise<RateLimitResult>;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 5,
  windowSeconds: 600, // 5 attempts per 10 minutes per hashed IP / email key
};

// Local development / unit test fallback map (never sole mechanism in Cloudflare Workers)
const memoryWindows = new Map<string, { count: number; resetAtMs: number }>();

/**
 * Hashes an identifier (such as IP or normalized email) with SHA-256 so no PII
 * is ever stored in rate-limit keys, KV entries, Cache URLs, or logs.
 */
export async function hashIdentifier(raw: string): Promise<string> {
  const input = (raw || 'anonymous').trim().toLowerCase();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`embarque:rl:v1:${input}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .slice(0, 16)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic non-cryptographic fallback only when Web Crypto is absent
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}

export function extractClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp && cfIp.trim()) return cfIp.trim();

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded && forwarded.trim()) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp && realIp.trim()) return realIp.trim();

  return 'unknown';
}

function getEdgeDefaultCache(): Cache | null {
  try {
    const g = globalThis as unknown as { caches?: { default?: Cache } };
    return g.caches?.default ?? null;
  } catch {
    return null;
  }
}

async function checkWithEdgeCache(
  cache: Cache,
  key: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowBucket = Math.floor(nowSec / config.windowSeconds);
  const windowResetSec = (windowBucket + 1) * config.windowSeconds;
  const retryAfterSeconds = Math.max(1, windowResetSec - nowSec);

  // Synthetic HTTPS URL scoped strictly to internal cache key namespace
  const cacheUrl = `https://rate-limit.internal.embarqueviagem.com/v1/${encodeURIComponent(
    key
  )}/${windowBucket}`;
  const cacheRequest = new Request(cacheUrl, { method: 'GET' });

  let count = 0;
  try {
    const existing = await cache.match(cacheRequest);
    if (existing) {
      const parsed = (await existing.json().catch(() => null)) as { count?: number } | null;
      if (parsed && typeof parsed.count === 'number' && Number.isFinite(parsed.count)) {
        count = parsed.count;
      }
    }
  } catch {
    // Cache read miss/failure: continue safely with count 0
  }

  if (count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      backend: 'cf-cache',
    };
  }

  const nextCount = count + 1;
  try {
    const cacheResponse = new Response(JSON.stringify({ count: nextCount }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `public, max-age=${retryAfterSeconds}`,
      },
    });
    await cache.put(cacheRequest, cacheResponse);
  } catch {
    // Ignore transient cache write errors so legitimate users are not broken
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - nextCount),
    retryAfterSeconds,
    backend: 'cf-cache',
  };
}

async function checkWithKv(
  kv: CloudflareKvNamespace,
  key: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowBucket = Math.floor(nowSec / config.windowSeconds);
  const windowResetSec = (windowBucket + 1) * config.windowSeconds;
  const retryAfterSeconds = Math.max(1, windowResetSec - nowSec);
  const kvKey = `rl:nl:${key}:${windowBucket}`;

  let count = 0;
  try {
    const raw = await kv.get(kvKey);
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed > 0) count = parsed;
    }
  } catch {
    // Fall back safely on transient KV read error
  }

  if (count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      backend: 'cf-kv',
    };
  }

  const nextCount = count + 1;
  try {
    await kv.put(kvKey, String(nextCount), {
      expirationTtl: Math.max(60, retryAfterSeconds + 30),
    });
  } catch {
    // Ignore transient KV write error
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - nextCount),
    retryAfterSeconds,
    backend: 'cf-kv',
  };
}

function checkWithMemoryFallback(key: string, config: RateLimitConfig): RateLimitResult {
  const nowMs = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const current = memoryWindows.get(key);

  if (!current || nowMs >= current.resetAtMs) {
    // Prune stale entries opportunistically to cap memory footprint
    if (memoryWindows.size > 1000) {
      for (const [k, v] of memoryWindows.entries()) {
        if (nowMs >= v.resetAtMs) memoryWindows.delete(k);
      }
    }
    memoryWindows.set(key, { count: 1, resetAtMs: nowMs + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, config.maxRequests - 1),
      retryAfterSeconds: config.windowSeconds,
      backend: 'memory-dev',
    };
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAtMs - nowMs) / 1000));
  if (current.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      backend: 'memory-dev',
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - current.count),
    retryAfterSeconds,
    backend: 'memory-dev',
  };
}

/**
 * Multi-tier rate limiter engineered for Cloudflare Workers Free Plan:
 * 1. Native Cloudflare Workers Rate Limiting binding (`env.NEWSLETTER_RATE_LIMITER`) when configured.
 * 2. Cloudflare Workers KV (`env.NEWSLETTER_KV`) when bound.
 * 3. Cloudflare Edge Cache API (`caches.default`) — persists across Worker isolates in the PoP with zero paid add-ons.
 * 4. In-memory map ONLY as fallback for local Node/Express development or unit tests.
 */
export async function enforceNewsletterRateLimit(
  env: RateLimitEnv,
  rawKey: string,
  config: RateLimitConfig = DEFAULT_CONFIG,
  customAdapter?: RateLimiterAdapter
): Promise<RateLimitResult> {
  const hashedKey = await hashIdentifier(rawKey);

  if (customAdapter) {
    return customAdapter.check(hashedKey, config);
  }

  if (env?.NEWSLETTER_RATE_LIMITER && typeof env.NEWSLETTER_RATE_LIMITER.limit === 'function') {
    try {
      const outcome = await env.NEWSLETTER_RATE_LIMITER.limit({ key: `nl:${hashedKey}` });
      return {
        allowed: outcome.success,
        remaining: outcome.success ? 1 : 0,
        retryAfterSeconds: config.windowSeconds,
        backend: 'cf-ratelimiter',
      };
    } catch {
      // Fall through to secondary edge store if binding throws transiently
    }
  }

  if (env?.NEWSLETTER_KV && typeof env.NEWSLETTER_KV.get === 'function') {
    return checkWithKv(env.NEWSLETTER_KV, hashedKey, config);
  }

  const edgeCache = getEdgeDefaultCache();
  if (edgeCache) {
    return checkWithEdgeCache(edgeCache, hashedKey, config);
  }

  return checkWithMemoryFallback(hashedKey, config);
}

export function resetMemoryRateLimiterForTests(): void {
  memoryWindows.clear();
}
