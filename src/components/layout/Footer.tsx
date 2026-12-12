/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, ShieldCheck, Heart } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../i18n/translations';
import { getPathForRoute } from '../../lib/seo';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  currentLang: Language;
  onNavigate: (view: string, slug?: string) => void;
  onOpenCookiePreferences?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onNavigate,
  onOpenCookiePreferences,
}) => {
  const t = translations[currentLang];
  const cookiePrefsLabel =
    currentLang === 'es'
      ? 'Preferencias de Cookies'
      : currentLang === 'en'
        ? 'Cookie Preferences'
        : 'Preferências de Cookies';

  const handleAnchorLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: string,
    slug?: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(view, slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerDestinations = [
    { slug: 'bombinhas', label: 'Bombinhas (SC)' },
    { slug: 'florianopolis', label: 'Florianópolis (SC)' },
    { slug: 'itapema', label: 'Itapema (SC)' },
    { slug: 'porto-belo', label: 'Porto Belo (SC)' },
    { slug: 'balneario-camboriu', label: 'Balneário Camboriú (SC)' },
    { slug: 'buzios', label: 'Armação dos Búzios (RJ)' },
    { slug: 'angra-dos-reis', label: 'Angra dos Reis & Ilha Grande' },
  ];

  return (
    <footer className="bg-[#16283F] text-white border-t border-[#1C2230]/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-white/10">
          {/* Brand Manifesto (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href={getPathForRoute('home', undefined, currentLang)}
              onClick={(e) => handleAnchorLink(e, 'home')}
              aria-label={
                currentLang === 'es'
                  ? 'Embarque Viagem — Ir al inicio'
                  : currentLang === 'en'
                    ? 'Embarque Viagem — Go to homepage'
                    : 'Embarque Viagem — Ir para a página inicial'
              }
              className="inline-flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923B] rounded-md"
            >
              <BrandLogo
                variant="dark"
                className="h-11 sm:h-12 w-auto transition-opacity group-hover:opacity-90"
                label="Embarque Viagem"
              />
            </a>
            <p className="text-xs sm:text-sm text-white/70 max-w-sm leading-relaxed">
              {t.footer.editorialMission}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#B8923B]">
              <Compass className="w-4 h-4" />
              <span className="uppercase tracking-widest font-semibold text-[11px]">
                {t.homeUi.footerEdition}
              </span>
            </div>
          </div>

          {/* Navigation Links (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B8923B] block">
              {t.footer.quickLinks}
            </span>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <a
                  href={getPathForRoute('destinations', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'destinations')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.destinations}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('articles', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'articles')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.guides}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('calculator', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'calculator')}
                  className="hover:text-white transition-colors text-[#B8923B]"
                >
                  {t.nav.calculator}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('route-calculator', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'route-calculator')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.routeCalculator}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('comparator', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'comparator')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.comparator}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('profiles', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'profiles')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.profiles}
                </a>
              </li>
            </ul>
          </div>

          {/* Regional Portals (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B8923B] block">
              {t.homeUi.footerDestinationsTitle}
            </span>
            <ul className="space-y-2 text-xs text-white/75">
              {footerDestinations.map((dest) => (
                <li key={dest.slug}>
                  <a
                    href={getPathForRoute('destination', dest.slug, currentLang)}
                    onClick={(e) => handleAnchorLink(e, 'destination', dest.slug)}
                    className="hover:text-white transition-colors"
                  >
                    {dest.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Transparency (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B8923B] block">
              {t.footer.legal}
            </span>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <a
                  href={getPathForRoute('about', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'about')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('contact', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'contact')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.contact}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('privacy', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'privacy')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.privacy}
                </a>
              </li>
              {onOpenCookiePreferences && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cookiePrefsLabel}
                  </button>
                </li>
              )}
              <li>
                <a
                  href={getPathForRoute('terms', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'terms')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.terms}
                </a>
              </li>
              <li>
                <a
                  href={getPathForRoute('affiliates', undefined, currentLang)}
                  onClick={(e) => handleAnchorLink(e, 'affiliates')}
                  className="hover:text-white transition-colors text-[#B8923B]"
                >
                  {t.footer.affiliateDisclosure}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Commercial Affiliate Disclaimer */}
        <div className="py-6 text-xs text-white/60 leading-relaxed border-b border-white/10 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#B8923B] shrink-0 mt-0.5" />
          <p>{t.footer.commercialDisclosure}</p>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/50 gap-4">
          <div>© {new Date().getFullYear()} {t.footer.rights}</div>
          <div className="flex items-center gap-1">
            <span>{t.homeUi.footerTagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
