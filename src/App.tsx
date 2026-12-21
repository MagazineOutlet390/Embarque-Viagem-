/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/home/Hero';
import { FeaturedDestinations } from './components/home/FeaturedDestinations';
import { EditorialArticles } from './components/home/EditorialArticles';
import { TravelProfiles } from './components/home/TravelProfiles';
import { AffiliateOffers } from './components/AffiliateOffers';
import { affiliateCopy } from './i18n/affiliateCopy';
import { BudgetCalculator } from './components/tools/BudgetCalculator';
import { CalculatorGuide } from './components/tools/CalculatorGuide';
import { RouteCalculator } from './components/tools/RouteCalculator';
import { CostComparator } from './components/tools/CostComparator';
import { DestinationDetail } from './components/destination/DestinationDetail';
import { ArticleDetail } from './components/article/ArticleDetail';
import { AuthorDetail } from './components/author/AuthorDetail';
import { NewsletterSection } from './components/newsletter/NewsletterSection';
import { InstitutionalView } from './components/institutional/InstitutionalView';
import { CookieConsentManager } from './components/privacy/CookieConsentManager';

import { articlesData } from './data/articles';
import { destinationsData } from './data/destinations';
import { AUTHORS_BY_SLUG } from './data/authors';
import { travellerProfilesData } from './data/partners';
import { Language, HeroPhotoConfig } from './types';
import { translations } from './i18n/translations';
import {
  findArticleByAnySlug,
  getArticleSlugForLang,
  getPathForRoute,
  parseRouteFromPathname,
  syncPageSeo,
} from './lib/seo';
import { hasAnalyticsConsent, loadInitialConsent } from './lib/consent';
import {
  disableAndCleanupAnalytics,
  enableAnalytics,
  trackPageView,
} from './lib/analytics';

const DEFAULT_HERO_CONFIG: HeroPhotoConfig = {
  imageUrl: '/images/hero_coast.jpg',
  objectPosition: 'center 40%',
  overlayOpacity: 0.45,
  layoutStyle: 'full_bleed',
};

interface AppProps {
  initialPathname?: string;
}

