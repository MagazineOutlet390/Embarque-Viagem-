import { affiliatePartnersData } from '../data/partners';
import { selectAffiliatePartners, type AffiliateContext } from '../lib/affiliateCatalog';
import { trackCommercialEvent } from '../lib/analytics';
import { getPathForRoute } from '../lib/seo';
import { affiliateCopy } from '../i18n/affiliateCopy';

export function AffiliateOffers(context: AffiliateContext) {
  const partners = selectAffiliatePartners(affiliatePartnersData, context);
  if (!partners.length) return null;
  const copy = affiliateCopy[context.language];

  return (
    <section className="mx-auto my-8 max-w-4xl px-4 sm:px-6" aria-label={copy.offers}>
      <div className="rounded-xl border border-[#16283F]/15 bg-[#FAF8F3] p-5 text-[#16283F]">
        <h2 className="font-editorial text-xl">{copy.offers}</h2>
        <p className="mt-2 text-sm">{copy.terms}{' '}
          <a href={getPathForRoute('affiliates', undefined, context.language)} className="underline underline-offset-4">
            {copy.policy}
          </a>
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {partners.map(partner => {
            const track = () => trackCommercialEvent({
              name: 'affiliate_click', language: context.language, placement: context.placement,
              partnerId: partner.id, category: partner.category,
            });
            return (
              <li key={partner.id} className="min-w-0 rounded-lg border border-[#16283F]/10 bg-white p-3">
                <span className="block break-words text-sm font-semibold">{partner.name}</span>
                <a href={partner.affiliateUrl} rel="sponsored noopener noreferrer" target="_blank"
                  onClick={track} onAuxClick={event => { if (event.button === 1) track(); }}
                  className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                  {partner.cta[context.language]} <span className="sr-only">({copy.label})</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
