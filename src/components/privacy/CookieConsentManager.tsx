/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Language } from '../../types';
import {
  CookieConsentState,
  getConsentState,
  saveConsentPreference,
  subscribeConsent,
} from '../../lib/consent';
import { getPathForRoute } from '../../lib/seo';

interface CookieConsentManagerProps {
  currentLang: Language;
  preferencesOpen: boolean;
  onClosePreferences: () => void;
  onOpenPreferences: () => void;
  onOpenPrivacyPolicy: () => void;
  onConsentUpdated: (granted: boolean) => void;
}

const CONSENT_COPY: Record<
  Language,
  {
    bannerTitle: string;
    bannerDesc: string;
    acceptAll: string;
    rejectAll: string;
    customize: string;
    privacyLink: string;
    modalTitle: string;
    modalSubtitle: string;
    essentialTitle: string;
    essentialDesc: string;
    alwaysActive: string;
    analyticsTitle: string;
    analyticsDesc: string;
    savePrefs: string;
    statusGranted: string;
    statusDenied: string;
    closeAria: string;
  }
> = {
  pt: {
    bannerTitle: 'Privacidade e Preferências de Cookies',
    bannerDesc:
      'Utilizamos armazenamento essencial para idioma e ferramentas locais. Com a sua permissão, ativamos o Google Analytics 4 para estatísticas agregadas de leitura, sem personalização de anúncios.',
    acceptAll: 'Aceitar análise',
    rejectAll: 'Recusar opcionais',
    customize: 'Preferências',
    privacyLink: 'Política de Privacidade',
    modalTitle: 'Preferências de Privacidade e Cookies',
    modalSubtitle:
      'Gerencie o consentimento de medição anônima a qualquer momento. A coleta só ocorre mediante autorização explícita.',
    essentialTitle: 'Armazenamento Essencial',
    essentialDesc:
      'Mantém suas preferências de idioma, checklist de viagem e escolha de consentimento.',
    alwaysActive: 'Sempre ativo',
    analyticsTitle: 'Medição Analítica (Google Analytics 4)',
    analyticsDesc:
      'Ajuda a entender quais guias de viagem são mais úteis no portal. Sem compartilhamento publicitário e com IP/dados pessoais protegidos.',
    savePrefs: 'Salvar preferências',
    statusGranted: 'Ativo',
    statusDenied: 'Desativado',
    closeAria: 'Fechar preferências de cookies',
  },
  es: {
    bannerTitle: 'Privacidad y Preferencias de Cookies',
    bannerDesc:
      'Utilizamos almacenamiento esencial para el idioma y herramientas locales. Con tu permiso, activamos Google Analytics 4 para estadísticas agregadas de lectura, sin personalización publicitaria.',
    acceptAll: 'Aceptar análisis',
    rejectAll: 'Rechazar opcionales',
    customize: 'Preferencias',
    privacyLink: 'Política de Privacidad',
    modalTitle: 'Preferencias de Privacidad y Cookies',
    modalSubtitle:
      'Administra el consentimiento de medición agregada en cualquier momento. La recolección solo ocurre tras autorización explícita.',
    essentialTitle: 'Almacenamiento Esencial',
    essentialDesc:
      'Conserva tus preferencias de idioma, lista de viaje y elección de consentimiento.',
    alwaysActive: 'Siempre activo',
    analyticsTitle: 'Medición Analítica (Google Analytics 4)',
    analyticsDesc:
      'Ayuda a conocer qué guías editoriales son más útiles. Sin personalización de anuncios ni transmisión de datos personales.',
    savePrefs: 'Guardar preferencias',
    statusGranted: 'Activo',
    statusDenied: 'Desactivado',
    closeAria: 'Cerrar preferencias de cookies',
  },
  en: {
    bannerTitle: 'Privacy & Cookie Preferences',
    bannerDesc:
      'We use essential storage for language and local planning tools. With your permission, we enable Google Analytics 4 for aggregate readership insights, with ad personalization disabled.',
    acceptAll: 'Accept analytics',
    rejectAll: 'Reject optional',
    customize: 'Preferences',
    privacyLink: 'Privacy Policy',
    modalTitle: 'Privacy & Cookie Preferences',
    modalSubtitle:
      'Manage aggregate analytics consent at any time. Measurement only runs after explicit authorization.',
    essentialTitle: 'Essential Storage',
    essentialDesc:
      'Preserves your language selection, travel checklist, and consent choice.',
    alwaysActive: 'Always active',
    analyticsTitle: 'Analytics Measurement (Google Analytics 4)',
    analyticsDesc:
      'Helps us understand which travel guides are most helpful. No ad personalization and no personal form data transmitted.',
    savePrefs: 'Save preferences',
    statusGranted: 'Enabled',
    statusDenied: 'Disabled',
    closeAria: 'Close cookie preferences',
  },
};

