/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Article, Author, Destination, Language } from '../types';
import { SITE_CONFIG, resolveActiveBaseUrl, resolveCanonicalUrl, resolveMediaUrl } from '../config/site';
import { calculatorEditorial } from './calculatorEditorial';
import { translations } from '../i18n/translations';

interface SeoContext {
  activeView: string;
  activeSlug?: string;
  currentLang: Language;
  article?: Article;
  author?: Author;
  destination?: Destination;
  articles?: Article[];
  destinations?: Destination[];
}

const DESTINATION_SEO_TITLES: Record<string, Record<Language, string>> = {
  bombinhas: {
    pt: 'Bombinhas (SC): Praias, Mergulho e Guia de Viagem | Embarque',
    es: 'Bombinhas, Brasil: Playas, Buceo y Guía de Viaje | Embarque',
    en: 'Bombinhas, Brazil: Beaches, Diving & Travel Guide | Embarque',
  },
  florianopolis: {
    pt: 'Florianópolis (SC): Praias, Roteiros e Turismo | Embarque',
    es: 'Florianópolis, Brasil: Playas y Guía de Viaje | Embarque',
    en: 'Florianópolis, Brazil: Beaches & Travel Guide | Embarque',
  },
  itapema: {
    pt: 'Itapema (SC): Praias, Meia Praia e Guia de Viagem | Embarque',
    es: 'Itapema, Brasil: Playas y Guía de Turismo | Embarque',
    en: 'Itapema, Brazil: Beaches & Coastal Travel Guide | Embarque',
  },
  'porto-belo': {
    pt: 'Porto Belo (SC): Ilha, Praias e Guia de Viagem | Embarque',
    es: 'Porto Belo, Brasil: Isla, Playas y Guía de Viaje | Embarque',
    en: 'Porto Belo, Brazil: Island, Bays & Travel Guide | Embarque',
  },
  'balneario-camboriu': {
    pt: 'Balneário Camboriú (SC): Praias e Guia de Viagem | Embarque',
    es: 'Balneário Camboriú: Playas y Guía de Viaje | Embarque',
    en: 'Balneário Camboriú: Beaches & Travel Guide | Embarque',
  },
  buzios: {
    pt: 'Armação dos Búzios (RJ): Praias e Guia de Viagem | Embarque',
    es: 'Armação dos Búzios: Playas y Guía de Viaje | Embarque',
    en: 'Armação dos Búzios: Beaches & Travel Guide | Embarque',
  },
  'angra-dos-reis': {
    pt: 'Angra dos Reis e Ilha Grande: Guia e Praias | Embarque',
    es: 'Angra dos Reis e Ilha Grande: Guía de Viaje | Embarque',
    en: 'Angra dos Reis & Ilha Grande: Travel Guide | Embarque',
  },
};

const HOME_TITLES: Record<Language, string> = {
  pt: 'Embarque | Destinos, Roteiros e Dicas de Viagem',
  es: 'Embarque | Destinos, Itinerarios y Guías de Viaje',
  en: 'Embarque | Destinations, Itineraries & Travel Guides',
};

const HOME_DESCRIPTIONS: Record<Language, string> = {
  pt: 'Descubra destinos no Brasil e no mundo, roteiros, dicas de viagem, experiências, hospedagens e ferramentas para planejar sua próxima aventura.',
  es: 'Descubre destinos en Brasil y el mundo, itinerarios, guías editoriales, playas y herramientas para planificar tu próximo viaje.',
  en: 'Discover destinations across Brazil and beyond with editorial guides, itineraries, beaches, and travel planning tools.',
};

const BREADCRUMB_LABELS: Record<Language, { home: string; blog: string; author: string; destinations: string; about: string }> = {
  pt: { home: 'Início', blog: 'Blog', author: 'Autoria Editorial', destinations: 'Destinos', about: 'Sobre' },
  es: { home: 'Inicio', blog: 'Blog', author: 'Autoría Editorial', destinations: 'Destinos', about: 'Nosotros' },
  en: { home: 'Home', blog: 'Blog', author: 'Editorial Author', destinations: 'Destinations', about: 'About' },
};

