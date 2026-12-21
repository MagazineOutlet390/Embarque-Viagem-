/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { trackCommercialEvent } from '../../lib/analytics';
import React, { useRef, useState } from 'react';
import { ArrowRight, Navigation } from 'lucide-react';
import type { Language } from '../../types';
import { translations } from '../../i18n/translations';
import { getPathForRoute } from '../../lib/seo';
import { parseRoadBudget } from '../../lib/tripBudget';
import { calculateManualRoute, routeDecimal } from '../../lib/manualRoute';

const copy = {
  pt: {
    locale: 'pt-BR', subtitle: 'Use a distância rodoviária de ida, o consumo do veículo e o preço do combustível para estimar o custo da viagem. O cálculo é manual e funciona sem serviços de mapas.',
    form: 'Dados da viagem', units: 'Unidades', metric: 'Quilômetros e litros', us: 'Milhas e galões americanos', currency: 'Moeda',
    distance: 'Distância rodoviária de ida', efficiency: 'Consumo médio', price: 'Preço por', travelers: 'Ocupantes',
    trip: 'Percurso', oneWay: 'Somente ida', returnTrip: 'Ida e volta', toll: 'Pedágios do percurso completo (opcional)',
    calculate: 'Calcular custo', invalid: 'Informe distância, consumo e preço maiores que zero, um número inteiro de ocupantes e um valor de pedágio válido, se aplicável.',
    results: 'Estimativa da viagem', empty: 'Preencha os dados e calcule para ver a estimativa.', totalDistance: 'Distância total', fuel: 'Combustível estimado',
    fuelCost: 'Custo de combustível', tollCost: 'Pedágios', unknown: 'Não informados', total: 'Custo estimado', perTraveler: 'Por ocupante',
    perDistance: 'Custo por', noToll: 'O total inclui apenas combustível. Informe os pedágios para incluí-los na estimativa.',
    transfer: 'Levar estimativa ao orçamento', liter: 'litro', gallon: 'galão americano',
  },
  es: {
    locale: 'es-419', subtitle: 'Usa la distancia por carretera de ida, el rendimiento del vehículo y el precio del combustible para estimar el costo del viaje. El cálculo es manual y funciona sin servicios de mapas.',
    form: 'Datos del viaje', units: 'Unidades', metric: 'Kilómetros y litros', us: 'Millas y galones estadounidenses', currency: 'Moneda',
    distance: 'Distancia por carretera de ida', efficiency: 'Rendimiento promedio', price: 'Precio por', travelers: 'Ocupantes',
    trip: 'Trayecto', oneWay: 'Solo ida', returnTrip: 'Ida y vuelta', toll: 'Peajes de todo el recorrido (opcional)',
    calculate: 'Calcular costo', invalid: 'Ingresa distancia, rendimiento y precio mayores que cero, un número entero de ocupantes y un importe de peajes válido, si corresponde.',
    results: 'Estimación del viaje', empty: 'Completa los datos y calcula para ver la estimación.', totalDistance: 'Distancia total', fuel: 'Combustible estimado',
    fuelCost: 'Costo de combustible', tollCost: 'Peajes', unknown: 'Sin informar', total: 'Costo estimado', perTraveler: 'Por ocupante',
    perDistance: 'Costo por', noToll: 'El total incluye solo combustible. Ingresa los peajes para incluirlos en la estimación.',
    transfer: 'Llevar la estimación al presupuesto', liter: 'litro', gallon: 'galón estadounidense',
  },
  en: {
    locale: 'en-US', subtitle: 'Use the one-way road distance, vehicle fuel economy, and fuel price to estimate trip costs. The calculation is manual and works without map services.',
    form: 'Trip details', units: 'Units', metric: 'Kilometers and liters', us: 'Miles and US gallons', currency: 'Currency',
    distance: 'One-way road distance', efficiency: 'Average fuel economy', price: 'Price per', travelers: 'Travelers',
    trip: 'Trip type', oneWay: 'One way', returnTrip: 'Round trip', toll: 'Tolls for the entire trip (optional)',
    calculate: 'Calculate cost', invalid: 'Enter positive distance, fuel economy, and price, a whole number of travelers, and a valid toll amount if applicable.',
    results: 'Trip estimate', empty: 'Enter your trip details and calculate to see an estimate.', totalDistance: 'Total distance', fuel: 'Estimated fuel',
    fuelCost: 'Fuel cost', tollCost: 'Tolls', unknown: 'Not entered', total: 'Estimated cost', perTraveler: 'Per traveler',
    perDistance: 'Cost per', noToll: 'The total includes fuel only. Enter tolls to include them in the estimate.',
    transfer: 'Use estimate in budget', liter: 'liter', gallon: 'US gallon',
  },
} satisfies Record<Language, Record<string, string>>;

const control = 'mt-1.5 w-full rounded-lg border border-[#16283F]/25 bg-white px-3 py-2.5 text-[#16283F]';
const currencies = ['BRL', 'USD', 'EUR', 'ARS', 'CLP', 'UYU', 'MXN', 'GBP', 'CAD'];

interface RouteCalculatorProps {
  currentLang: Language;
  onNavigateToBudget?: () => void;
}