export const CookieConsentManager: React.FC<CookieConsentManagerProps> = ({
  currentLang,
  preferencesOpen,
  onClosePreferences,
  onOpenPreferences,
  onOpenPrivacyPolicy,
  onConsentUpdated,
}) => {
  const [mounted, setMounted] = useState(false);
  const [consentState, setConsentState] = useState<CookieConsentState>(() => getConsentState());
  const [draftAnalytics, setDraftAnalytics] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = getConsentState();
    setConsentState(current);
    setDraftAnalytics(current.analytics);
    return subscribeConsent((next) => {
      setConsentState(next);
      setDraftAnalytics(next.analytics);
    });
  }, []);

  useEffect(() => {
    if (preferencesOpen) {
      setDraftAnalytics(consentState.analytics);
    }
  }, [preferencesOpen, consentState.analytics]);

  if (!mounted) return null;

  const copy = CONSENT_COPY[currentLang];
  const showBanner = consentState.status === 'unset' && !preferencesOpen;

  const handleDecision = (granted: boolean) => {
    saveConsentPreference(granted);
    onConsentUpdated(granted);
    onClosePreferences();
  };

  return (
    <>
      {showBanner && (
        <aside
          aria-label={copy.bannerTitle}
          className="fixed bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-50 max-w-4xl max-h-[85vh] overflow-y-auto mx-auto bg-[#FAF8F3] border border-[#16283F]/20 rounded-xl shadow-xl p-4 sm:p-5 text-[#1C2230]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#16283F]">
                <Cookie className="w-4 h-4 text-[#B8923B] shrink-0" />
                <span>{copy.bannerTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#1C2230]/80 leading-relaxed">
                {copy.bannerDesc}{' '}
                <a
                  href={getPathForRoute('privacy', undefined, currentLang)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenPrivacyPolicy();
                  }}
                  className="underline text-[#16283F] hover:text-[#B8923B] font-medium cursor-pointer"
                >
                  {copy.privacyLink}
                </a>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPreferences}
                className="px-3 py-2 text-xs font-medium text-[#16283F] bg-white border border-[#1C2230]/20 rounded-md hover:border-[#B8923B] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {copy.customize}
              </button>
              <button
                type="button"
                onClick={() => handleDecision(false)}
                className="px-3.5 py-2 text-xs font-semibold text-[#16283F] bg-white border border-[#1C2230]/25 rounded-md hover:bg-[#1C2230]/5 transition-colors cursor-pointer"
              >
                {copy.rejectAll}
              </button>
              <button
                type="button"
                onClick={() => handleDecision(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#16283F] rounded-md hover:bg-[#16283F]/90 transition-colors cursor-pointer"
              >
                {copy.acceptAll}
              </button>
            </div>
          </div>
        </aside>
      )}

      {preferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="embarque-cookie-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16283F]/50 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FAF8F3] border border-[#1C2230]/20 rounded-xl shadow-2xl text-[#1C2230]">
            <div className="flex items-start justify-between gap-4 p-5 border-b border-[#1C2230]/10 bg-white">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#16283F]">
                  <ShieldCheck className="w-4 h-4 text-[#B8923B]" />
                  <h2 id="embarque-cookie-modal-title" className="font-editorial text-xl">
                    {copy.modalTitle}
                  </h2>
                </div>
                <p className="text-xs text-[#1C2230]/75 leading-relaxed">{copy.modalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClosePreferences}
                aria-label={copy.closeAria}
                className="p-1.5 rounded-md text-[#1C2230]/60 hover:text-[#16283F] hover:bg-[#1C2230]/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-4 bg-white rounded-lg border border-[#1C2230]/10 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#16283F]">{copy.essentialTitle}</div>
                  <p className="text-xs text-[#1C2230]/70 leading-relaxed">{copy.essentialDesc}</p>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B8923B] shrink-0">
                  {copy.alwaysActive}
                </span>
              </div>

              <div className="p-4 bg-white rounded-lg border border-[#1C2230]/15 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="embarque-analytics-consent-toggle"
                    className="text-xs font-semibold text-[#16283F] block cursor-pointer"
                  >
                    {copy.analyticsTitle}
                  </label>
                  <p className="text-xs text-[#1C2230]/70 leading-relaxed">{copy.analyticsDesc}</p>
                  <span className="inline-block text-[11px] font-medium text-[#1C2230]/60 pt-1">
                    {draftAnalytics ? copy.statusGranted : copy.statusDenied}
                  </span>
                </div>
                <input
                  id="embarque-analytics-consent-toggle"
                  type="checkbox"
                  checked={draftAnalytics}
                  onChange={(e) => setDraftAnalytics(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#16283F] cursor-pointer shrink-0"
                />
              </div>
            </div>

            <div className="px-5 py-4 bg-white border-t border-[#1C2230]/10 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleDecision(false)}
                className="px-3.5 py-2 text-xs font-semibold text-[#16283F] bg-white border border-[#1C2230]/20 rounded-md hover:bg-[#1C2230]/5 transition-colors cursor-pointer"
              >
                {copy.rejectAll}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision(draftAnalytics)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#16283F] rounded-md hover:bg-[#16283F]/90 transition-colors cursor-pointer"
                >
                  {copy.savePrefs}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
