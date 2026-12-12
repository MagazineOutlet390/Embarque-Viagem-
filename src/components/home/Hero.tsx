/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Compass,
  Calculator,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { HeroPhotoConfig, Language } from '../../types';
import { translations } from '../../i18n/translations';
import { getPathForRoute } from '../../lib/seo';

interface HeroProps {
  currentLang: Language;
  heroConfig?: HeroPhotoConfig;
  onNavigate: (view: string, slug?: string) => void;
  onSearch: (query: string) => void;
}

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  locationKicker: string;
  locationTitle: string;
  locationSubtitle: string;
}

export const HERO_SLIDE_INTERVAL_MS = 3000;
export const HERO_CROSSFADE_MS = 900;

export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onNavigate,
  onSearch,
}) => {
  const [searchVal, setSearchVal] = useState('');
  const [slideState, setSlideState] = useState<{
    current: number;
    previous: number | null;
    cycles: [number, number, number];
  }>({
    current: 0,
    previous: null,
    cycles: [1, 0, 0],
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const t = translations[currentLang];

  // 3 Official Editorial Hero Slides (preserved imagery, localized captions)
  const slides: HeroSlide[] = [
    {
      id: 'sc-coast',
      image: '/images/hero_coast.jpg',
      alt:
        currentLang === 'es'
          ? 'Litoral de Santa Catarina — Costa Esmeralda y Florianópolis'
          : currentLang === 'en'
            ? 'Santa Catarina Coast — Costa Esmeralda and Florianópolis'
            : 'Litoral Catarinense — Costa Esmeralda e Florianópolis',
      locationKicker: 'Santa Catarina · Brasil',
      locationTitle: 'Praia da Sepultura, Bombinhas',
      locationSubtitle:
        currentLang === 'es'
          ? 'Costa Esmeralda · Reserva Biológica Marina de Arvoredo'
          : currentLang === 'en'
            ? 'Costa Esmeralda · Arvoredo Marine Biological Reserve'
            : 'Costa Esmeralda · Reserva Biológica Marinha do Arvoredo',
    },
    {
      id: 'serra-gaucha',
      image: '/images/gramado_canela.jpg',
      alt:
        currentLang === 'es'
          ? 'Serra Gaúcha — Gramado y Canela'
          : currentLang === 'en'
            ? 'Serra Gaúcha Highlands — Gramado and Canela'
            : 'Serra Gaúcha — Gramado e Canela',
      locationKicker: 'Rio Grande do Sul · Brasil',
      locationTitle: 'Gramado & Canela · Serra Gaúcha',
      locationSubtitle:
        currentLang === 'es'
          ? 'Ruta de las Hortensias · Encanto serrano, valles y araucarias'
          : currentLang === 'en'
            ? 'Hydrangea Route · Mountain valleys and araucaria forests'
            : 'Rota das Hortênsias · Charme Europeu, Vales e Araucárias',
    },
    {
      id: 'cruzeiro',
      image: '/images/cruzeiro.jpg',
      alt:
        currentLang === 'es'
          ? 'Cruceros y viajes marítimos por la costa sudamericana'
          : currentLang === 'en'
            ? 'Ocean cruises along the Brazilian and South American coast'
            : 'Viagens Marítimas — Cruzeiros na Costa Brasileira e América do Sul',
      locationKicker:
        currentLang === 'es'
          ? 'Costa Brasileña & Mar Abierto'
          : currentLang === 'en'
            ? 'Brazilian Coast & Open Ocean'
            : 'Costa Brasileira & Mar Aberto',
      locationTitle:
        currentLang === 'es'
          ? 'Cruceros & Travesías Marítimas'
          : currentLang === 'en'
            ? 'Cruises & Ocean Voyages'
            : 'Cruzeiros & Grandes Navegações',
      locationSubtitle:
        currentLang === 'es'
          ? 'Itinerarios en barco · De Santos y Río hacia el Atlántico Sur'
          : currentLang === 'en'
            ? 'Ocean itineraries · Sailing from Santos and Rio across the Atlantic'
            : 'Roteiros de Navio · De Santos e Rio até as Águas Azuis do Atlântico',
    },
  ];

  const totalSlides = slides.length;
  const currentSlideIndex = slideState.current;
  const previousSlideIndex = slideState.previous;

  const transitionToSlide = useCallback(
    (getNextIndex: (prev: number) => number) => {
      setSlideState((prev) => {
        const nextIdx = ((getNextIndex(prev.current) % totalSlides) + totalSlides) % totalSlides;
        if (nextIdx === prev.current) return prev;
        const nextCycles: [number, number, number] = [...prev.cycles] as [number, number, number];
        nextCycles[nextIdx] += 1;
        return {
          current: nextIdx,
          previous: prev.current,
          cycles: nextCycles,
        };
      });
    },
    [totalSlides]
  );

  // Post-hydration initialization: prefers-reduced-motion, tab visibility, and controlled image preload
  useEffect(() => {
    setIsHydrated(true);

    if (typeof window === 'undefined') return;

    // 1. Respect prefers-reduced-motion
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    if (mediaQuery) {
      setPrefersReducedMotion(mediaQuery.matches);
      const handleMotionChange = (ev: MediaQueryListEvent) => {
        setPrefersReducedMotion(ev.matches);
      };
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleMotionChange);
      }
      // 2. Pause when browser tab is inactive
      const handleVisibilityChange = () => {
        setIsTabHidden(document.visibilityState === 'hidden');
      };
      handleVisibilityChange();
      document.addEventListener('visibilitychange', handleVisibilityChange);

      // 3. Controlled background preloading of slides 2 & 3 after initial LCP paint
      const preloadTimer = window.setTimeout(() => {
        ['/images/gramado_canela.jpg', '/images/cruzeiro.jpg'].forEach((src) => {
          const img = new window.Image();
          img.decoding = 'async';
          img.src = src;
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {
              // Ignore decode rejections on slow connections
            });
          }
        });
      }, 180);

      return () => {
        if (typeof mediaQuery.removeEventListener === 'function') {
          mediaQuery.removeEventListener('change', handleMotionChange);
        }
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.clearTimeout(preloadTimer);
      };
    }

    return undefined;
  }, []);

  const isAutoplayPaused = isUserPaused || isTabHidden || prefersReducedMotion;

  // Deterministic 3,000ms auto-rotation timer (Strict Mode safe with guaranteed cleanup)
  useEffect(() => {
    if (!isHydrated || isAutoplayPaused) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      transitionToSlide((prev) => prev + 1);
    }, HERO_SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isHydrated, isAutoplayPaused, transitionToSlide]);

  const goToSlide = (idx: number) => {
    transitionToSlide(() => idx);
  };

  const nextSlide = () => {
    transitionToSlide((prev) => prev + 1);
  };

  const prevSlide = () => {
    transitionToSlide((prev) => prev - 1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      onSearch(searchVal.trim());
      onNavigate('destinations');
    }
  };

  const gramadoSlugByLang: Record<Language, string> = {
    pt: 'o-que-fazer-em-gramado',
    es: 'que-hacer-en-gramado',
    en: 'things-to-do-in-gramado',
  };

  const popularLinks: { label: string; view: 'destination' | 'article'; slug: string }[] = [
    { label: 'Bombinhas', view: 'destination', slug: 'bombinhas' },
    { label: 'Florianópolis', view: 'destination', slug: 'florianopolis' },
    { label: 'Porto Belo', view: 'destination', slug: 'porto-belo' },
    { label: 'Gramado', view: 'article', slug: gramadoSlugByLang[currentLang] },
    { label: 'Búzios', view: 'destination', slug: 'buzios' },
    { label: 'Angra dos Reis', view: 'destination', slug: 'angra-dos-reis' },
  ];

  const handleAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: string,
    slug?: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(view, slug);
  };

  const controlLabels =
    currentLang === 'es'
      ? {
          region: 'Presentación editorial de destinos de Embarque',
          prev: 'Fotografía anterior',
          next: 'Siguiente fotografía',
          pause: 'Pausar animación automática del fondo',
          play: 'Reanudar animación automática del fondo',
          slideOf: (i: number, title: string) => `Ver imagen ${i} de 3: ${title}`,
        }
      : currentLang === 'en'
        ? {
            region: 'Editorial destination showcase by Embarque',
            prev: 'Previous photograph',
            next: 'Next photograph',
            pause: 'Pause background slideshow animation',
            play: 'Resume background slideshow animation',
            slideOf: (i: number, title: string) => `View slide ${i} of 3: ${title}`,
          }
        : {
            region: 'Apresentação editorial de destinos do Embarque',
            prev: 'Fotografia anterior',
            next: 'Próxima fotografia',
            pause: 'Pausar animação automática do fundo',
            play: 'Retomar animação automática do fundo',
            slideOf: (i: number, title: string) => `Ver imagem ${i} de 3: ${title}`,
          };

  return (
    <section
      className="relative min-h-[640px] lg:min-h-[740px] flex items-center justify-center overflow-hidden border-b border-[#1C2230]/10 bg-[#16283F]"
      aria-label={controlLabels.region}
    >
      {/* Background Photography Slideshow Layer (900ms GPU crossfade + continuous Ken Burns) */}
      <div className="absolute inset-0 z-0 bg-[#16283F]" aria-hidden="true">
        {slides.map((slide, index) => {
          const isActive = index === currentSlideIndex;
          const isPrevious = index === previousSlideIndex && previousSlideIndex !== currentSlideIndex;
          const isVisibleLayer = isActive || isPrevious;
          const zLayerClass = isActive ? 'z-[2] opacity-100' : isPrevious ? 'z-[1] opacity-100' : 'z-0 opacity-0 pointer-events-none';
          const cycleKey = slideState.cycles[index];

          return (
            <div
              key={slide.id}
              data-hero-slide={slide.id}
              data-active={isActive ? 'true' : 'false'}
              className={`hero-slide-layer absolute inset-0 overflow-hidden ${zLayerClass}`}
            >
              <div
                key={`${slide.id}-kb-${cycleKey}`}
                className={`w-full h-full ${
                  isHydrated && isVisibleLayer && !prefersReducedMotion
                    ? 'hero-ken-burns-active'
                    : ''
                } ${isAutoplayPaused ? 'hero-ken-burns-paused' : ''}`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  decoding="async"
                  className="w-full h-full object-cover object-center select-none"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (!el.src.endsWith('/images/hero_coast.jpg')) {
                      el.src = '/images/hero_coast.jpg';
                    }
                  }}
                />
              </div>
            </div>
          );
        })}

        {/* Measured dark gradient scrim for WCAG AA readability across all 3 slide themes */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#16283F]/92 via-[#16283F]/70 to-[#16283F]/45 pointer-events-none" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#16283F]/95 via-transparent to-black/30 pointer-events-none" />
      </div>

      {/* Hero Content Container — completely static across background transitions */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:py-24 lg:py-28 w-full">
        <div className="max-w-2xl text-white">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#B8923B] font-semibold mb-4">
            <span>{t.hero.kicker}</span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.08] tracking-tight mb-6 text-balance drop-shadow-sm">
            {t.hero.title}
          </h1>

          <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-8 max-w-xl font-normal drop-shadow-xs">
            {t.hero.subtitle}
          </p>

          {/* Search bar inside hero */}
          <form onSubmit={handleSearchSubmit} className="mb-6 max-w-lg">
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-white/60 pointer-events-none" />
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full pl-12 pr-28 py-3.5 bg-white/15 backdrop-blur-md border border-white/25 rounded-lg text-sm text-white placeholder-white/65 focus:bg-white focus:text-[#1C2230] focus:placeholder-[#1C2230]/40 focus:outline-none transition-all shadow-md"
              />
              <button
                type="submit"
                className="absolute right-2 px-4 py-1.5 bg-[#B8923B] text-[#16283F] font-semibold text-xs rounded-md hover:bg-[#B8923B]/90 transition-colors cursor-pointer"
              >
                {currentLang === 'en' ? 'Search' : 'Buscar'}
              </button>
            </div>
          </form>

          {/* Popular destination text tags */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 mb-8">
            <span className="font-semibold text-[#B8923B]">{t.hero.popularSearches}</span>
            {popularLinks.map((item, i) => (
              <React.Fragment key={`${item.view}-${item.slug}`}>
                <a
                  href={getPathForRoute(item.view, item.slug, currentLang)}
                  onClick={(e) => handleAnchor(e, item.view, item.slug)}
                  className="hover:text-[#B8923B] underline underline-offset-4 cursor-pointer text-white/90"
                >
                  {item.label}
                </a>
                {i < popularLinks.length - 1 && <span className="text-white/40">·</span>}
              </React.Fragment>
            ))}
          </div>

          {/* Action CTAs: Destinations, Budget Calculator, and Route Calculator */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={getPathForRoute('destinations', undefined, currentLang)}
              onClick={(e) => handleAnchor(e, 'destinations')}
              className="px-6 py-3.5 bg-[#B8923B] text-[#16283F] text-sm font-semibold rounded-lg hover:bg-[#B8923B]/90 transition-colors shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#16283F]" />
              <span>{t.hero.exploreCTA}</span>
            </a>

            <a
              href={getPathForRoute('calculator', undefined, currentLang)}
              onClick={(e) => handleAnchor(e, 'calculator')}
              className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg backdrop-blur-xs border border-white/25 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#B8923B]" />
              <span>{t.hero.budgetCTA}</span>
            </a>

            <a
              href={getPathForRoute('route-calculator', undefined, currentLang)}
              onClick={(e) => handleAnchor(e, 'route-calculator')}
              className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg backdrop-blur-xs border border-white/25 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Navigation className="w-4 h-4 text-[#B8923B]" />
              <span>{t.hero.routeCTA || 'Calcular Rota & Combustível'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Discrete Slide Caption & Metadata (Bottom Left) */}
      <div className="absolute bottom-6 left-6 sm:left-12 z-20 pointer-events-none max-w-sm hidden sm:block">
        <div className="text-[11px] uppercase tracking-widest text-[#B8923B] font-semibold mb-0.5">
          {slides[currentSlideIndex].locationKicker}
        </div>
        <div className="text-white font-medium text-sm drop-shadow-sm">
          {slides[currentSlideIndex].locationTitle}
        </div>
        <div className="text-white/70 text-xs drop-shadow-xs">
          {slides[currentSlideIndex].locationSubtitle}
        </div>
      </div>

      {/* Discrete Slideshow Controls (Bottom Right): Pause/Play, Prev/Next, and 3 Indicators */}
      <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-12 z-20 flex items-center gap-2.5 sm:gap-3">
        {/* Accessible Pause / Play Toggle */}
        <button
          type="button"
          onClick={() => setIsUserPaused((prev) => !prev)}
          aria-pressed={isUserPaused}
          aria-label={isUserPaused ? controlLabels.play : controlLabels.pause}
          className="p-2 bg-black/40 backdrop-blur-md text-white/85 hover:text-white hover:bg-black/55 rounded-lg border border-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923B]"
        >
          {isUserPaused ? (
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        {/* Previous / Next Arrow buttons */}
        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md rounded-lg p-1 border border-white/15">
          <button
            type="button"
            onClick={prevSlide}
            aria-label={controlLabels.prev}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923B]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={controlLabels.next}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923B]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Indicators (Dots) */}
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-lg border border-white/15">
          {slides.map((slide, idx) => {
            const isActive = idx === currentSlideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={controlLabels.slideOf(idx + 1, slide.locationTitle)}
                aria-current={isActive ? 'true' : undefined}
                className={`transition-all duration-300 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923B] ${
                  isActive
                    ? 'w-6 h-2 bg-[#B8923B]'
                    : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