export function RouteCalculator({ currentLang, onNavigateToBudget }: RouteCalculatorProps) {
  const started = useRef(false);
  const completed = useRef(false);
  function start() {
    if (!started.current) {
      started.current = trackCommercialEvent({ name: 'calculator_start', language: currentLang, tool: 'route' });
    }
  }
  function complete() {
    start();
    if (!completed.current) {
      completed.current = trackCommercialEvent({ name: 'calculator_complete', language: currentLang, tool: 'route' });
    }
  }

  const t = copy[currentLang];
  const { homeUi, routeCalculator } = translations[currentLang];
  const [result, setResult] = useState<ReturnType<typeof calculateManualRoute>>(null);
  const [invalid, setInvalid] = useState(false);
  const [units, setUnits] = useState<'metric' | 'us'>('metric');
  const [currency, setCurrency] = useState('BRL');
  const distanceUnit = units === 'us' ? 'mi' : 'km';
  const volumeUnit = units === 'us' ? 'US gal' : 'L';
  const budgetPath = getPathForRoute('calculator', undefined, currentLang);
  const roadTotal = result?.total.toFixed(2);
  const canTransfer = currency === 'BRL' && roadTotal && parseRoadBudget(roadTotal) !== null;
  const money = new Intl.NumberFormat(t.locale, { style: 'currency', currency, currencyDisplay: 'code' });
  const number = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 2 });
  const lines = result ? [
    [t.totalDistance, `${number.format(result.totalDistance)} ${distanceUnit}`],
    [t.fuel, `${number.format(result.fuel)} ${volumeUnit}`],
    [t.fuelCost, money.format(result.fuelCost)],
    [t.tollCost, result.toll === null ? t.unknown : money.format(result.toll)],
    [t.total, money.format(result.total)],
    [t.perTraveler, money.format(result.perTraveler)],
    [`${t.perDistance} ${distanceUnit}`, money.format(result.perDistance)],
  ] : [];

  const transferred = useRef(false);
  function transfer() {
    if (!transferred.current) {
      transferred.current = trackCommercialEvent({
        name: 'calculator_transfer', language: currentLang, tool: 'route', placement: 'result_to_budget',
      });
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? '');
    const toll = read('toll').trim();
    const estimate = calculateManualRoute({
      distance: routeDecimal(read('distance')), efficiency: routeDecimal(read('efficiency')),
      price: routeDecimal(read('price')), travelers: routeDecimal(read('travelers')),
      roundTrip: read('trip') === 'return', toll: toll ? routeDecimal(toll) : null, units,
    });
    setInvalid(estimate === null);
    setResult(estimate);
    if (estimate) complete();
  }

  return (
    <section className="bg-[#FAF8F3] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-10 max-w-3xl">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#79601f]">
            <Navigation className="h-4 w-4" aria-hidden="true" />{homeUi.routeKicker}
          </div>
          <h1 className="mb-4 font-editorial text-3xl tracking-tight text-[#16283F] sm:text-5xl">{routeCalculator.title}</h1>
          <p className="text-base leading-relaxed text-[#1C2230]/80 sm:text-lg">{t.subtitle}</p>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <form className="space-y-5 rounded-2xl border border-[#16283F]/15 bg-white p-5 sm:p-8"
            noValidate onSubmit={submit} onChange={() => {
              start();
              completed.current = false;
              transferred.current = false;
              setResult(null);
              setInvalid(false);
            }}>
            <h2 className="font-editorial text-2xl text-[#16283F]">{t.form}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>{t.units}
                <select className={control} value={units} onChange={event => setUnits(event.target.value === 'us' ? 'us' : 'metric')}>
                  <option value="metric">{t.metric}</option><option value="us">{t.us}</option>
                </select>
              </label>
              <label>{t.currency}
                <select name="currency" className={control} value={currency} onChange={event => setCurrency(event.target.value)}>
                  {currencies.map(code => <option key={code}>{code}</option>)}
                </select>
              </label>
              <label>{t.distance} ({distanceUnit})<input key={distanceUnit} name="distance" required inputMode="decimal" className={control} /></label>
              <label>{t.efficiency} ({units === 'us' ? 'mpg US' : 'km/L'})<input key={volumeUnit} name="efficiency" required inputMode="decimal" className={control} /></label>
              <label>{t.price} {units === 'us' ? t.gallon : t.liter}<input key={units + currency} name="price" required inputMode="decimal" className={control} /></label>
              <label>{t.travelers}<input name="travelers" required defaultValue="1" inputMode="numeric" className={control} /></label>
              <label>{t.trip}
                <select name="trip" className={control}><option value="one">{t.oneWay}</option><option value="return">{t.returnTrip}</option></select>
              </label>
              <label>{t.toll}<input key={currency} name="toll" inputMode="decimal" className={control} /></label>
            </div>
            <button className="w-full rounded-lg bg-[#16283F] px-5 py-3 font-semibold text-white sm:w-auto" type="submit">{t.calculate}</button>
            {invalid && <p role="alert" className="text-sm text-red-800">{t.invalid}</p>}
          </form>
          <div className="rounded-2xl bg-[#16283F] p-5 text-white sm:p-8" aria-live="polite">
            <h2 className="font-editorial text-2xl">{t.results}</h2>
            {result ? (
              <>
                <dl className="mt-4 space-y-2">
                  {lines.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap justify-between gap-x-3 border-b border-white/20 py-2">
                      <dt>{label}</dt><dd className="break-all font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                {result.toll === null && <p className="mt-4 text-sm text-white/85">{t.noToll}</p>}
              </>
            ) : <p className="mt-4 text-white/85">{t.empty}</p>}
          </div>
        </div>
        {onNavigateToBudget && (
          <a className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[#16283F]/25 bg-white px-5 py-3 font-semibold text-[#16283F]"
            href={canTransfer ? `${budgetPath}?roadBudgetBRL=${roadTotal}` : budgetPath}
            onAuxClick={event => { if (event.button === 1 && canTransfer) transfer(); }}
            onClick={event => {
              if (canTransfer) transfer();
              if (canTransfer || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              onNavigateToBudget();
            }}>
            {canTransfer ? t.transfer : homeUi.openBudgetCalcBtn}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
