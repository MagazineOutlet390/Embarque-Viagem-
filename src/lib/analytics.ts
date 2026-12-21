/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AffiliateCategory, AffiliatePlacement } from './affiliateCatalog';
import { SITE_CONFIG } from '../config/site';
import { Language } from '../types';
import { deleteAnalyticsCookies, hasAnalyticsConsent } from './consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const GA_SCRIPT_ATTR = 'data-embarque-ga4';
const SAFE_QUERY_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
]);
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

let scriptLoadedOrRequested = false;
let gaConfigured = false;
let lastTrackedLocation: string | null = null;
let previousTrackedLocation: string | null = null;
const firedNewsletterTokens = new Set<string>();

export function getMeasurementId(): string {
  return SITE_CONFIG.ga4MeasurementId || '';
}

export function isAnalyticsAllowedHost(hostname?: string): boolean {
  const targetHost = (
    hostname ?? (typeof window !== 'undefined' ? window.location?.hostname || '' : '')
  )
    .trim()
    .toLowerCase();
  return targetHost === SITE_CONFIG.analyticsAllowedHost;
}

export function canCollectAnalytics(hostname?: string): boolean {
  return Boolean(getMeasurementId()) && isAnalyticsAllowedHost(hostname) && hasAnalyticsConsent();
}

export function sanitizeUrlForAnalytics(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl, `https://${SITE_CONFIG.analyticsAllowedHost}`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    parsed.username = '';
    parsed.password = '';
    parsed.hash = '';
    parsed.pathname = parsed.pathname.replace(EMAIL_PATTERN, '[redacted]');

    const sanitizedParams = new URLSearchParams();
    parsed.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!SAFE_QUERY_PARAMS.has(lowerKey)) return;
      if (EMAIL_PATTERN.test(value)) {
        EMAIL_PATTERN.lastIndex = 0;
        return;
      }
      EMAIL_PATTERN.lastIndex = 0;
      const cleanVal = value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 120);
      if (cleanVal) {
        sanitizedParams.set(lowerKey, cleanVal);
      }
    });
    const qs = sanitizedParams.toString();
    parsed.search = qs ? `?${qs}` : '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeTitleForAnalytics(rawTitle: string): string {
  if (!rawTitle || typeof rawTitle !== 'string') return '';
  return rawTitle
    .replace(EMAIL_PATTERN, '[redacted]')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

function hasExistingGaScriptTag(measurementId: string): boolean {
  if (typeof document === 'undefined') return false;
  const scripts = Array.from(document.querySelectorAll('script[src]'));
  return scripts.some((el) => {
    const src = el.getAttribute('src') || '';
    return (
      el.getAttribute(GA_SCRIPT_ATTR) === 'true' ||
      src.includes(`googletagmanager.com/gtag/js?id=${measurementId}`) ||
      src.includes('googletagmanager.com/gtag/js')
    );
  });
}

function ensureGtagInitialized(measurementId: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  window[`ga-disable-${measurementId}`] = false;
  window.dataLayer = window.dataLayer || [];

  if (typeof window.gtag !== 'function') {
    // Use official arguments queue expected by gtag.js
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }

  if (!gaConfigured) {
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    gaConfigured = true;
  } else {
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }

  if (!scriptLoadedOrRequested && !hasExistingGaScriptTag(measurementId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute(GA_SCRIPT_ATTR, 'true');
    document.head.appendChild(script);
    scriptLoadedOrRequested = true;
  }
}

export function enableAnalytics(): void {
  if (!canCollectAnalytics()) return;
  const measurementId = getMeasurementId();
  if (!measurementId) return;
  ensureGtagInitialized(measurementId);
}

export function disableAndCleanupAnalytics(): void {
  const measurementId = getMeasurementId();
  if (typeof window !== 'undefined' && measurementId) {
    window[`ga-disable-${measurementId}`] = true;
    if (typeof window.gtag === 'function' && gaConfigured) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    }
  }

  if (typeof document !== 'undefined') {
    document.querySelectorAll(`script[${GA_SCRIPT_ATTR}="true"]`).forEach((node) => node.remove());
  }

  scriptLoadedOrRequested = false;
  lastTrackedLocation = null;
  firedNewsletterTokens.clear();
  deleteAnalyticsCookies(measurementId);
}

