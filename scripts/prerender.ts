/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { SITE_CONFIG } from '../src/config/site';
import { articlesData } from '../src/data/articles';
import { AUTHORS_BY_SLUG } from '../src/data/authors';
import { destinationsData } from '../src/data/destinations';
import {
  computeSeoHeadData,
  findArticleByAnySlug,
  getArticleSlugForLang,
  getPathForRoute,
  parseRouteFromPathname,
} from '../src/lib/seo';
import { buildSitemapXml } from '../src/lib/sitemapTemplate';
import { Language } from '../src/types';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  throw new Error(`dist/index.html não encontrado em ${templatePath}. Execute "vite build" antes.`);
}

const templateHtml = fs.readFileSync(templatePath, 'utf-8');

// Preserva exatamente os assets com hash gerados pelo Vite (CSS e JS)
const assetTags: string[] = [];
const scriptMatches = templateHtml.match(/<script\s+type="module"[^>]*src="\/assets\/[^"]+"[^>]*><\/script>/g) || [];
const cssMatches = templateHtml.match(/<link\s+rel="stylesheet"[^>]*href="\/assets\/[^"]+"[^>]*>/g) || [];
assetTags.push(...scriptMatches, ...cssMatches);

if (assetTags.length === 0) {
  throw new Error('Não foi possível localizar os bundles JS/CSS do Vite em dist/index.html.');
}

function escapeAttr(value: string = ''): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(value: string = ''): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHtmlDocument(routePath: string, isNotFound = false): string {
  const parsed = isNotFound
    ? { lang: 'pt' as Language, view: 'not-found', slug: '404' }
    : parseRouteFromPathname(routePath);

  const selectedDestination =
    parsed.view === 'destination' && parsed.slug
      ? destinationsData.find((d) => d.slug === parsed.slug)
      : undefined;
  const selectedArticle =
    parsed.view === 'article' && parsed.slug
      ? findArticleByAnySlug(articlesData, parsed.slug)
      : undefined;
  const selectedAuthor =
    parsed.view === 'author' && parsed.slug ? AUTHORS_BY_SLUG[parsed.slug] : undefined;

  const seo = computeSeoHeadData({
    activeView: parsed.view,
    activeSlug: parsed.slug,
    currentLang: parsed.lang,
    article: selectedArticle,
    author: selectedAuthor,
    destination: selectedDestination,
    articles: articlesData,
    destinations: destinationsData,
  });

  const AppComponent = App as React.ComponentType<{ initialPathname?: string }>;
  const appHtml = renderToString(
    React.createElement(AppComponent, { initialPathname: isNotFound ? '/404-not-found' : routePath })
  );

  const alternateTags = seo.alternates
    .map(
      (alt) =>
        `    <link rel="alternate" hreflang="${escapeAttr(alt.hreflang)}" href="${escapeAttr(alt.href)}" />`
    )
    .join('\n');

  const alternateLocaleTags = seo.ogLocaleAlternates
    .map(
      (loc) =>
        `    <meta property="og:locale:alternate" content="${escapeAttr(loc)}" />`
    )
    .join('\n');

  const ogImageTags = seo.ogImage
    ? [
        `    <meta property="og:image" content="${escapeAttr(seo.ogImage)}" />`,
        ...(seo.ogImageSecureUrl
          ? [`    <meta property="og:image:secure_url" content="${escapeAttr(seo.ogImageSecureUrl)}" />`]
          : []),
        `    <meta property="og:image:type" content="${escapeAttr(seo.ogImageType)}" />`,
        `    <meta property="og:image:width" content="${escapeAttr(seo.ogImageWidth)}" />`,
        `    <meta property="og:image:height" content="${escapeAttr(seo.ogImageHeight)}" />`,
        `    <meta property="og:image:alt" content="${escapeAttr(seo.ogImageAlt)}" />`,
      ].join('\n')
    : '';

  const twitterImageTags = seo.ogImage
    ? [
        `    <meta name="twitter:image" content="${escapeAttr(seo.ogImage)}" />`,
        `    <meta name="twitter:image:alt" content="${escapeAttr(seo.ogImageAlt)}" />`,
      ].join('\n')
    : '';

  const jsonLdTag = seo.structuredData
    ? `    <script id="embarque-structured-data" type="application/ld+json">${JSON.stringify(
        seo.structuredData
      ).replace(/</g, '\\u003c')}</script>`
    : '';

  return `<!doctype html>
<html lang="${escapeAttr(seo.htmlLang)}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#16283F" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="robots" content="${escapeAttr(seo.robots)}" />
    <title>${escapeText(seo.title)}</title>
    <meta name="description" content="${escapeAttr(seo.description)}" />
    <meta property="og:title" content="${escapeAttr(seo.title)}" />
    <meta property="og:description" content="${escapeAttr(seo.description)}" />
    <meta property="og:type" content="${escapeAttr(seo.ogType)}" />
    <meta property="og:locale" content="${escapeAttr(seo.ogLocale)}" />
${alternateLocaleTags ? `${alternateLocaleTags}\n` : ''}    <meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.brandName)}" />
${ogImageTags ? `${ogImageTags}\n` : ''}${
    seo.canonicalUrl ? `    <link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />\n` : ''
  }${
    seo.canonicalUrl ? `    <meta property="og:url" content="${escapeAttr(seo.canonicalUrl)}" />\n` : ''
  }    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(seo.title)}" />
    <meta name="twitter:description" content="${escapeAttr(seo.description)}" />
${twitterImageTags ? `${twitterImageTags}\n` : ''}${
    alternateTags ? `${alternateTags}\n` : ''
  }    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Work+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap"
      rel="stylesheet"
    />
${jsonLdTag ? `${jsonLdTag}\n` : ''}${assetTags.map((t) => `    ${t}`).join('\n')}
  </head>
  <body class="bg-[#FAF8F3] text-[#1C2230] font-sans antialiased selection:bg-[#B8923B]/20 selection:text-[#16283F]">
    <div id="root">${appHtml}</div>
  </body>
</html>
`;
}

