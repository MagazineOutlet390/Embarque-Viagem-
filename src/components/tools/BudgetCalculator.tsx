/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { trackCommercialEvent } from '../../lib/analytics';
import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Calculator, Users, Calendar, Hotel, Utensils, Compass, DollarSign, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { Destination, Language } from '../../types';
import { translations } from '../../i18n/translations';
import { getPathForRoute } from '../../lib/seo';

import { budgetTotals, expenseTotal, parseRoadBudget, type BudgetExpense } from '../../lib/tripBudget';

const optionalCosts = [
  ['Passagens aéreas', 'Vuelos', 'Flights'],
  ['Transporte local', 'Transporte local', 'Local transport'],
  ['Seguro viagem', 'Seguro de viaje', 'Travel insurance'],
  ['Compras', 'Compras', 'Shopping'],
  ['Despesas adicionais', 'Otros gastos', 'Other expenses'],
];

interface BudgetCalculatorProps {
  destinations: Destination[];
  currentLang: Language;
  preselectedSlug?: string;
  onNavigateToRoute?: () => void;
}

export const BudgetCalculator: React.FC<BudgetCalculatorProps> = ({
  destinations,
  currentLang,
  preselectedSlug,
  onNavigateToRoute,
}) => {
  const started = useRef(false);
  const completed = useRef(false);
  function start() {
    if (!started.current) {
      started.current = trackCommercialEvent({ name: 'calculator_start', language: currentLang, tool: 'budget' });
    }
  }
  function complete() {
    start();
    if (!completed.current) {
      completed.current = trackCommercialEvent({ name: 'calculator_complete', language: currentLang, tool: 'budget' });
    }
  }

  const t = translations[currentLang].calculator;
  const ui = translations[currentLang].homeUi;
  const locale = currentLang === 'en' ? 'en-US' : currentLang === 'es' ? 'es-419' : 'pt-BR';

  const defaultDestination = useMemo(() => {
    return (
      destinations.find((d) => d.slug === preselectedSlug) ||
      destinations.find((d) => d.slug === 'bombinhas') ||
      destinations[0]
    );
  }, [destinations, preselectedSlug]);

  const [selectedSlug, setSelectedSlug] = useState<string>(defaultDestination.slug);
  const [numTravelers, setNumTravelers] = useState<number>(2);
  const [numDays, setNumDays] = useState<number>(5);
  const [nights, setNights] = useState(4);
  const [currency, setCurrency] = useState('BRL');
  const [conversionRate, setConversionRate] = useState<number | null>(null);
  const [roadBudget, setRoadBudget] = useState<number | null>(null);
  const [transportPerTraveler, setTransportPerTraveler] = useState(true);
  const [expenses, setExpenses] = useState<BudgetExpense[]>(() =>
    optionalCosts.map(() => ({ amount: 0, perTraveler: false, daily: false }))
  );
  const languageIndex = currentLang === 'en' ? 2 : currentLang === 'es' ? 1 : 0;
  const tr = (pt: string, es: string, en: string) => [pt, es, en][languageIndex];
  const displayCurrency = conversionRate && currency !== 'BRL' ? currency : 'BRL';
  const formatMoney = (amount: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: displayCurrency }).format(
      amount * (displayCurrency === 'BRL' ? 1 : conversionRate!)
    );
  useEffect(() => {
    const amount = parseRoadBudget(new URLSearchParams(window.location.search).get('roadBudgetBRL'));
    if (amount !== null) setRoadBudget(amount);
  }, []);
  const updateExpense = (index: number, change: Partial<BudgetExpense>) =>
    setExpenses((previous) => previous.map((item, i) => i === index ? { ...item, ...change } : item));

  const [lodgingTier, setLodgingTier] = useState<'economy' | 'comfort' | 'luxury'>('comfort');
  const [diningTier, setDiningTier] = useState<'casual' | 'foodie'>('casual');
  const [customTransport, setCustomTransport] = useState<number>(400); // total transit
  const [includeTours, setIncludeTours] = useState<boolean>(true);
  const [extraBufferPercent, setExtraBufferPercent] = useState<number>(10); // 10%

  const currentDest = useMemo(() => {
    return destinations.find((d) => d.slug === selectedSlug) || defaultDestination;
  }, [destinations, selectedSlug, defaultDestination]);

  // Dynamic calculations based on realistic regional benchmarks
  const budget = useMemo(() => {
    const profile = currentDest.costProfile;

    // Lodging per night
    let lodgingNight = 0;
    if (lodgingTier === 'economy') {
      lodgingNight = profile.lodgingRangeBRL[0];
    } else if (lodgingTier === 'comfort') {
      lodgingNight = Math.round((profile.lodgingRangeBRL[0] + profile.lodgingRangeBRL[1]) / 2);
    } else {
      lodgingNight = profile.lodgingRangeBRL[1];
    }
    // Room count: roughly 1 room per 2 travelers
    const roomsCount = Math.ceil(numTravelers / 2);
    const totalLodging = lodgingNight * nights * roomsCount;

    // Dining daily per person
    const diningDailyPerson =
      diningTier === 'casual' ? profile.diningRangeBRL[0] : profile.diningRangeBRL[1];
    const totalDining = diningDailyPerson * numDays * numTravelers;

    // Tours daily per person
    const toursDailyPerson = includeTours ? profile.toursDailyBRL : 0;
    const totalTours = toursDailyPerson * numDays * numTravelers;

    const totalTransport = roadBudget ?? expenseTotal(
      { amount: customTransport, perTraveler: transportPerTraveler, daily: false }, numTravelers, numDays
    );
    const totalOptional = expenses.reduce((sum, item) => sum + expenseTotal(item, numTravelers, numDays), 0);
    const subtotal = totalLodging + totalDining + totalTours + totalTransport + totalOptional;
    const { reserve: totalExtras, total: grandTotal, perTraveler: perPerson, perTravelerDay: perDayPerPerson } =
      budgetTotals(subtotal, extraBufferPercent, numTravelers, numDays);
    const percentage = (amount: number) => grandTotal > 0 ? (amount / grandTotal) * 100 : 0;

    return {
      totalLodging,
      totalDining,
      totalTransport,
      totalTours,
      totalExtras,
      totalOptional,
      grandTotal,
      perPerson,
      perDayPerPerson,
      percentages: {
        lodging: percentage(totalLodging),
        dining: percentage(totalDining),
        transport: percentage(totalTransport),
        tours: percentage(totalTours),
        extras: percentage(totalExtras + totalOptional),
      },
    };
  }, [currentDest, numTravelers, numDays, lodgingTier, diningTier, customTransport, includeTours, extraBufferPercent, nights, expenses, roadBudget, transportPerTraveler]);

  return (
    <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Title & Editorial Deck */}
      <div className="max-w-3xl mb-10">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#B8923B] mb-2">
          <Calculator className="w-4 h-4" />
          <span>{ui.budgetToolKicker}</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#16283F] tracking-tight mb-4">
          {t.title}
        </h1>
        <p className="text-base sm:text-lg text-[#1C2230]/75 leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Inputs Card (7 cols) */}
        <div onChange={() => { start(); completed.current = false; }}
          onClick={event => {
            if (event.target instanceof Element && event.target.closest('button')) {
              start();
              completed.current = false;
            }
          }} className="lg:col-span-7 bg-white rounded-xl p-6 sm:p-8 border border-[#1C2230]/15 shadow-xs space-y-6">
          {/* Destination Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#16283F] mb-2">
              {t.destinationLabel}
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="w-full min-w-0 max-w-full px-3.5 sm:px-4 py-3 bg-[#FAF8F3] border border-[#1C2230]/20 rounded-lg text-sm text-[#16283F] font-medium focus:border-[#B8923B] focus:outline-none cursor-pointer"
            >
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name} ({d.state} · {d.region}) — {ui.budgetMeanPrefix} R$ {d.costProfile.dailyAverageBRL}{ui.perDaySuffix}
                </option>
              ))}
            </select>
          </div>

          {/* Travelers & Duration Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#16283F] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#B8923B]" />
                  {t.travelersLabel}
                </label>
                <span className="text-sm font-semibold font-mono text-[#16283F]">{numTravelers} {ui.peopleUnit}</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={numTravelers}
                onChange={(e) => setNumTravelers(parseInt(e.target.value))}
                className="w-full accent-[#B8923B] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#16283F] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B8923B]" />
                  {t.daysLabel}
                </label>
                <span className="text-sm font-semibold font-mono text-[#16283F]">{numDays} {ui.daysUnit}</span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                value={numDays}
                onChange={(e) => setNumDays(parseInt(e.target.value))}
                className="w-full accent-[#B8923B] cursor-pointer"
              />
            </div>
          </div>

          {/* Lodging Tier Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#16283F] mb-2 flex items-center gap-1.5">
              <Hotel className="w-3.5 h-3.5 text-[#B8923B]" />
              {t.lodgingTierLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'economy', label: ui.tierEconomy, note: `R$ ${currentDest.costProfile.lodgingRangeBRL[0]}${ui.perNightSuffix}` },
                {
                  id: 'comfort',
                  label: ui.tierComfort,
                  note: `R$ ${Math.round(
                    (currentDest.costProfile.lodgingRangeBRL[0] + currentDest.costProfile.lodgingRangeBRL[1]) / 2
                  )}${ui.perNightSuffix}`,
                },
                { id: 'luxury', label: ui.tierLuxury, note: `R$ ${currentDest.costProfile.lodgingRangeBRL[1]}${ui.perNightSuffix}` },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setLodgingTier(tier.id as any)}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    lodgingTier === tier.id
                      ? 'border-[#16283F] bg-[#16283F] text-white shadow-xs'
                      : 'border-[#1C2230]/15 bg-[#FAF8F3] text-[#1C2230]/80 hover:border-[#1C2230]/30'
                  }`}
                >
                  <div className="text-xs font-semibold">{tier.label}</div>
                  <div className={`text-[11px] font-mono mt-0.5 ${lodgingTier === tier.id ? 'text-[#B8923B]' : 'text-[#1C2230]/60'}`}>
                    {tier.note}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Dining Style & Foodie Choice */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#16283F] mb-2 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-[#B8923B]" />
              {t.diningTierLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDiningTier('casual')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  diningTier === 'casual'
                    ? 'border-[#16283F] bg-[#16283F] text-white shadow-xs'
                    : 'border-[#1C2230]/15 bg-[#FAF8F3] text-[#1C2230]/80 hover:border-[#1C2230]/30'
                }`}
              >
                <div className="text-xs font-semibold">{t.diningCasual}</div>
                <div className={`text-[11px] font-mono mt-0.5 ${diningTier === 'casual' ? 'text-[#B8923B]' : 'text-[#1C2230]/60'}`}>
                  {ui.budgetMeanPrefix} R$ {currentDest.costProfile.diningRangeBRL[0]}{ui.perPersonDay}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDiningTier('foodie')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  diningTier === 'foodie'
                    ? 'border-[#16283F] bg-[#16283F] text-white shadow-xs'
                    : 'border-[#1C2230]/15 bg-[#FAF8F3] text-[#1C2230]/80 hover:border-[#1C2230]/30'
                }`}
              >
                <div className="text-xs font-semibold">{t.diningFoodie}</div>
                <div className={`text-[11px] font-mono mt-0.5 ${diningTier === 'foodie' ? 'text-[#B8923B]' : 'text-[#1C2230]/60'}`}>
                  {ui.budgetMeanPrefix} R$ {currentDest.costProfile.diningRangeBRL[1]}{ui.perPersonDay}
                </div>
              </button>
            </div>
          </div>

          {/* Transport Estimate per traveler */}
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#16283F]">
                {t.transportLabel} {ui.transportHint}
              </label>
              <span className="text-sm font-mono font-semibold text-[#16283F] shrink-0">R$ {customTransport}</span>
            </div>
            <input
              type="range"
              min="100"
              max="2500"
              step="50"
              value={customTransport}
              onChange={(e) => setCustomTransport(parseInt(e.target.value))}
              className="w-full accent-[#B8923B] cursor-pointer"
            />
          </div>

          {/* Tours toggle */}
          <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C2230]/10">
            <div>
              <div className="text-xs font-semibold text-[#16283F] uppercase tracking-wider">
                {t.toursLabel}
              </div>
              <div className="text-[11px] text-[#1C2230]/60">
                {ui.toursDescPrefix} (R$ {currentDest.costProfile.toursDailyBRL}{ui.perDaySuffix})
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIncludeTours(!includeTours)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer shrink-0 ${
                includeTours ? 'bg-[#16283F] text-white' : 'bg-[#1C2230]/10 text-[#1C2230]/60'
              }`}
            >
              {includeTours ? ui.includedBtn : ui.notIncludedBtn}
            </button>
          </div>
          <fieldset className="space-y-3 border-t pt-4">
            <legend className="font-semibold">{tr('Opções e despesas adicionais', 'Opciones y gastos adicionales', 'Options and extra expenses')}</legend>
            <label className="block">{tr('Noites', 'Noches', 'Nights')} <input type="number" min="0" max="365" value={nights} onChange={(e) => setNights(Math.min(365, Math.max(0, Math.trunc(Number(e.target.value)))))} /></label>
            <label className="block">{tr('Moeda dos resultados', 'Moneda de los resultados', 'Result currency')}{' '}
              <select value={currency} onChange={(e) => { setCurrency(e.target.value); setConversionRate(null); }}>
                {['BRL', 'USD', 'EUR', 'ARS', 'CLP', 'UYU'].map((code) => <option key={code}>{code}</option>)}
              </select>
            </label>
            {currency !== 'BRL' && <label className="block">
              {tr('Cotação manual. Unidades da moeda por 1 BRL', 'Tipo manual. Unidades por 1 BRL', 'Manual exchange rate. Currency units per 1 BRL')}{' '}
              <input type="number" min="0.000001" step="any" value={conversionRate ?? ''} onChange={(e) => setConversionRate(Number.isFinite(Number(e.target.value)) && Number(e.target.value) > 0 ? Number(e.target.value) : null)} />
              {!conversionRate && <small className="block">{tr('Resultados em BRL até informar a cotação.', 'Resultados en BRL hasta indicar el tipo.', 'Results remain in BRL until you enter a rate.')}</small>}
            </label>}
            <label className="block"><input type="checkbox" checked={transportPerTraveler} onChange={(e) => setTransportPerTraveler(e.target.checked)} disabled={roadBudget !== null} /> {tr('Transporte por viajante', 'Transporte por viajero', 'Transport per traveler')}</label>
            {roadBudget !== null && <p>{tr('O custo rodoviário substitui o transporte estimado.', 'El costo vial sustituye el transporte estimado.', 'Road trip cost replaces the transport estimate.')} {formatMoney(roadBudget)}{' '}
              <button type="button" onClick={() => setRoadBudget(null)}>{tr('Remover', 'Quitar', 'Remove')}</button>
            </p>}
            {optionalCosts.map((names, i) => <fieldset key={names[0]} className="grid gap-2 rounded border p-2 sm:grid-cols-3">
              <legend>{names[languageIndex]}</legend>
              <label>BRL <input type="number" min="0" max="100000000" step="0.01" value={expenses[i].amount} onChange={(e) => updateExpense(i, { amount: Math.min(100000000, Math.max(0, Number(e.target.value))) })} /></label>
              <label><input type="checkbox" checked={expenses[i].perTraveler} onChange={(e) => updateExpense(i, { perTraveler: e.target.checked })} /> {tr('Por viajante', 'Por viajero', 'Per traveler')}</label>
              <label><input type="checkbox" checked={expenses[i].daily} onChange={(e) => updateExpense(i, { daily: e.target.checked })} /> {tr('Por dia', 'Por día', 'Per day')}</label>
            </fieldset>)}
          </fieldset>
        </div>

        {/* Right Summary Card (5 cols) */}
        <div className="lg:col-span-5 bg-[#16283F] text-white rounded-xl p-6 sm:p-8 shadow-xl lg:sticky lg:top-24">
          <div className="text-xs uppercase tracking-widest text-[#B8923B] font-semibold mb-2">
            {t.summaryTitle}
          </div>

          <div className="mb-6 pb-6 border-b border-white/15">
            <span className="text-xs text-white/70 block mb-1">{t.totalCost}</span>
            <div className="font-editorial text-3xl sm:text-5xl font-medium tracking-tight text-white mb-2 tabular-nums break-words">
              {formatMoney(budget.grandTotal)}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-white/80">
              <div>
                <span className="text-white/50 block">{t.perPerson}</span>
                <span className="text-base font-semibold font-mono text-[#B8923B]">
                  {formatMoney(budget.perPerson)}
                </span>
              </div>
              <div>
                <span className="text-white/50 block">{t.perDay}</span>
                <span className="text-base font-semibold font-mono text-[#B8923B]">
                  {formatMoney(budget.perDayPerPerson)}
                </span>
              </div>
            </div>
          </div>

          <p>{tr('Despesas adicionais', 'Otros gastos', 'Extra expenses')} {formatMoney(budget.totalOptional)}</p>
          <button type="button" onClick={() => { if (Number.isFinite(budget.grandTotal)) complete(); window.print(); }}>{tr('Imprimir orçamento', 'Imprimir presupuesto', 'Print budget')}</button>
          <details className="my-3" onToggle={event => {
            if (event.currentTarget.open && Number.isFinite(budget.grandTotal)) complete();
          }}>
            <summary>{tr('Resumo para compartilhar', 'Resumen para compartir', 'Budget summary to share')}</summary>
            <textarea readOnly className="w-full text-black" value={`${currentDest.name} · ${numTravelers} · ${numDays} / ${nights}\n${t.totalCost} ${formatMoney(budget.grandTotal)}\n${t.perPerson} ${formatMoney(budget.perPerson)}\n${t.perDay} ${formatMoney(budget.perDayPerPerson)}`} />
          </details>

          {/* Visual Percentage Distribution Bar */}
          <div className="mb-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
              {t.breakdown}
            </div>
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/10 mb-3">
              <div
                style={{ width: `${budget.percentages.lodging}%` }}
                className="bg-[#B8923B]"
                title={`${t.lodging}: ${budget.percentages.lodging}%`}
              />
              <div
                style={{ width: `${budget.percentages.dining}%` }}
                className="bg-emerald-500"
                title={`${t.dining}: ${budget.percentages.dining}%`}
              />
              <div
                style={{ width: `${budget.percentages.transport}%` }}
                className="bg-sky-400"
                title={`${t.transport}: ${budget.percentages.transport}%`}
              />
              <div
                style={{ width: `${budget.percentages.tours}%` }}
                className="bg-amber-400"
                title={`${t.tours}: ${budget.percentages.tours}%`}
              />
              <div
                style={{ width: `${budget.percentages.extras}%` }}
                className="bg-purple-400"
                title={`${t.extras}: ${budget.percentages.extras}%`}
              />
            </div>

            {/* List breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center gap-2 text-white/90">
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#B8923B] shrink-0" />
                  <span className="truncate">{t.lodging} ({budget.percentages.lodging}%)</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">{formatMoney(budget.totalLodging)}</span>
              </div>
              <div className="flex justify-between items-center gap-2 text-white/90">
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">{t.dining} ({budget.percentages.dining}%)</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">{formatMoney(budget.totalDining)}</span>
              </div>
              <div className="flex justify-between items-center gap-2 text-white/90">
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                  <span className="truncate">{t.transport} ({budget.percentages.transport}%)</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">{formatMoney(budget.totalTransport)}</span>
              </div>
              {includeTours && (
                <div className="flex justify-between items-center gap-2 text-white/90">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                    <span className="truncate">{t.tours} ({budget.percentages.tours}%)</span>
                  </span>
                  <span className="font-mono tabular-nums shrink-0">{formatMoney(budget.totalTours)}</span>
                </div>
              )}
              <div className="flex justify-between items-center gap-2 text-white/90">
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                  <span className="truncate">{t.extras} ({budget.percentages.extras}%)</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">{formatMoney(budget.totalExtras)}</span>
              </div>
            </div>
          </div>

          {/* Transparent Disclaimer Box */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-[11px] text-white/70 leading-relaxed flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#B8923B] shrink-0 mt-0.5" />
            <p>{t.disclaimer}</p>
          </div>
        </div>
      </div>

      {/* Reciprocal Cross-link to Route Calculator */}
      {onNavigateToRoute && (
        <div className="mt-12">
          <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1C2230]/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-wider text-[#B8923B] font-semibold block">
                {ui.routeCtaKicker}
              </span>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#16283F]">
                {ui.routeCtaTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#1C2230]/70 max-w-xl">
                {ui.routeCtaDesc}
              </p>
            </div>
            <a
              href={getPathForRoute('route-calculator', undefined, currentLang)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigateToRoute();
              }}
              className="w-full sm:w-auto px-6 py-3 bg-[#16283F] text-white text-xs font-semibold rounded-lg hover:bg-[#16283F]/90 transition-colors shadow-xs shrink-0 cursor-pointer inline-flex items-center justify-center text-center"
            >
              {ui.openRouteCalcBtn}
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