const INSTITUTIONAL_OG_IMAGE_ALT: Record<Language, string> = {
  pt: 'Embarque Viagem — Costa brasileira, destinos, roteiros e planejamento real',
  es: 'Embarque Viagem — Destinos, itinerarios y planificación de viaje por Brasil y Sudamérica',
  en: 'Embarque Viagem — Curated travel guides, itineraries, and trip planning across Brazil',
};

const EXTRA_VIEW_DESCRIPTIONS: Record<string, Record<Language, string>> = {
  profiles: {
    pt: 'Descubra os melhores destinos do Brasil conforme seu estilo de viagem: famílias, casais, exploradores ou viajantes solo.',
    es: 'Descubre los mejores destinos según tu estilo de viaje: familias, parejas, exploradores o viajeros solos.',
    en: 'Find ideal Brazilian coastal and highland destinations tailored to families, couples, explorers, or solo travelers.',
  },
  partners: {
    pt: 'Seleção editorial transparente de hospedagens, seguros de viagem, passeios e parceiros avaliados pelo Embarque.',
    es: 'Selección editorial transparente de alojamientos, seguros de viaje, excursiones y socios verificados por Embarque.',
    en: 'Transparent editorial selection of curated stays, travel insurance, tours, and verified Embarque partners.',
  },
  about: {
    pt: 'Conheça o Embarque Viagem, nosso projeto editorial independente, critérios de curadoria e equipe de pesquisa e revisão.',
    es: 'Conoce Embarque Viagem, nuestro proyecto editorial independiente, criterios de curaduría y equipo de investigación.',
    en: 'Learn about Embarque Viagem, our independent editorial travel publication, research methodology, and review team.',
  },
  contact: {
    pt: 'Entre em contato com a redação do Embarque Viagem para dúvidas, sugestões editoriais, correções ou parcerias.',
    es: 'Contacta con la redacción de Embarque Viagem para consultas, sugerencias editoriales, correcciones o alianzas.',
    en: 'Get in touch with the Embarque Viagem editorial desk for inquiries, corrections, tips, or partnership proposals.',
  },
  privacy: {
    pt: 'Política de Privacidade, proteção de dados (LGPD) e gerenciamento de cookies e preferências do Embarque Viagem.',
    es: 'Política de Privacidad, protección de datos y administración de cookies y preferencias en Embarque Viagem.',
    en: 'Privacy Policy, data protection practices, and cookie preference management at Embarque Viagem.',
  },
  terms: {
    pt: 'Termos de Uso, diretrizes editoriais e escopo informativo das ferramentas e guias publicados no Embarque Viagem.',
    es: 'Términos de Uso, lineamientos editoriales y alcance informativo de las herramientas y guías de Embarque Viagem.',
    en: 'Terms of Use, editorial standards, and informational scope of guides and calculators at Embarque Viagem.',
  },
  affiliates: {
    pt: 'Aviso de transparência comercial e independência editorial sobre links de afiliados e recomendações no Embarque Viagem.',
    es: 'Aviso de transparencia comercial e independencia editorial sobre enlaces de afiliados y recomendaciones en Embarque Viagem.',
    en: 'Commercial transparency and editorial independence disclosure regarding affiliate links at Embarque Viagem.',
  },
};

export function resolveOgImageUrl(relativePath: string): string {
  const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  return resolveMediaUrl(path);
}

export function getArticleSlugForLang(article: Article, lang: Language): string {
  return article.slugs?.[lang] || article.slug;
}

export function findArticleByAnySlug(articles: Article[], slug: string): Article | undefined {
  if (!slug) return undefined;
  return articles.find(
    (a) => a.slug === slug || (a.slugs ? Object.values(a.slugs).includes(slug) : false)
  );
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalTag(canonicalUrl: string | undefined) {
  const existing = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalUrl) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', canonicalUrl);
  } else {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', canonicalUrl);
    document.head.appendChild(link);
  }
}

