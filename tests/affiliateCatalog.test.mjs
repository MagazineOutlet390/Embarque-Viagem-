import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectAffiliatePartners } from '../src/lib/affiliateCatalog.ts';

// Fixture only. The reserved .example domain never enters the production catalog.
const partner = {
  id: 'test-car-hire', name: 'Fixture', category: 'veiculos', program: 'Test',
  advertiserId: 'fixture', affiliateUrl: 'https://provider.example/tracking',
  allowedHosts: ['provider.example'], markets: ['BR'], languages: ['pt'],
  approval: 'approved', active: true, pages: [{ placement: 'route-calculator' }],
  cta: { pt: 'Consultar' },
};
const route = { placement: 'route-calculator', language: 'pt' };

test('requires approval, activation, configured details, market, language and placement', () => {
  assert.deepEqual(selectAffiliatePartners([partner], route), [partner]);
  for (const patch of [{ active: false }, { approval: 'pending' }, { advertiserId: '' }, { program: '' },
    { cta: {} }, { languages: ['es'] }, { markets: ['US'] }, { pages: [] }, { category: 'esim' }]) {
    assert.deepEqual(selectAffiliatePartners([{ ...partner, ...patch }], route), []);
  }
  assert.deepEqual(selectAffiliatePartners([partner], { ...route, language: 'en' }), []);
  assert.deepEqual(selectAffiliatePartners([partner], { placement: 'calculator', language: 'pt' }), []);
});

test('allows only official HTTPS hosts configured by exact hostname', () => {
  for (const affiliateUrl of ['https://provider.example.evil.example/', 'http://provider.example/',
    'https://someone@provider.example/', 'https://provider.example:8443/', 'javascript:alert(1)', '']) {
    assert.equal(selectAffiliatePartners([{ ...partner, affiliateUrl }], route).length, 0);
  }
});

test('requires exact page eligibility for destinations and guides', () => {
  const p = { ...partner, pages: [{ placement: 'destination', pageIds: ['buzios'] }] };
  const d = { placement: 'destination', language: 'pt' };
  assert.equal(selectAffiliatePartners([p], { ...d, pageId: 'buzios' }).length, 1);
  assert.equal(selectAffiliatePartners([p], { ...d, pageId: 'bombinhas' }).length, 0);
  assert.equal(selectAffiliatePartners([{ ...p, pages: [{ placement: 'destination' }] }], d).length, 0);
  const guide = { ...partner, category: 'esim', pages: [{ placement: 'article', pageIds: ['checklist-de-viagem'] }] };
  assert.equal(selectAffiliatePartners([guide], { placement: 'article', language: 'pt', pageId: 'checklist-de-viagem' }).length, 1);
});

test('prioritizes car rental and deduplicates partner IDs', () => {
  const stay = { ...partner, id: 'test-stays', category: 'hospedagem' };
  assert.deepEqual(selectAffiliatePartners([stay, partner, partner], route).map(p => p.id), [partner.id, stay.id]);
});
