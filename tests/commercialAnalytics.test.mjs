import assert from 'node:assert/strict';
import { test } from 'node:test';

test('commercial analytics gates by consent and host and strips URL inputs', async () => {
  process.env.VITE_GA4_MEASUREMENT_ID = 'G-TEST123';
  const { trackCommercialEvent } = await import('../src/lib/analytics.ts');
  const { loadInitialConsent } = await import('../src/lib/consent.ts');
  let consent = null;
  const calls = [];
  globalThis.window = {
    location: { hostname: 'embarqueviagem.com', href: 'https://embarqueviagem.com/calculadora-rota?roadBudgetBRL=200&utm_source=private#result' },
    localStorage: { getItem: () => consent },
    gtag: (...args) => calls.push(args),
  };
  globalThis.document = { querySelectorAll: () => [{ getAttribute: () => 'https://www.googletagmanager.com/gtag/js?id=G-TEST123' }] };
  const start = { name: 'calculator_start', language: 'pt', tool: 'route' };

  try {
    assert.equal(trackCommercialEvent(start), false);
    assert.deepEqual(calls, []);
    consent = JSON.stringify({ version: 1, analytics: true, status: 'granted', updatedAt: null });
    loadInitialConsent();
    window.location.hostname = 'preview.example';
    assert.equal(trackCommercialEvent(start), false);
    window.location.hostname = 'embarqueviagem.com';

    assert.equal(trackCommercialEvent(start), true);
    assert.equal(trackCommercialEvent({ name: 'calculator_complete', language: 'pt', tool: 'route' }), true);
    assert.equal(trackCommercialEvent({ name: 'calculator_transfer', language: 'pt', tool: 'route', placement: 'result_to_budget' }), true);
    assert.equal(trackCommercialEvent({ name: 'affiliate_click', language: 'es', placement: 'article', partnerId: 'fixture', category: 'esim' }), true);

    const events = calls.filter(([command]) => command === 'event');
    assert.deepEqual(events.map(event => event[1]), ['calculator_start', 'calculator_complete', 'calculator_transfer', 'affiliate_click']);
    assert.deepEqual(events[3][2], {
      language: 'es-419', page_location: 'https://embarqueviagem.com/calculadora-rota',
      page_referrer: '', partner_id: 'fixture', affiliate_category: 'esim', cta_location: 'article',
    });
    consent = JSON.stringify({ version: 1, analytics: false, status: 'denied', updatedAt: null });
    loadInitialConsent();
    assert.equal(trackCommercialEvent(start), false);
    assert.equal(calls.filter(([command]) => command === 'event').length, 4);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});