export default function App({ initialPathname }: AppProps = {}) {
  const initialRoute = useMemo(
    () =>
      parseRouteFromPathname(
        initialPathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
      ),
    [initialPathname]
  );

  const [currentLang, setCurrentLang] = useState<Language>(initialRoute.lang);
  const [activeView, setActiveView] = useState<string>(initialRoute.view);
  const [activeSlug, setActiveSlug] = useState<string>(initialRoute.slug);
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Single local editorial source of truth stored directly in the repository
  const destinations = destinationsData;
  const articles = articlesData;

  // Hero photo configuration & persisted cookie consent (loaded client-side after mount to guarantee SSR hydration parity)
  const [heroConfig, setHeroConfig] = useState<HeroPhotoConfig>(DEFAULT_HERO_CONFIG);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);

  useEffect(() => {
    loadInitialConsent();
    if (hasAnalyticsConsent()) {
      enableAnalytics();
    }

    try {
      const stored = window.localStorage.getItem('embarque_hero_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed.imageUrl === 'string') {
          if (parsed.imageUrl.includes('/src/assets/')) {
            parsed.imageUrl = '/images/hero_coast.jpg';
          }
          setHeroConfig({ ...DEFAULT_HERO_CONFIG, ...parsed });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Sync browser history back/forward navigation (preserving language prefix & localized route)
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname);
      setCurrentLang(parsed.lang);
      setActiveView(parsed.view);
      setActiveSlug(parsed.slug);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const selectedDestination = useMemo(() => {
    if (activeView !== 'destination' || !activeSlug) return undefined;
    return destinations.find((d) => d.slug === activeSlug);
  }, [activeView, activeSlug, destinations]);

  const selectedArticle = useMemo(() => {
    if (activeView !== 'article' || !activeSlug) return undefined;
    return findArticleByAnySlug(articles, activeSlug);
  }, [activeView, activeSlug, articles]);

  const selectedAuthor = useMemo(() => {
    if (activeView !== 'author' || !activeSlug) return undefined;
    return AUTHORS_BY_SLUG[activeSlug];
  }, [activeView, activeSlug]);

  const handleNavigate = (view: string, slug?: string, langOverride?: Language) => {
    const targetLang = langOverride || currentLang;
    const cleanSlug = slug || '';
    const articleMatch =
      view === 'article' && cleanSlug ? findArticleByAnySlug(articles, cleanSlug) : undefined;
    const resolvedSlug =
      view === 'article' && articleMatch ? getArticleSlugForLang(articleMatch, targetLang) : cleanSlug;

    setActiveView(view);
    setActiveSlug(resolvedSlug);

    const targetPath = getPathForRoute(view, resolvedSlug, targetLang, articleMatch);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(
        { view, slug: resolvedSlug, lang: targetLang },
        '',
        targetPath
      );
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLang = (newLang: Language) => {
    setCurrentLang(newLang);
    try {
      localStorage.setItem('embarque_lang', newLang);
    } catch {
      // ignore storage errors
    }

    if (activeView === 'article' && selectedArticle) {
      const nextSlug = getArticleSlugForLang(selectedArticle, newLang);
      setActiveSlug(nextSlug);
      const targetPath = getPathForRoute('article', nextSlug, newLang, selectedArticle);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'article', slug: nextSlug, lang: newLang },
          '',
          targetPath
        );
      }
      return;
    }

    const targetPath = getPathForRoute(activeView, activeSlug, newLang);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(
        { view: activeView, slug: activeSlug, lang: newLang },
        '',
        targetPath
      );
    }
  };

  // Sync document title, meta tags, noindex pre-launch policy, canonical, Schema.org JSON-LD, and consent-gated GA4 page_view
  useEffect(() => {
    syncPageSeo({
      activeView,
      activeSlug,
      currentLang,
      article: selectedArticle,
      author: selectedAuthor,
      destination: selectedDestination,
      articles,
      destinations,
    });
    trackPageView({ language: currentLang });
  }, [currentLang, activeView, activeSlug, selectedArticle, selectedAuthor, selectedDestination, articles, destinations]);

  const handleConsentUpdated = (granted: boolean) => {
    if (granted) {
      enableAnalytics();
      trackPageView({ language: currentLang });
    } else {
      disableAndCleanupAnalytics();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1C2230] selection:bg-[#B8923B]/20 selection:text-[#16283F]">
      {/* 3-Zone Editorial Header (Clean public interface without admin buttons) */}
      <Header
        currentLang={currentLang}
        onSelectLang={handleSelectLang}
        activeView={activeView}
        onNavigate={handleNavigate}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {/* HOMEPAGE VIEW */}
        {activeView === 'home' && (
          <>
            {/* 1. Hero Slideshow with 3 Alternating Themes */}
            <Hero
              currentLang={currentLang}
              heroConfig={heroConfig}
              onNavigate={handleNavigate}
              onSearch={(query) => {
                setSearchFilter(query);
                handleNavigate('destinations');
              }}
            />

            {/* 2. Curated Destinations (SC & RJ Focus) */}
            <FeaturedDestinations
              destinations={destinations}
              currentLang={currentLang}
              onSelectDestination={(slug) => handleNavigate('destination', slug)}
              searchFilter={searchFilter}
            />

            {/* 3. Editorial Articles & Guides */}
            <EditorialArticles
              articles={articles}
              currentLang={currentLang}
              onSelectArticle={(slug) => handleNavigate('article', slug)}
              onViewAll={() => handleNavigate('articles')}
            />

            {/* 4. Traveller Profiles */}
            <TravelProfiles
              profiles={travellerProfilesData}
              currentLang={currentLang}
              onSelectDestination={(slug) => handleNavigate('destination', slug)}
            />

            {/* 5. Tools Teaser Banner (Budget, Route & Comparator) */}
            <section className="py-16 sm:py-20 bg-white border-y border-[#1C2230]/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-xs uppercase tracking-widest text-[#B8923B] font-semibold block mb-2">
                    {translations[currentLang].homeUi.smartPlanningKicker}
                  </span>
                  <h2 className="font-editorial text-3xl sm:text-4xl text-[#16283F]">
                    {translations[currentLang].sections.toolsTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-[#1C2230]/70 mt-2">
                    {translations[currentLang].sections.toolsSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                  {/* Budget Calculator Teaser */}
                  <div className="p-7 rounded-xl bg-[#FAF8F3] border border-[#1C2230]/15 hover:border-[#B8923B]/60 transition-all shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#B8923B] font-semibold block mb-2">
                        {translations[currentLang].homeUi.expenseSimulatorKicker}
                      </span>
                      <h3 className="font-editorial text-xl sm:text-2xl text-[#16283F] mb-3">
                        {translations[currentLang].sections.budgetToolTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1C2230]/75 leading-relaxed mb-6">
                        {translations[currentLang].sections.budgetToolDesc}
                      </p>
                    </div>
                    <a
                      href={getPathForRoute('calculator', undefined, currentLang)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        handleNavigate('calculator');
                      }}
                      className="w-full py-3 bg-[#16283F] text-white font-semibold text-xs rounded-lg hover:bg-[#16283F]/90 transition-colors shadow-xs cursor-pointer block text-center"
                    >
                      {translations[currentLang].sections.openCalculator} →
                    </a>
                  </div>

                  {/* Route & Fuel Calculator Teaser */}
                  <div className="p-7 rounded-xl bg-[#FAF8F3] border border-[#1C2230]/15 hover:border-[#B8923B]/60 transition-all shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#B8923B] font-semibold block mb-2">
                        {translations[currentLang].homeUi.mobilityKicker}
                      </span>
                      <h3 className="font-editorial text-xl sm:text-2xl text-[#16283F] mb-3">
                        {translations[currentLang].routeCalculator.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1C2230]/75 leading-relaxed mb-6">
                        {translations[currentLang].routeCalculator.subtitle}
                      </p>
                    </div>
                    <a
                      href={getPathForRoute('route-calculator', undefined, currentLang)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        handleNavigate('route-calculator');
                      }}
                      className="w-full py-3 bg-[#16283F] text-white font-semibold text-xs rounded-lg hover:bg-[#16283F]/90 transition-colors shadow-xs cursor-pointer block text-center"
                    >
                      {translations[currentLang].homeUi.routeToolBtn} →
                    </a>
                  </div>

                  {/* Destination Comparator Teaser */}
                  <div className="p-7 rounded-xl bg-[#FAF8F3] border border-[#1C2230]/15 hover:border-[#B8923B]/60 transition-all shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#B8923B] font-semibold block mb-2">
                        {translations[currentLang].homeUi.sideBySideKicker}
                      </span>
                      <h3 className="font-editorial text-xl sm:text-2xl text-[#16283F] mb-3">
                        {translations[currentLang].sections.comparatorToolTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1C2230]/75 leading-relaxed mb-6">
                        {translations[currentLang].sections.comparatorToolDesc}
                      </p>
                    </div>
                    <a
                      href={getPathForRoute('comparator', undefined, currentLang)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        handleNavigate('comparator');
                      }}
                      className="w-full py-3 bg-white border border-[#1C2230]/20 text-[#16283F] font-semibold text-xs rounded-lg hover:border-[#B8923B] transition-colors shadow-xs cursor-pointer block text-center"
                    >
                      {translations[currentLang].sections.openComparator} →
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <AffiliateOffers placement="home" language={currentLang} />

            {/* 7. Newsletter (Brevo integration) */}
            <NewsletterSection currentLang={currentLang} />
          </>
        )}

        {/* DESTINATIONS ARCHIVE VIEW */}
        {activeView === 'destinations' && (
          <div className="py-8">
            <FeaturedDestinations
              destinations={destinations}
              currentLang={currentLang}
              onSelectDestination={(slug) => handleNavigate('destination', slug)}
              searchFilter={searchFilter}
              asPageHeading
            />
          </div>
        )}

        {/* SINGLE DESTINATION GUIDE VIEW */}
        {activeView === 'destination' && selectedDestination && (() => {
          const directDestArticles = articles.filter(
            (a) =>
              a.destinationSlug === selectedDestination.slug &&
              a.editorialStatus !== 'legacy_review' &&
              a.editorialStatus !== 'draft'
          );
          const regionalDestSlugs = new Set(
            destinations
              .filter((d) => d.priorityRegion === selectedDestination.priorityRegion)
              .map((d) => d.slug)
          );
          const destinationArticles =
            directDestArticles.length > 0
              ? directDestArticles
              : articles
                  .filter(
                    (a) =>
                      Boolean(a.destinationSlug) &&
                      regionalDestSlugs.has(a.destinationSlug!) &&
                      a.editorialStatus !== 'legacy_review' &&
                      a.editorialStatus !== 'draft'
                  )
                  .slice(0, 3);
          return (
            <DestinationDetail
              destination={selectedDestination}
              allDestinations={destinations}
              currentLang={currentLang}
              relatedArticles={destinationArticles}
              onBack={() => handleNavigate('destinations')}
              onSelectArticle={(slug) => handleNavigate('article', slug)}
              onOpenCalculator={(slug) => handleNavigate('calculator', slug)}
              onSelectDestination={(slug) => handleNavigate('destination', slug)}
              onNavigate={handleNavigate}
            />
          );
        })()}

        {/* ARTICLES ARCHIVE VIEW */}
        {activeView === 'articles' && (
          <div className="py-8">
            <EditorialArticles
              articles={articles}
              currentLang={currentLang}
              onSelectArticle={(slug) => handleNavigate('article', slug)}
              showAll
            />
          </div>
        )}

        {/* SINGLE ARTICLE READER VIEW */}
        {activeView === 'article' && selectedArticle && (
          <ArticleDetail
            article={selectedArticle}
            currentLang={currentLang}
            destination={destinations.find(
              (d) => d.slug === selectedArticle.destinationSlug
            )}
            relatedArticles={articles.filter(
              (a) =>
                a.id !== selectedArticle.id &&
                a.editorialStatus !== 'legacy_review' &&
                a.editorialStatus !== 'draft'
            )}
            onBack={() => handleNavigate('articles')}
            onSelectArticle={(slug) => handleNavigate('article', slug)}
            onSelectDestination={(slug) => handleNavigate('destination', slug)}
            onSelectAuthor={(authorSlug) => handleNavigate('author', authorSlug)}
            onNavigate={handleNavigate}
            onSwitchToAvailableLang={(lang, fallbackSlug) => {
              setCurrentLang(lang);
              handleNavigate('article', fallbackSlug, lang);
            }}
          />
        )}

        {/* AUTHOR PROFILE VIEW */}
        {activeView === 'author' && selectedAuthor && (
          <AuthorDetail
            author={selectedAuthor}
            articles={articles}
            currentLang={currentLang}
            onBack={() => handleNavigate('home')}
            onSelectArticle={(slug) => handleNavigate('article', slug)}
            onNavigate={handleNavigate}
          />
        )}

        {/* NOT FOUND FALLBACK FOR UNKNOWN ROUTES OR SLUGS */}
        {(activeView === 'not-found' ||
          (activeView === 'article' && !selectedArticle) ||
          (activeView === 'author' && !selectedAuthor) ||
          (activeView === 'destination' && !selectedDestination)) && (
          <section className="py-24 max-w-2xl mx-auto px-4 text-center space-y-5">
            <span className="text-xs uppercase tracking-widest text-[#B8923B] font-semibold block">
              {translations[currentLang].homeUi.notFoundKicker}
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#16283F]">
              {translations[currentLang].homeUi.notFoundTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#1C2230]/75 leading-relaxed">
              {translations[currentLang].homeUi.notFoundDesc}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={getPathForRoute('articles', undefined, currentLang)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('articles');
                }}
                className="px-5 py-2.5 bg-[#16283F] text-white text-xs font-semibold rounded-md hover:bg-[#16283F]/90 transition-colors cursor-pointer"
              >
                {translations[currentLang].homeUi.notFoundBlogBtn}
              </a>
              <a
                href={getPathForRoute('home', undefined, currentLang)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('home');
                }}
                className="px-5 py-2.5 bg-white border border-[#1C2230]/20 text-[#16283F] text-xs font-semibold rounded-md hover:border-[#B8923B] transition-colors cursor-pointer"
              >
                {translations[currentLang].homeUi.notFoundHomeBtn}
              </a>
            </div>
          </section>
        )}

        {/* BUDGET CALCULATOR TOOL VIEW */}
        {activeView === 'calculator' && (
          <>
            <BudgetCalculator
              destinations={destinations}
              currentLang={currentLang}
              preselectedSlug={activeSlug}
              onNavigateToRoute={() => handleNavigate('route-calculator')}
            />
            <CalculatorGuide kind="budget" language={currentLang} />
            <AffiliateOffers placement="calculator" language={currentLang} />
          </>
        )}

        {/* ROUTE & FUEL CALCULATOR TOOL VIEW */}
        {activeView === 'route-calculator' && (
          <>
            <RouteCalculator
              currentLang={currentLang}
              onNavigateToBudget={() => handleNavigate('calculator')}
            />
            <CalculatorGuide kind="route" language={currentLang} />
            <AffiliateOffers placement="route-calculator" language={currentLang} />
          </>
        )}

        {/* COST COMPARATOR TOOL VIEW */}
        {activeView === 'comparator' && (
          <CostComparator
            destinations={destinations}
            currentLang={currentLang}
            onSelectDestination={(slug) => handleNavigate('destination', slug)}
          />
        )}

        {/* TRAVELLER PROFILES VIEW */}
        {activeView === 'profiles' && (
          <div className="py-8">
            <TravelProfiles
              profiles={travellerProfilesData}
              currentLang={currentLang}
              onSelectDestination={(slug) => handleNavigate('destination', slug)}
              asPageHeading
            />
          </div>
        )}

        {activeView === 'article' && selectedArticle && selectedArticle.editorialStatus !== 'legacy_review' && (
          <AffiliateOffers placement="article" language={currentLang} pageId={selectedArticle.id} />
        )}
        {activeView === 'destination' && selectedDestination && (
          <AffiliateOffers placement="destination" language={currentLang} pageId={selectedDestination.slug} />
        )}
        {activeView === 'comparator' && <AffiliateOffers placement="comparator" language={currentLang} />}

        {/* PARTNERS VIEW */}
        {activeView === 'partners' && (
          <div className="py-8">
            <section className="mx-auto max-w-4xl space-y-4 px-4 text-[#16283F]">
              <h1 className="font-editorial text-4xl">{affiliateCopy[currentLang].partners}</h1>
              <p>{affiliateCopy[currentLang].partnersIntro}</p>
              <a className="underline underline-offset-4" href={getPathForRoute('affiliates', undefined, currentLang)}>
                {affiliateCopy[currentLang].policy}
              </a>
            </section>
            <AffiliateOffers placement="partners" language={currentLang} />
          </div>
        )}

        {/* INSTITUTIONAL PAGES */}
        {(activeView === 'about' ||
          activeView === 'contact' ||
          activeView === 'privacy' ||
          activeView === 'terms' ||
          activeView === 'affiliates') && (
          <InstitutionalView
            type={activeView as any}
            currentLang={currentLang}
            onNavigate={handleNavigate}
            onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <Footer
        currentLang={currentLang}
        onNavigate={handleNavigate}
        onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
      />

      {/* Cookie Consent & Privacy Preferences (client-side only after mount) */}
      <CookieConsentManager
        currentLang={currentLang}
        preferencesOpen={cookiePrefsOpen}
        onOpenPreferences={() => setCookiePrefsOpen(true)}
        onClosePreferences={() => setCookiePrefsOpen(false)}
        onOpenPrivacyPolicy={() => {
          setCookiePrefsOpen(false);
          handleNavigate('privacy');
        }}
        onConsentUpdated={handleConsentUpdated}
      />
    </div>
  );
}