function syncHreflangTags(
  view: string,
  slug: string | undefined,
  availableLanguages: Language[],
  article?: Article
) {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());

  const base = resolveActiveBaseUrl();
  if (!base || availableLanguages.length === 0) {
    return;
  }

  availableLanguages.forEach((lang) => {
    const targetSlug = article ? getArticleSlugForLang(article, lang) : slug;
    const path = getPathForRoute(view, targetSlug, lang, article);
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', SITE_CONFIG.supportedLocales[lang]);
    link.setAttribute('href', `${base}${path}`);
    document.head.appendChild(link);
  });

  if (availableLanguages.includes('pt')) {
    const ptSlug = article ? getArticleSlugForLang(article, 'pt') : slug;
    const ptPath = getPathForRoute(view, ptSlug, 'pt', article);
    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute('href', `${base}${ptPath}`);
    document.head.appendChild(xDefault);
  }
}

function setStructuredData(payload: Record<string, any> | null) {
  const existing = document.getElementById('embarque-structured-data');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'embarque-structured-data';
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function getPathForRoute(
  view: string,
  slug?: string,
  lang: Language = 'pt',
  article?: Article
): string {
  const r = SITE_CONFIG.localizedRoutes[lang] || SITE_CONFIG.localizedRoutes.pt;

  switch (view) {
    case 'home':
      return r.home;
    case 'destinations':
      return r.destinations;
    case 'destination':
      return slug ? `${r.destinationPrefix}${slug}` : r.destinations;
    case 'articles':
      return r.blog;
    case 'article': {
      const targetSlug = article ? getArticleSlugForLang(article, lang) : slug;
      return targetSlug ? `${r.blogPrefix}${targetSlug}` : r.blog;
    }
    case 'author':
      return slug ? `${r.authorPrefix}${slug}` : r.about;
    case 'calculator':
      return r.calculator;
    case 'route-calculator':
      return r.routeCalculator;
    case 'comparator':
      return r.comparator;
    case 'profiles':
      return r.profiles;
    case 'partners':
      return r.partners;
    case 'about':
      return r.about;
    case 'contact':
      return r.contact;
    case 'privacy':
      return r.privacy;
    case 'terms':
      return r.terms;
    case 'affiliates':
      return r.affiliates;
    default:
      return r.home;
  }
}

export function parseRouteFromPathname(pathname: string): {
  lang: Language;
  view: string;
  slug: string;
} {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';

  let lang: Language = 'pt';
  let subPath = clean;

  if (clean === '/es' || clean.startsWith('/es/')) {
    lang = 'es';
    subPath = clean.slice(3) || '/';
  } else if (clean === '/en' || clean.startsWith('/en/')) {
    lang = 'en';
    subPath = clean.slice(3) || '/';
  }

  if (subPath === '/' || subPath === '') {
    return { lang, view: 'home', slug: '' };
  }

  if (subPath === '/blog') return { lang, view: 'articles', slug: '' };
  if (subPath.startsWith('/blog/')) {
    return { lang, view: 'article', slug: subPath.slice('/blog/'.length) };
  }

  if (subPath.startsWith('/autor/')) {
    return { lang, view: 'author', slug: subPath.slice('/autor/'.length) };
  }
  if (subPath.startsWith('/author/')) {
    return { lang, view: 'author', slug: subPath.slice('/author/'.length) };
  }

  if (subPath === '/destinos' || subPath === '/destinations') {
    return { lang, view: 'destinations', slug: '' };
  }
  if (subPath.startsWith('/destinos/')) {
    return { lang, view: 'destination', slug: subPath.slice('/destinos/'.length) };
  }
  if (subPath.startsWith('/destinations/')) {
    return { lang, view: 'destination', slug: subPath.slice('/destinations/'.length) };
  }

  if (
    subPath === '/calculadora-orcamento' ||
    subPath === '/calculadora-presupuesto' ||
    subPath === '/budget-calculator'
  ) {
    return { lang, view: 'calculator', slug: '' };
  }

  if (
    subPath === '/calculadora-rota' ||
    subPath === '/calculadora-ruta' ||
    subPath === '/route-calculator'
  ) {
    return { lang, view: 'route-calculator', slug: '' };
  }

  if (
    subPath === '/comparador-custos' ||
    subPath === '/comparador-costos' ||
    subPath === '/cost-comparator'
  ) {
    return { lang, view: 'comparator', slug: '' };
  }

  if (subPath === '/perfis' || subPath === '/perfiles' || subPath === '/travel-styles') {
    return { lang, view: 'profiles', slug: '' };
  }

  if (subPath === '/parceiros' || subPath === '/socios' || subPath === '/partners') {
    return { lang, view: 'partners', slug: '' };
  }

  if (subPath === '/sobre' || subPath === '/nosotros' || subPath === '/about') {
    return { lang, view: 'about', slug: '' };
  }

  if (subPath === '/contato' || subPath === '/contacto' || subPath === '/contact') {
    return { lang, view: 'contact', slug: '' };
  }

  if (subPath === '/privacidade' || subPath === '/privacidad' || subPath === '/privacy') {
    return { lang, view: 'privacy', slug: '' };
  }

  if (subPath === '/termos' || subPath === '/terminos' || subPath === '/terms') {
    return { lang, view: 'terms', slug: '' };
  }

  if (subPath === '/afiliados' || subPath === '/affiliates') {
    return { lang, view: 'affiliates', slug: '' };
  }

  return { lang, view: 'not-found', slug: subPath };
}

export interface SeoAlternateLink {
  hreflang: string;
  href: string;
}

export interface SeoHeadData {
  htmlLang: string;
  title: string;
  description: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: string;
  ogLocale: string;
  ogLocaleAlternates: string[];
  ogImage: string;
  ogImageSecureUrl?: string;
  ogImageType: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageAlt: string;
  canonicalUrl?: string;
  alternates: SeoAlternateLink[];
  structuredData: Record<string, any> | null;
}

const NOT_FOUND_TITLES: Record<Language, string> = {
  pt: 'Página não encontrada | Embarque',
  es: 'Página no encontrada | Embarque',
  en: 'Page not found | Embarque',
};

export function computeSeoHeadData(ctx: SeoContext): SeoHeadData {
  const { activeView, activeSlug, currentLang, article, author, destination, articles = [], destinations = [] } = ctx;
  const t = translations[currentLang];
  const labels = BREADCRUMB_LABELS[currentLang];
  const base = resolveActiveBaseUrl();

  const isMissingEntity =
    activeView === 'not-found' ||
    (activeView === 'article' && !article) ||
    (activeView === 'author' && !author) ||
    (activeView === 'destination' && !destination);

  const isArticleUnavailableInLang =
    activeView === 'article' &&
    Boolean(article) &&
    Boolean(article?.availableLanguages?.length) &&
    !article!.availableLanguages!.includes(currentLang);

  const isNonIndexableEditorialStatus =
    activeView === 'article' &&
    Boolean(article) &&
    (article?.editorialStatus === 'draft' || article?.editorialStatus === 'legacy_review');

  const htmlLang = SITE_CONFIG.supportedLocales[currentLang];
  const shouldIndex =
    SITE_CONFIG.isIndexingEnabled &&
    !isMissingEntity &&
    !isArticleUnavailableInLang &&
    !isNonIndexableEditorialStatus;
  const robots: 'index, follow' | 'noindex, nofollow' = shouldIndex ? 'index, follow' : 'noindex, nofollow';

  let title = HOME_TITLES[currentLang];
  let description = HOME_DESCRIPTIONS[currentLang];
  let ogType = 'website';
  let ogImage = resolveOgImageUrl('/og-image.jpg');
  let ogImageAlt = INSTITUTIONAL_OG_IMAGE_ALT[currentLang];
  let availableLanguages: Language[] = ['pt', 'es', 'en'];
  let structuredData: Record<string, any> | null = null;

  const relativePath = isMissingEntity
    ? ''
    : getPathForRoute(activeView, activeSlug, currentLang, article);

  const canonicalUrl =
    isMissingEntity || isArticleUnavailableInLang || isNonIndexableEditorialStatus
      ? undefined
      : resolveCanonicalUrl(relativePath);
  const homeUrl = resolveCanonicalUrl(getPathForRoute('home', undefined, currentLang));
  const blogUrl = resolveCanonicalUrl(getPathForRoute('articles', undefined, currentLang));
  const destinationsUrl = resolveCanonicalUrl(getPathForRoute('destinations', undefined, currentLang));
  const aboutUrl = resolveCanonicalUrl(getPathForRoute('about', undefined, currentLang));

  const orgId = base ? `${base}/#organization` : undefined;
  const websiteId = base ? `${base}/#website` : undefined;
  const orgLogoUrl = resolveOgImageUrl('/brand/logo-embarque-viagem.png');

  const organizationEntity: Record<string, any> = {
    '@type': 'Organization',
    ...(orgId ? { '@id': orgId } : {}),
    name: SITE_CONFIG.brandName,
    ...(base || homeUrl ? { url: base || homeUrl } : {}),
    ...(orgLogoUrl
      ? {
          logo: {
            '@type': 'ImageObject',
            url: orgLogoUrl,
            width: 1200,
            height: 400,
          },
        }
      : {}),
  };

  const publisherRef: Record<string, any> = orgId
    ? { '@id': orgId }
    : {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        ...(homeUrl ? { url: homeUrl } : {}),
      };

  const websiteRef = websiteId ? { '@id': websiteId } : undefined;

  if (isMissingEntity) {
    title = NOT_FOUND_TITLES[currentLang];
    description = t.homeUi.notFoundDesc;
    availableLanguages = [];
    structuredData = null;
  } else if (activeView === 'article' && article) {
    availableLanguages = article.availableLanguages || ['pt', 'es', 'en'];
    const articleOgPath = `/og/articles/${article.slug}.jpg`;

    if (isArticleUnavailableInLang) {
      title =
        currentLang === 'es'
          ? `Traducción no disponible · ${article.title.pt} | Embarque`
          : `Translation unavailable · ${article.title.pt} | Embarque`;
      description =
        currentLang === 'es'
          ? 'Esta guía aún no cuenta con una versión publicada en español. Accede a la versión original en portugués.'
          : 'This guide does not yet have a published English edition. Read the original Portuguese version.';
      ogType = 'website';
      ogImage = resolveOgImageUrl(articleOgPath);
      ogImageAlt = article.coverImageAlt?.[currentLang] || article.title.pt;
    } else {
      const seoTitle = article.seo?.title?.[currentLang] || `${article.title[currentLang]} | Embarque`;
      const seoDesc = article.seo?.description?.[currentLang] || article.excerpt[currentLang];
      title = seoTitle;
      description = seoDesc;
      ogType = 'article';
      ogImage = resolveOgImageUrl(articleOgPath);
      ogImageAlt = article.coverImageAlt?.[currentLang] || article.title[currentLang];
      const jsonLdImage = resolveMediaUrl(article.coverImage);

      const authorProfileUrl = article.author.slug
        ? resolveCanonicalUrl(getPathForRoute('author', article.author.slug, currentLang))
        : undefined;
      const authorSameAs = [article.author.socialLinks?.linkedin, article.author.socialLinks?.instagram].filter(
        Boolean
      ) as string[];

      const authorPerson: Record<string, any> = {
        '@type': 'Person',
        name: article.author.name,
        jobTitle: article.author.role[currentLang] || article.author.role.pt,
        ...(authorProfileUrl ? { url: authorProfileUrl } : {}),
        ...(authorSameAs.length > 0 ? { sameAs: authorSameAs } : {}),
      };

      const reviewerPerson: Record<string, any> | undefined = article.reviewer
        ? {
            '@type': 'Person',
            name: article.reviewer.name,
            jobTitle: article.reviewer.role[currentLang] || article.reviewer.role.pt,
            ...(article.reviewer.slug &&
            resolveCanonicalUrl(getPathForRoute('author', article.reviewer.slug, currentLang))
              ? {
                  url: resolveCanonicalUrl(
                    getPathForRoute('author', article.reviewer.slug, currentLang)
                  ),
                }
              : {}),
          }
        : undefined;

      const blogPosting: Record<string, any> = {
        '@type': 'BlogPosting',
        ...(canonicalUrl ? { '@id': `${canonicalUrl}#article` } : {}),
        headline: article.title[currentLang],
        description: seoDesc,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        inLanguage: SITE_CONFIG.supportedLocales[currentLang],
        ...(jsonLdImage ? { image: [jsonLdImage] } : {}),
        author: authorPerson,
        ...(reviewerPerson ? { reviewedBy: reviewerPerson } : {}),
        publisher: publisherRef,
        ...(websiteRef ? { isPartOf: websiteRef } : {}),
        ...(canonicalUrl
          ? { mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl }, url: canonicalUrl }
          : {}),
      };

      const breadcrumbList: Record<string, any> = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: labels.home,
            ...(homeUrl ? { item: homeUrl } : {}),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: labels.blog,
            ...(blogUrl ? { item: blogUrl } : {}),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title[currentLang],
            ...(canonicalUrl ? { item: canonicalUrl } : {}),
          },
        ],
      };

      structuredData = {
        '@context': 'https://schema.org',
        '@graph': [organizationEntity, blogPosting, breadcrumbList],
      };
    }
  } else if (activeView === 'author' && author) {
    title = `${author.name} — ${labels.author} | Embarque`;
    description = author.bio[currentLang] || author.bio.pt;
    ogType = 'profile';
    ogImage = resolveOgImageUrl('/og-image.jpg');
    ogImageAlt = `${author.name} — ${labels.author} | Embarque`;
    availableLanguages = ['pt', 'es', 'en'];

    const authorAvatarUrl = resolveMediaUrl(author.avatar);
    const authorSameAs = [author.socialLinks?.linkedin, author.socialLinks?.instagram].filter(Boolean) as string[];
    const personEntity: Record<string, any> = {
      '@type': 'Person',
      ...(canonicalUrl ? { '@id': `${canonicalUrl}#person` } : {}),
      name: author.name,
      jobTitle: author.role[currentLang] || author.role.pt,
      description,
      image: authorAvatarUrl,
      worksFor: publisherRef,
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      ...(authorSameAs.length > 0 ? { sameAs: authorSameAs } : {}),
    };

    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'ProfilePage',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#webpage`, url: canonicalUrl } : {}),
          ...(websiteRef ? { isPartOf: websiteRef } : {}),
          mainEntity: personEntity,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: labels.about, ...(aboutUrl ? { item: aboutUrl } : {}) },
            { '@type': 'ListItem', position: 3, name: author.name, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'destination' && destination) {
    title =
      DESTINATION_SEO_TITLES[destination.slug]?.[currentLang] ||
      `${destination.name} (${destination.state}) | Embarque`;
    description = destination.tagline[currentLang];
    ogImage = resolveOgImageUrl(`/og/destinations/${destination.slug}.jpg`);
    ogImageAlt = `${destination.name} (${destination.state}) — ${destination.tagline[currentLang]}`;
    const destJsonLdImage = resolveMediaUrl(destination.heroImage);
    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'TouristDestination',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#destination`, url: canonicalUrl } : {}),
          name: destination.name,
          description: destination.description[currentLang],
          image: destJsonLdImage,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: labels.destinations, ...(destinationsUrl ? { item: destinationsUrl } : {}) },
            { '@type': 'ListItem', position: 3, name: destination.name, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'calculator' || activeView === 'route-calculator' || activeView === 'comparator') {
    const toolName =
      activeView === 'calculator'
        ? t.calculator.title
        : activeView === 'route-calculator'
          ? t.routeCalculator.title
          : t.comparator.title;
    const editorial = activeView === 'comparator' ? null :
      calculatorEditorial[activeView === 'calculator' ? 'budget' : 'route'][currentLang];
    const toolDesc = editorial?.description ?? t.comparator.subtitle;
    title = editorial?.title ?? `${toolName} | Embarque`;
    description = toolDesc;
    ogImageAlt = `${toolName} — Embarque Viagem`;
    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'WebApplication',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#webapp`, url: canonicalUrl } : {}),
          name: toolName,
          description: toolDesc,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
          applicationCategory: 'TravelApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          isAccessibleForFree: true,
          publisher: publisherRef,
          ...(websiteRef ? { isPartOf: websiteRef } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: toolName, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'articles') {
    title = `${t.sections.editorialArticles} | Embarque`;
    description = t.sections.editorialSubtitle;
    ogImageAlt = `${t.sections.editorialArticles} — Embarque Viagem`;

    const eligibleArticles = articles.filter(
      (a) =>
        a.editorialStatus !== 'draft' &&
        a.editorialStatus !== 'legacy_review' &&
        (!a.availableLanguages?.length || a.availableLanguages.includes(currentLang))
    );

    const itemListId = canonicalUrl ? `${canonicalUrl}#itemlist` : undefined;
    const itemListEntity: Record<string, any> = {
      '@type': 'ItemList',
      ...(itemListId ? { '@id': itemListId } : {}),
      name: t.sections.editorialArticles,
      numberOfItems: eligibleArticles.length,
      itemListElement: eligibleArticles.map((item, idx) => {
        const itemUrl = resolveCanonicalUrl(
          getPathForRoute('article', getArticleSlugForLang(item, currentLang), currentLang, item)
        );
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: item.title[currentLang],
          ...(itemUrl ? { url: itemUrl } : {}),
        };
      }),
    };

    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'CollectionPage',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#webpage`, url: canonicalUrl } : {}),
          name: title,
          description,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
          ...(websiteRef ? { isPartOf: websiteRef } : {}),
          publisher: publisherRef,
          ...(itemListId ? { mainEntity: { '@id': itemListId } } : { mainEntity: itemListEntity }),
        },
        ...(itemListId ? [itemListEntity] : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: labels.blog, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'destinations') {
    title = `${t.sections.curatedDestinations} | Embarque`;
    description = t.sections.curatedSubtitle;
    ogImageAlt = `${t.sections.curatedDestinations} — Embarque Viagem`;

    const itemListId = canonicalUrl ? `${canonicalUrl}#itemlist` : undefined;
    const itemListEntity: Record<string, any> = {
      '@type': 'ItemList',
      ...(itemListId ? { '@id': itemListId } : {}),
      name: t.sections.curatedDestinations,
      numberOfItems: destinations.length,
      itemListElement: destinations.map((dest, idx) => {
        const itemUrl = resolveCanonicalUrl(getPathForRoute('destination', dest.slug, currentLang));
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: `${dest.name} (${dest.state})`,
          ...(itemUrl ? { url: itemUrl } : {}),
        };
      }),
    };

    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'CollectionPage',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#webpage`, url: canonicalUrl } : {}),
          name: title,
          description,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
          ...(websiteRef ? { isPartOf: websiteRef } : {}),
          publisher: publisherRef,
          ...(itemListId ? { mainEntity: { '@id': itemListId } } : { mainEntity: itemListEntity }),
        },
        ...(itemListId ? [itemListEntity] : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: labels.destinations, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'about') {
    title = `${t.nav.about} | Embarque`;
    description = EXTRA_VIEW_DESCRIPTIONS.about[currentLang];
    ogImageAlt = `${t.nav.about} — Embarque Viagem`;

    const richOrganization: Record<string, any> = {
      ...organizationEntity,
      description: HOME_DESCRIPTIONS[currentLang],
      email: 'contato@embarqueviagem.com',
    };

    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        richOrganization,
        {
          '@type': 'AboutPage',
          ...(canonicalUrl ? { '@id': `${canonicalUrl}#webpage`, url: canonicalUrl } : {}),
          name: title,
          description,
          inLanguage: SITE_CONFIG.supportedLocales[currentLang],
          ...(websiteRef ? { isPartOf: websiteRef } : {}),
          about: publisherRef,
          mainEntity: publisherRef,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: labels.home, ...(homeUrl ? { item: homeUrl } : {}) },
            { '@type': 'ListItem', position: 2, name: labels.about, ...(canonicalUrl ? { item: canonicalUrl } : {}) },
          ],
        },
      ],
    };
  } else if (activeView === 'home') {
    structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationEntity,
        {
          '@type': 'WebSite',
          ...(websiteId ? { '@id': websiteId } : {}),
          name: SITE_CONFIG.brandName,
          description: HOME_DESCRIPTIONS[currentLang],
          inLanguage: ['pt-BR', 'es-419', 'en-US'],
          publisher: publisherRef,
          ...(homeUrl ? { url: homeUrl } : {}),
        },
      ],
    };
  } else {
    const viewTitles: Record<string, string> = {
      profiles: t.sections.travelProfiles,
      partners: t.sections.partnersTitle,
      about: t.nav.about,
      contact: t.footer.contact,
      privacy: t.footer.privacy,
      terms: t.footer.terms,
      affiliates: t.footer.affiliateDisclosure,
    };
    const subTitle = viewTitles[activeView];
    if (subTitle) {
      title = `${subTitle} | Embarque`;
      ogImageAlt = `${subTitle} — Embarque Viagem`;
    }
    const extraDesc = EXTRA_VIEW_DESCRIPTIONS[activeView]?.[currentLang];
    if (extraDesc) {
      description = extraDesc;
    }
  }

  const alternates: SeoAlternateLink[] = [];
  if (
    base &&
    !isMissingEntity &&
    !isNonIndexableEditorialStatus &&
    availableLanguages.length > 0
  ) {
    availableLanguages.forEach((lang) => {
      const targetSlug = article ? getArticleSlugForLang(article, lang) : activeSlug;
      const path = getPathForRoute(activeView, targetSlug, lang, article);
      alternates.push({
        hreflang: SITE_CONFIG.supportedLocales[lang],
        href: `${base}${path}`,
      });
    });

    if (availableLanguages.includes('pt')) {
      const ptSlug = article ? getArticleSlugForLang(article, 'pt') : activeSlug;
      const ptPath = getPathForRoute(activeView, ptSlug, 'pt', article);
      alternates.push({
        hreflang: 'x-default',
        href: `${base}${ptPath}`,
      });
    }
  }

  const ogLocaleAlternates = availableLanguages
    .filter((lang) => lang !== currentLang)
    .map((lang) => SITE_CONFIG.supportedLocales[lang].replace('-', '_'));

  const ogImageSecureUrl = ogImage && ogImage.startsWith('https://') ? ogImage : undefined;

  return {
    htmlLang,
    title,
    description,
    robots,
    ogType,
    ogLocale: htmlLang.replace('-', '_'),
    ogLocaleAlternates,
    ogImage,
    ogImageSecureUrl,
    ogImageType: 'image/jpeg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt,
    canonicalUrl,
    alternates,
    structuredData: isMissingEntity || isNonIndexableEditorialStatus ? null : structuredData,
  };
}

