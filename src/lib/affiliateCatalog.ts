import type { Language } from '../types';

export type AffiliateCategory =
  | 'hospedagem' | 'passagens' | 'seguro' | 'veiculos' | 'passeios'
  | 'cruzeiros' | 'esim' | 'transfers' | 'pacotes';

export type AffiliatePlacement = 'home' | 'partners' | 'article' | 'destination'
  | 'route-calculator' | 'calculator' | 'comparator';

export interface AffiliateContext {
  placement: AffiliatePlacement;
  language: Language;
  pageId?: string;
}

export interface AffiliatePartner {
  id: string;
  name: string;
  category: AffiliateCategory;
  program: string;
  advertiserId: string;
  affiliateUrl: string;
  allowedHosts: readonly string[];
  markets: readonly ('BR' | 'US' | 'LATAM')[];
  languages: readonly Language[];
  approval: 'pending' | 'approved' | 'rejected';
  active: boolean;
  pages: readonly { placement: AffiliatePlacement; pageIds?: readonly string[] }[];
  cta: Partial<Record<Language, string>>;
}

const editionMarket = { pt: 'BR', es: 'LATAM', en: 'US' } as const;

const defaultCategories: Record<AffiliatePlacement, readonly AffiliateCategory[]> = {
  home: ['hospedagem', 'passeios'],
  partners: ['hospedagem', 'passagens', 'seguro', 'veiculos', 'passeios', 'cruzeiros', 'esim', 'transfers', 'pacotes'],
  article: ['passeios', 'hospedagem', 'transfers'],
  destination: ['hospedagem', 'passeios', 'transfers', 'veiculos'],
  'route-calculator': ['veiculos', 'hospedagem'],
  calculator: ['hospedagem', 'seguro', 'passagens'],
  comparator: ['hospedagem', 'passeios', 'seguro'],
};

const articleCategories: Record<string, readonly AffiliateCategory[]> = {
  'como-funciona-um-cruzeiro': ['cruzeiros', 'seguro', 'transfers'],
  'como-comprar-passagens-aereas-baratas': ['passagens', 'transfers', 'seguro'],
  'pacotes-de-viagem-baratos': ['pacotes', 'hospedagem', 'seguro'],
  'como-calcular-custos-de-uma-viagem': ['hospedagem', 'seguro', 'passagens'],
  'checklist-de-viagem': ['seguro', 'esim', 'transfers'],
  'o-que-fazer-em-santiago-chile': ['passeios', 'seguro', 'esim', 'transfers'],
  'o-que-fazer-em-buenos-aires': ['passeios', 'seguro', 'esim', 'transfers'],
  'o-que-fazer-em-gramado': ['hospedagem', 'veiculos', 'passeios'],
  'o-que-fazer-em-canela': ['hospedagem', 'veiculos', 'passeios'],
};

function hasApprovedUrl(partner: AffiliatePartner): boolean {
  try {
    const url = new URL(partner.affiliateUrl);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      partner.allowedHosts.includes(url.hostname);
  } catch {
    return false;
  }
}

export function selectAffiliatePartners(catalog: readonly AffiliatePartner[], context: AffiliateContext) {
  const { placement, language, pageId } = context;
  const categories = (placement === 'article' && pageId && articleCategories[pageId]) || defaultCategories[placement];
  const market = editionMarket[language];
  const seen = new Set<string>();
  return catalog.filter(partner => {
    if (partner.approval !== 'approved' || !partner.active || seen.has(partner.id) ||
        !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(partner.id) || !partner.name.trim() ||
        !partner.program.trim() || !partner.advertiserId.trim() ||
        !partner.languages.includes(language) || !partner.markets.includes(market) ||
        !partner.cta[language]?.trim() || !categories.includes(partner.category) ||
        !partner.pages.some(page => page.placement === placement &&
          (page.pageIds ? pageId !== undefined && page.pageIds.includes(pageId) :
            placement !== 'article' && placement !== 'destination')) ||
        !hasApprovedUrl(partner)) return false;
    seen.add(partner.id);
    return true;
  }).sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category)).slice(0, 3);
}