const allLangs: Language[] = ['pt', 'es', 'en'];
const routesToPrerender = new Set<string>();

const staticViews = [
  'home',
  'articles',
  'destinations',
  'calculator',
  'route-calculator',
  'comparator',
  'profiles',
  'partners',
  'about',
  'contact',
  'privacy',
  'terms',
  'affiliates',
];

for (const view of staticViews) {
  for (const lang of allLangs) {
    routesToPrerender.add(getPathForRoute(view, undefined, lang));
  }
}

for (const dest of destinationsData) {
  for (const lang of allLangs) {
    routesToPrerender.add(getPathForRoute('destination', dest.slug, lang));
  }
}

for (const authorSlug of Object.keys(AUTHORS_BY_SLUG)) {
  for (const lang of allLangs) {
    routesToPrerender.add(getPathForRoute('author', authorSlug, lang));
  }
}

for (const article of articlesData) {
  if (article.editorialStatus === 'draft') continue;
  const langs = article.availableLanguages?.length ? article.availableLanguages : allLangs;
  for (const lang of langs) {
    const slug = getArticleSlugForLang(article, lang);
    routesToPrerender.add(getPathForRoute('article', slug, lang, article));
  }
}

let renderedCount = 0;
for (const routePath of routesToPrerender) {
  const html = buildHtmlDocument(routePath, false);
  const outPath =
    routePath === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, `${routePath.replace(/^\/+/, '')}.html`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf-8');
  renderedCount++;
}

// Gera 404.html real (desativa SPA fallback automático na Cloudflare Pages e retorna HTTP 404 real)
fs.writeFileSync(path.join(distDir, '404.html'), buildHtmlDocument('/404', true), 'utf-8');

// Gera sitemap.xml somente quando o domínio definitivo e a indexação estiverem ativados
const sitemapOut = path.join(distDir, 'sitemap.xml');
const sitemapXml = buildSitemapXml();
if (sitemapXml) {
  fs.writeFileSync(sitemapOut, sitemapXml, 'utf-8');
} else if (fs.existsSync(sitemapOut)) {
  fs.unlinkSync(sitemapOut);
}

// Gera dist/robots.txt coerente com as variáveis de ambiente do build
const robotsContent =
  SITE_CONFIG.isIndexingEnabled && SITE_CONFIG.isDomainConnected && SITE_CONFIG.publicBaseUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_CONFIG.publicBaseUrl}/sitemap.xml\n`
    : `User-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsContent, 'utf-8');

// Gera dist/_headers compatível com Cloudflare Workers Static Assets
const headersLines = [
  '# Página 404 nunca deve ser indexada',
  '/404.html',
  '  X-Robots-Tag: noindex, nofollow',
  '',
  '# Cache imutável para bundles com hash do Vite',
  '/assets/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '# Cache público para imagens Open Graph (WhatsApp, Facebook, LinkedIn, Telegram, X)',
  '/og-image.jpg',
  '  Cache-Control: public, max-age=86400',
  '/og/*',
  '  Cache-Control: public, max-age=86400',
  '',
  '# Cache público para favicons, manifesto e identidade visual institucional',
  '/favicon.ico',
  '  Cache-Control: public, max-age=604800',
  '/favicon.svg',
  '  Cache-Control: public, max-age=604800',
  '/favicon-*.png',
  '  Cache-Control: public, max-age=604800',
  '/apple-touch-icon.png',
  '  Cache-Control: public, max-age=604800',
  '/android-chrome-*.png',
  '  Cache-Control: public, max-age=604800',
  '/site.webmanifest',
  '  Cache-Control: public, max-age=86400',
  '/brand/*',
  '  Cache-Control: public, max-age=604800',
];

if (!SITE_CONFIG.isIndexingEnabled) {
  headersLines.push(
    '',
    '# Pré-lançamento: bloqueia indexação em todo o ambiente quando VITE_ENABLE_INDEXING != true',
    '/*',
    '  X-Robots-Tag: noindex, nofollow'
  );
}

fs.writeFileSync(path.join(distDir, '_headers'), `${headersLines.join('\n')}\n`, 'utf-8');

console.log(
  `[prerender] Geradas ${renderedCount} rotas estáticas + 404.html | indexing=${SITE_CONFIG.isIndexingEnabled} | sitemap=${Boolean(
    sitemapXml
  )}`
);