export function syncPageSeo(ctx: SeoContext) {
  const head = computeSeoHeadData(ctx);

  document.documentElement.lang = head.htmlLang;
  upsertMeta('meta[name="robots"]', { name: 'robots' }, head.robots);

  document.title = head.title;
  upsertMeta('meta[name="description"]', { name: 'description' }, head.description);
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, head.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, head.description);
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, head.ogType);
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, head.ogLocale);

  document.head
    .querySelectorAll('meta[property="og:locale:alternate"]')
    .forEach((node) => node.remove());
  head.ogLocaleAlternates.forEach((loc) => {
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', loc);
    document.head.appendChild(meta);
  });

  if (head.ogImage) {
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, head.ogImage);
    if (head.ogImageSecureUrl) {
      upsertMeta(
        'meta[property="og:image:secure_url"]',
        { property: 'og:image:secure_url' },
        head.ogImageSecureUrl
      );
    } else {
      document.head.querySelector('meta[property="og:image:secure_url"]')?.remove();
    }
    upsertMeta('meta[property="og:image:type"]', { property: 'og:image:type' }, head.ogImageType);
    upsertMeta('meta[property="og:image:width"]', { property: 'og:image:width' }, head.ogImageWidth);
    upsertMeta(
      'meta[property="og:image:height"]',
      { property: 'og:image:height' },
      head.ogImageHeight
    );
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, head.ogImageAlt);
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, head.ogImage);
    upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, head.ogImageAlt);
  } else {
    document.head.querySelector('meta[property="og:image"]')?.remove();
    document.head.querySelector('meta[property="og:image:secure_url"]')?.remove();
    document.head.querySelector('meta[property="og:image:type"]')?.remove();
    document.head.querySelector('meta[property="og:image:width"]')?.remove();
    document.head.querySelector('meta[property="og:image:height"]')?.remove();
    document.head.querySelector('meta[property="og:image:alt"]')?.remove();
    document.head.querySelector('meta[name="twitter:image"]')?.remove();
    document.head.querySelector('meta[name="twitter:image:alt"]')?.remove();
  }

  if (head.canonicalUrl) {
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, head.canonicalUrl);
  } else {
    document.head.querySelector('meta[property="og:url"]')?.remove();
  }

  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, head.title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, head.description);

  setCanonicalTag(head.canonicalUrl);

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  head.alternates.forEach((alt) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alt.hreflang);
    link.setAttribute('href', alt.href);
    document.head.appendChild(link);
  });

  setStructuredData(head.structuredData);
}