export interface PageViewResult {
  sent: boolean;
  reason?: 'no-consent' | 'disallowed-host' | 'missing-id' | 'duplicate';
  payload?: {
    page_location: string;
    page_title: string;
    page_referrer: string;
    language: string;
  };
}

export function trackPageView(options?: {
  language?: Language;
  hostnameOverride?: string;
  force?: boolean;
}): PageViewResult {
  const measurementId = getMeasurementId();
  if (!measurementId) {
    return { sent: false, reason: 'missing-id' };
  }

  if (!isAnalyticsAllowedHost(options?.hostnameOverride)) {
    return { sent: false, reason: 'disallowed-host' };
  }

  if (!hasAnalyticsConsent()) {
    return { sent: false, reason: 'no-consent' };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { sent: false, reason: 'disallowed-host' };
  }

  ensureGtagInitialized(measurementId);

  const sanitizedLocation = sanitizeUrlForAnalytics(window.location.href);
  if (!sanitizedLocation) {
    return { sent: false, reason: 'disallowed-host' };
  }

  if (!options?.force && lastTrackedLocation === sanitizedLocation) {
    return { sent: false, reason: 'duplicate' };
  }

  const sanitizedTitle = sanitizeTitleForAnalytics(document.title || SITE_CONFIG.brandName);
  const rawReferrer =
    previousTrackedLocation !== null ? previousTrackedLocation : document.referrer || '';
  const sanitizedReferrer = sanitizeUrlForAnalytics(rawReferrer);

  const localeMap: Record<Language, string> = {
    pt: 'pt-BR',
    es: 'es-419',
    en: 'en-US',
  };
  const languageCode = options?.language ? localeMap[options.language] : document.documentElement.lang || 'pt-BR';

  const payload = {
    page_location: sanitizedLocation,
    page_title: sanitizedTitle,
    page_referrer: sanitizedReferrer,
    language: languageCode,
  };

  window.gtag?.('event', 'page_view', payload);

  previousTrackedLocation = sanitizedLocation;
  lastTrackedLocation = sanitizedLocation;

  return { sent: true, payload };
}

export interface NewsletterSignupEventResult {
  sent: boolean;
  reason?:
    | 'not-confirmed'
    | 'missing-conversion-token'
    | 'no-consent'
    | 'disallowed-host'
    | 'missing-id'
    | 'duplicate-event';
  payload?: {
    language: 'pt-BR' | 'es-419' | 'en-US';
    signup_source: string;
    page_location: string;
  };
}

const NEWSLETTER_CONVERSION_STORAGE_PREFIX = 'embarque_nl_conv_v1:';

function sanitizeNewsletterSource(rawSource: string): string {
  if (!rawSource || typeof rawSource !== 'string') return 'website';
  const scrubbed = rawSource
    .replace(EMAIL_PATTERN, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return scrubbed || 'website';
}

function hasPersistedConversionToken(token: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage?.getItem(`${NEWSLETTER_CONVERSION_STORAGE_PREFIX}${token}`) === '1';
  } catch {
    return false;
  }
}

function persistConversionToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage?.setItem(`${NEWSLETTER_CONVERSION_STORAGE_PREFIX}${token}`, '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * Fires GA4 `newsletter_signup` EXCLUSIVELY after a server-verified Double Opt-In
 * confirmation proving active list 9 membership, opaque single-use conversionToken,
 * valid analytics consent, and single-fire deduplication.
 * NEVER fires on uniform form submit (HTTP 200/202) and NEVER sends PII.
 */
export function trackNewsletterSignup(options: {
  verifiedByConfirmationEndpoint: boolean;
  confirmedListMembership: boolean;
  conversionToken: string;
  language: Language;
  source: string;
  hostnameOverride?: string;
}): NewsletterSignupEventResult {
  if (
    options.verifiedByConfirmationEndpoint !== true ||
    options.confirmedListMembership !== true
  ) {
    return { sent: false, reason: 'not-confirmed' };
  }

  const token = (options.conversionToken || '').trim();
  if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) {
    return { sent: false, reason: 'missing-conversion-token' };
  }

  const measurementId = getMeasurementId();
  if (!measurementId) {
    return { sent: false, reason: 'missing-id' };
  }

  if (!isAnalyticsAllowedHost(options.hostnameOverride)) {
    return { sent: false, reason: 'disallowed-host' };
  }

  if (!hasAnalyticsConsent()) {
    return { sent: false, reason: 'no-consent' };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { sent: false, reason: 'disallowed-host' };
  }

  if (firedNewsletterTokens.has(token) || hasPersistedConversionToken(token)) {
    return { sent: false, reason: 'duplicate-event' };
  }

  ensureGtagInitialized(measurementId);

  const sanitizedLocation = sanitizeUrlForAnalytics(window.location.href);
  if (!sanitizedLocation) {
    return { sent: false, reason: 'disallowed-host' };
  }

  const localeMap: Record<Language, 'pt-BR' | 'es-419' | 'en-US'> = {
    pt: 'pt-BR',
    es: 'es-419',
    en: 'en-US',
  };

  const payload = {
    language: localeMap[options.language] || 'pt-BR',
    signup_source: sanitizeNewsletterSource(options.source),
    page_location: sanitizedLocation,
  };

  window.gtag?.('event', 'newsletter_signup', payload);

  firedNewsletterTokens.add(token);
  persistConversionToken(token);

  return { sent: true, payload };
}

type CommercialEvent = { language: Language } & (
  | { name: 'affiliate_click'; placement: AffiliatePlacement; category: AffiliateCategory; partnerId: string }
  | { name: 'calculator_start' | 'calculator_complete'; tool: 'route' | 'budget' }
  | { name: 'calculator_transfer'; tool: 'route'; placement: 'result_to_budget' }
);

export function trackCommercialEvent(event: CommercialEvent): boolean {
  const id = getMeasurementId();
  if (!id || typeof window === 'undefined' || typeof document === 'undefined' ||
      !isAnalyticsAllowedHost() || !hasAnalyticsConsent()) return false;

  const pageLocation = sanitizeUrlForAnalytics(window.location.href);
  if (!pageLocation) return false;
  const language = { pt: 'pt-BR', es: 'es-419', en: 'en-US' }[event.language];
  const details = event.name === 'affiliate_click'
    ? { partner_id: event.partnerId, affiliate_category: event.category, cta_location: event.placement }
    : { calculator_tool: event.tool, ...(event.name === 'calculator_transfer' ? { cta_location: event.placement } : {}) };

  ensureGtagInitialized(id);
  if (!window.gtag) return false;
  window.gtag('event', event.name, {
    language, page_location: pageLocation.split('?')[0], page_referrer: '',
    ...details,
  });
  return true;
}

export function resetAnalyticsStateForTests(): void {
  const measurementId = getMeasurementId();
  if (typeof window !== 'undefined' && measurementId) {
    delete window[`ga-disable-${measurementId}`];
    delete window.gtag;
    delete window.dataLayer;
  }
  if (typeof document !== 'undefined') {
    document.querySelectorAll(`script[${GA_SCRIPT_ATTR}="true"]`).forEach((node) => node.remove());
  }
  scriptLoadedOrRequested = false;
  gaConfigured = false;
  lastTrackedLocation = null;
  previousTrackedLocation = null;
  firedNewsletterTokens.clear();
}
