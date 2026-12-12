/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock } from 'lucide-react';
import { Article, Language } from '../../types';
import { translations } from '../../i18n/translations';
import { getArticleSlugForLang, getPathForRoute } from '../../lib/seo';

interface EditorialArticlesProps {
  articles: Article[];
  currentLang: Language;
  onSelectArticle: (slug: string) => void;
  showAll?: boolean;
  onViewAll?: () => void;
}

export const EditorialArticles: React.FC<EditorialArticlesProps> = ({
  articles,
  currentLang,
  onSelectArticle,
  showAll = false,
  onViewAll,
}) => {
  const t = translations[currentLang];

  const visibleArticles = (articles || []).filter((a) => a.editorialStatus !== 'draft');
  if (visibleArticles.length === 0) return null;

  const leadArticle = visibleArticles[0];
  const secondaryArticles = visibleArticles.slice(1, 4);
  const archiveArticles = showAll ? visibleArticles.slice(4) : [];

  const leadSlug = getArticleSlugForLang(leadArticle, currentLang);
  const leadHref = getPathForRoute('article', leadSlug, currentLang, leadArticle);

  const archiveHeading =
    currentLang === 'es'
      ? 'Todos los artículos y guías de viaje'
      : currentLang === 'en'
        ? 'All travel guides & field notes'
        : 'Todos os guias e roteiros publicados';

  return (
    <section className="py-16 sm:py-24 bg-[#F5F0E8] border-y border-[#1C2230]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-6 pb-6 border-b border-[#1C2230]/10">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#B8923B] block mb-2">
              {t.editorialUi.journalismKicker}
            </span>
            {showAll ? (
              <h1 className="font-editorial text-3xl sm:text-4xl text-[#16283F] tracking-tight">
                {t.sections.editorialArticles}
              </h1>
            ) : (
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#16283F] tracking-tight">
                {t.sections.editorialArticles}
              </h2>
            )}
            <p className="text-sm sm:text-base text-[#1C2230]/70 mt-2 max-w-2xl">
              {t.sections.editorialSubtitle}
            </p>
          </div>
          {!showAll && (
            <a
              href={getPathForRoute('articles', undefined, currentLang)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                if (onViewAll) {
                  e.preventDefault();
                  onViewAll();
                }
              }}
              className="text-xs font-semibold text-[#16283F] hover:text-[#B8923B] transition-colors inline-flex items-center gap-1.5 shrink-0 self-start md:self-auto"
            >
              <span>
                {currentLang === 'es'
                  ? 'Ver todas las guías editoriales'
                  : currentLang === 'en'
                    ? 'View all travel guides'
                    : 'Ver todos os guias e roteiros'}
              </span>
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>

        {/* Tier 1 Showcase: Lead Story (7 cols) + 3 Featured Secondary Stories (5 cols), top-aligned without stretch voids */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Tier 1: Lead Story (7 cols) */}
          {leadArticle && (
            <article className="lg:col-span-7 bg-white rounded-xl overflow-hidden border border-[#1C2230]/10 hover:border-[#B8923B]/60 transition-all duration-300 shadow-xs hover:shadow-md group">
              <a
                href={leadHref}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onSelectArticle(leadSlug);
                }}
                className="flex flex-col"
              >
                <div className="relative aspect-16/9 overflow-hidden bg-neutral-100">
                  <img
                    src={leadArticle.coverImage}
                    alt={leadArticle.coverImageAlt?.[currentLang] || leadArticle.title[currentLang]}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (!el.src.endsWith('/images/hero_coast.jpg')) {
                        el.src = '/images/hero_coast.jpg';
                      }
                    }}
                  />
                  <div className="absolute top-4 left-4 bg-[#16283F] text-white text-[11px] uppercase tracking-widest font-semibold px-2.5 py-1 rounded">
                    {t.editorialUi.leadIssueBadge}
                  </div>
                </div>

                <div className="p-6 sm:p-8 flex flex-col">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#1C2230]/60 mb-3">
                    <span className="uppercase tracking-wider font-semibold text-[#B8923B]">
                      {leadArticle.category}
                    </span>
                    <span>·</span>
                    <span>{leadArticle.publishedAt}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {leadArticle.readTimeMinutes} {t.sections.minRead}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#16283F] group-hover:text-[#B8923B] transition-colors mb-3 leading-snug">
                    {leadArticle.title[currentLang]}
                  </h3>

                  <p className="text-sm sm:text-base text-[#1C2230]/75 leading-relaxed line-clamp-3 mb-6">
                    {leadArticle.subtitle[currentLang]}
                  </p>

                  {/* Author byline */}
                  <div className="pt-4 border-t border-[#1C2230]/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={leadArticle.author.avatar}
                        alt={leadArticle.author.name}
                        loading="lazy"
                        className="w-9 h-9 rounded-full object-cover border border-gray-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#16283F] truncate">
                          {leadArticle.author.name}
                        </div>
                        <div className="text-[11px] text-[#1C2230]/60 truncate">
                          {leadArticle.author.role[currentLang]}
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-semibold text-[#16283F] group-hover:text-[#B8923B] flex items-center gap-1 shrink-0">
                      {t.sections.readArticle} →
                    </span>
                  </div>
                </div>
              </a>
            </article>
          )}

          {/* Tier 2: Featured Secondary Stories Column (5 cols, capped at 3 to keep balanced editorial ratio) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {secondaryArticles.map((art) => {
              const artSlug = getArticleSlugForLang(art, currentLang);
              const artHref = getPathForRoute('article', artSlug, currentLang, art);
              return (
                <article
                  key={art.id}
                  className="bg-white rounded-xl border border-[#1C2230]/10 hover:border-[#B8923B]/60 transition-all duration-300 shadow-xs hover:shadow-md group"
                >
                  <a
                    href={artHref}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectArticle(artSlug);
                    }}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                  >
                    <div className="relative w-full sm:w-36 aspect-16/10 sm:aspect-auto sm:h-28 shrink-0 rounded-lg overflow-hidden bg-neutral-100">
                      <img
                        src={art.coverImage}
                        alt={art.coverImageAlt?.[currentLang] || art.title[currentLang]}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          const el = e.currentTarget;
                          if (!el.src.endsWith('/images/hero_coast.jpg')) {
                            el.src = '/images/hero_coast.jpg';
                          }
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[#1C2230]/60 mb-1.5">
                        <span className="uppercase tracking-wider font-semibold text-[#B8923B]">
                          {art.category}
                        </span>
                        <span>·</span>
                        <span>{art.readTimeMinutes} min</span>
                      </div>

                      <h4 className="font-editorial text-lg text-[#16283F] group-hover:text-[#B8923B] transition-colors leading-snug line-clamp-2 mb-1.5">
                        {art.title[currentLang]}
                      </h4>

                      <p className="text-xs text-[#1C2230]/70 line-clamp-2 leading-relaxed">
                        {art.excerpt[currentLang]}
                      </p>
                    </div>
                  </a>
                </article>
              );
            })}
          </div>
        </div>

        {/* Tier 3: Balanced Multi-Column Editorial Archive Grid (visible on /blog archive page) */}
        {archiveArticles.length > 0 && (
          <div className="mt-12 sm:mt-14 pt-10 sm:pt-12 border-t border-[#1C2230]/10">
            <h3 className="font-editorial text-2xl sm:text-3xl text-[#16283F] mb-8">
              {archiveHeading}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {archiveArticles.map((art) => {
                const artSlug = getArticleSlugForLang(art, currentLang);
                const artHref = getPathForRoute('article', artSlug, currentLang, art);
                return (
                  <article
                    key={art.id}
                    className="bg-white rounded-xl overflow-hidden border border-[#1C2230]/10 hover:border-[#B8923B]/60 transition-all duration-300 shadow-xs hover:shadow-md group flex flex-col"
                  >
                    <a
                      href={artHref}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onSelectArticle(artSlug);
                      }}
                      className="flex flex-col flex-1"
                    >
                      <div className="relative aspect-16/10 overflow-hidden bg-neutral-100">
                        <img
                          src={art.coverImage}
                          alt={art.coverImageAlt?.[currentLang] || art.title[currentLang]}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            const el = e.currentTarget;
                            if (!el.src.endsWith('/images/hero_coast.jpg')) {
                              el.src = '/images/hero_coast.jpg';
                            }
                          }}
                        />
                      </div>

                      <div className="p-5 sm:p-6 flex flex-col flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#1C2230]/60 mb-2.5">
                          <span className="uppercase tracking-wider font-semibold text-[#B8923B]">
                            {art.category}
                          </span>
                          <span>·</span>
                          <span>{art.publishedAt}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {art.readTimeMinutes} min
                          </span>
                        </div>

                        <h4 className="font-editorial text-xl text-[#16283F] group-hover:text-[#B8923B] transition-colors leading-snug line-clamp-2 mb-2.5">
                          {art.title[currentLang]}
                        </h4>

                        <p className="text-xs sm:text-sm text-[#1C2230]/75 leading-relaxed line-clamp-3 mb-5">
                          {art.excerpt[currentLang]}
                        </p>

                        <div className="mt-auto pt-4 border-t border-[#1C2230]/10 flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-[#1C2230]/70 truncate">
                            {art.author.name}
                          </span>
                          <span className="font-semibold text-[#16283F] group-hover:text-[#B8923B] shrink-0">
                            {t.sections.readArticle} →
                          </span>
                        </div>
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
