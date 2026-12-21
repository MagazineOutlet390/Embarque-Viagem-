/** Convert the entered decimal without treating a comma as a thousands separator. */
export function routeDecimal(value: string): number {
  const trimmed = value.trim();
  return /^\d+(?:[.,]\d+)?$/.test(trimmed) ? Number(trimmed.replace(',', '.')) : NaN;
}

export function calculateManualRoute(input: {
  distance: number;
  efficiency: number;
  price: number;
  travelers: number;
  roundTrip: boolean;
  toll: number | null;
  units: 'metric' | 'us';
}) {
  const { distance, efficiency, price, travelers, roundTrip, toll, units } = input;
  const positive = [distance, efficiency, price].every(value => Number.isFinite(value) && value > 0);
  if (!positive || !Number.isSafeInteger(travelers) || travelers < 1 ||
    (toll !== null && (!Number.isFinite(toll) || toll < 0))) return null;

  const totalDistance = distance * (roundTrip ? 2 : 1);
  const fuel = totalDistance / efficiency;
  const fuelCost = fuel * price;
  const total = fuelCost + (toll ?? 0);
  if (![totalDistance, fuel, fuelCost, total, total / totalDistance].every(Number.isFinite)) return null;
  return {
    totalDistance, fuel, fuelCost, toll, total,
    perTraveler: total / travelers,
    perDistance: total / totalDistance,
    kilometers: totalDistance * (units === 'us' ? 1.609344 : 1),
    liters: fuel * (units === 'us' ? 3.785411784 : 1),
  };
}
