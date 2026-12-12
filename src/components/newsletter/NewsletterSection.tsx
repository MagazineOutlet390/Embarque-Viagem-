/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Mail, Check, AlertCircle, Send, ShieldCheck, Clock, Info } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../i18n/translations';
import {
  NEWSLETTER_UI_COPY,
  NewsletterUiStatus,
  submitNewsletterSignup,
} from '../../lib/newsletterClient';

interface NewsletterSectionProps {
  currentLang: Language;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ currentLang }) => {
  const t = translations[currentLang].sections;
  const ui = translations[currentLang].homeUi;
  const nArt = translations[currentLang].newsletterArticle;
  const copy = NEWSLETTER_UI_COPY[currentLang];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<NewsletterUiStatus>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const inFlightRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || status === 'loading') return;

    inFlightRef.current = true;
    setStatus('loading');
    setFeedbackMessage('');

    try {
      const outcome = await submitNewsletterSignup({
        name,
        email,
        language: currentLang,
        source: 'homepage_newsletter',
        consentGiven: consent,
        honeypotWebsite: website,
      });

      setStatus(outcome.uiStatus);
      setFeedbackMessage(outcome.message);

      if (outcome.shouldResetForm) {
        setName('');
        setEmail('');
        setConsent(false);
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-[#16283F] text-white" aria-labelledby="newsletter-home-heading">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs text-[#B8923B] font-semibold tracking-wider uppercase mb-4">
          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{ui.editorialCorrespondence}</span>
        </div>

        <h2
          id="newsletter-home-heading"
          className="font-editorial text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4 text-balance"
        >
          {t.newsletterTitle}
        </h2>

        <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed mb-8">
          {t.newsletterSubtitle}
        </p>

        {status === 'subscribed' ? (
          <div
            role="status"
            aria-live="polite"
            className="p-6 bg-white/10 border border-emerald-400/40 rounded-xl max-w-md mx-auto text-left animate-in fade-in"
          >
            <div className="flex items-center gap-2 text-emerald-400 font-medium text-sm mb-1">
              <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{copy.subscribedTitle}</span>
            </div>
            <p className="text-xs text-white/85 leading-relaxed">{feedbackMessage}</p>
          </div>
        ) : status === 'pending_confirmation' ? (
          <div
            role="status"
            aria-live="polite"
            className="p-6 bg-white/10 border border-[#B8923B]/50 rounded-xl max-w-md mx-auto text-left animate-in fade-in"
          >
            <div className="flex items-center gap-2 text-[#B8923B] font-medium text-sm mb-1">
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{copy.pendingTitle}</span>
            </div>
            <p className="text-xs text-white/85 leading-relaxed">{feedbackMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="max-w-xl mx-auto space-y-4">
            {/* Honeypot anti-bot field (hidden from users and assistive tech) */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="newsletter-home-website">{copy.honeypotLabel}</label>
              <input
                id="newsletter-home-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              <div>
                <label
                  htmlFor="newsletter-home-name"
                  className="block text-[11px] uppercase tracking-wider text-white/75 mb-1"
                >
                  {nArt.nameLabel}
                </label>
                <input
                  id="newsletter-home-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  disabled={status === 'loading'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder-white/45 focus:border-[#B8923B] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="newsletter-home-email"
                  className="block text-[11px] uppercase tracking-wider text-white/75 mb-1"
                >
                  {nArt.emailLabel}
                </label>
                <input
                  id="newsletter-home-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  disabled={status === 'loading'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder-white/45 focus:border-[#B8923B] focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            {/* Explicit marketing email consent (never pre-checked; independent of GA4 analytics cookies) */}
            <div className="flex items-start gap-2.5 text-left pt-1">
              <input
                type="checkbox"
                id="consentCheck"
                name="consentGiven"
                required
                disabled={status === 'loading'}
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#B8923B] cursor-pointer shrink-0"
              />
              <label htmlFor="consentCheck" className="text-xs text-white/80 cursor-pointer leading-relaxed">
                <span>{t.consentText}</span>
                <span className="block text-[11px] text-white/55 mt-0.5">
                  {copy.consentSeparateNote}
                </span>
              </label>
            </div>

            {status === 'already_subscribed' && (
              <div
                role="status"
                aria-live="polite"
                className="p-3 bg-white/10 border border-[#B8923B]/40 rounded-lg text-xs text-white/90 flex items-start gap-2 text-left"
              >
                <Info className="w-4 h-4 shrink-0 text-[#B8923B] mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block font-semibold text-[#B8923B] mb-0.5">
                    {copy.alreadySubscribedTitle}
                  </strong>
                  <span>{feedbackMessage}</span>
                </div>
              </div>
            )}

            {status === 'unsubscribed_or_suppressed' && (
              <div
                role="status"
                aria-live="polite"
                className="p-3 bg-white/10 border border-white/25 rounded-lg text-xs text-white/85 flex items-start gap-2 text-left"
              >
                <Info className="w-4 h-4 shrink-0 text-[#B8923B] mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block font-semibold text-white mb-0.5">
                    {copy.privacyNoticeTitle}
                  </strong>
                  <span>{feedbackMessage}</span>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 bg-red-900/40 border border-red-500/35 rounded-lg text-xs text-red-100 flex items-start gap-2 text-left"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
                <span>{feedbackMessage || copy.serviceUnavailable}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              aria-busy={status === 'loading'}
              className="w-full sm:w-auto px-8 py-3 bg-[#B8923B] text-[#16283F] font-semibold text-sm rounded-lg hover:bg-[#B8923B]/90 transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 text-[#16283F]" aria-hidden="true" />
              <span>{status === 'loading' ? nArt.submittingBtn : t.subscribeBtn}</span>
            </button>
          </form>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-white/55">
          <ShieldCheck className="w-3.5 h-3.5 text-[#B8923B] shrink-0" aria-hidden="true" />
          <span>{ui.privacyAssuredNote}</span>
        </div>
      </div>
    </section>
  );
};
