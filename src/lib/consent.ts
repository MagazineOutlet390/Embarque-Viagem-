/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ConsentStatus = 'unset' | 'denied' | 'granted';

export interface CookieConsentState {
  version: 1;
  analytics: boolean;
  status: ConsentStatus;
  updatedAt: string | null;
}

export const CONSENT_STORAGE_KEY = 'embarque_cookie_consent_v1';

const DEFAULT_CONSENT_STATE: CookieConsentState = {
  version: 1,
  analytics: false,
  status: 'unset',
  updatedAt: null,
};

type ConsentListener = (state: CookieConsentState) => void;
const listeners = new Set<ConsentListener>();

let currentConsentState: CookieConsentState = { ...DEFAULT_CONSENT_STATE };

function notifyListeners(state: CookieConsentState) {
  listeners.forEach((listener) => {
    try {
      listener(state);
    } catch {
      // ignore listener errors
    }
  });
}

export function isValidConsentRecord(raw: unknown): raw is CookieConsentState {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (typeof obj.analytics !== 'boolean') return false;
  if (obj.status !== 'granted' && obj.status !== 'denied') return false;
  if (obj.updatedAt !== null && typeof obj.updatedAt !== 'string') return false;
  if (obj.status === 'granted' && obj.analytics !== true) return false;
  if (obj.status === 'denied' && obj.analytics !== false) return false;
  return true;
}

export function readStoredConsent(): CookieConsentState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_CONSENT_STATE };
  }
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONSENT_STATE };
    const parsed = JSON.parse(raw);
    if (isValidConsentRecord(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage/parse errors — default remains denied
  }
  return { ...DEFAULT_CONSENT_STATE };
}

export function loadInitialConsent(): CookieConsentState {
  const stored = readStoredConsent();
  currentConsentState = stored;
  notifyListeners(currentConsentState);
  return currentConsentState;
}

export function getConsentState(): CookieConsentState {
  return currentConsentState;
}

export function hasAnalyticsConsent(): boolean {
  return currentConsentState.status === 'granted' && currentConsentState.analytics === true;
}

export function subscribeConsent(listener: ConsentListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function deleteAnalyticsCookies(measurementId?: string): string[] {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return [];
  }

  const candidateNames = new Set<string>(['_ga', '_gid', '_gat']);
  if (measurementId && /^G-[A-Z0-9]+$/i.test(measurementId)) {
    const suffix = measurementId.replace(/^G-/i, '').toUpperCase();
    candidateNames.add(`_ga_${suffix}`);
    candidateNames.add(`_gat_gtag_${measurementId.replace(/-/g, '_')}`);
  }

  const existingCookies = document.cookie ? document.cookie.split(';') : [];
  for (const cookie of existingCookies) {
    const eqIndex = cookie.indexOf('=');
    const rawName = (eqIndex >= 0 ? cookie.slice(0, eqIndex) : cookie).trim();
    if (/^(_ga($|_)|_gid($|_)|_gat($|_)|_gac_)/i.test(rawName)) {
      candidateNames.add(rawName);
    }
  }

  const hostname = (window.location?.hostname || '').trim().toLowerCase();
  const domainVariants = new Set<string>(['']);
  if (hostname && hostname !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    domainVariants.add(hostname);
    domainVariants.add(`.${hostname}`);
    const parts = hostname.split('.');
    if (parts.length > 2) {
      const rootDomain = parts.slice(-2).join('.');
      domainVariants.add(rootDomain);
      domainVariants.add(`.${rootDomain}`);
    }
  }

  const removed: string[] = [];
  for (const name of candidateNames) {
    for (const domain of domainVariants) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/${domainAttr}; SameSite=Lax`;
    }
    removed.push(name);
  }

  return removed;
}

export function saveConsentPreference(analyticsGranted: boolean): CookieConsentState {
  const nextState: CookieConsentState = {
    version: 1,
    analytics: Boolean(analyticsGranted),
    status: analyticsGranted ? 'granted' : 'denied',
    updatedAt: new Date().toISOString(),
  };

  currentConsentState = nextState;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // ignore storage errors
    }
  }

  notifyListeners(currentConsentState);
  return currentConsentState;
}

export function resetConsentForTests(): void {
  currentConsentState = { ...DEFAULT_CONSENT_STATE };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  notifyListeners(currentConsentState);
}
