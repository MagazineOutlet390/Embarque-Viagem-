import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateManualRoute, routeDecimal } from '../src/lib/manualRoute.ts';

const example = { distance: 500, efficiency: 10, price: 6, travelers: 4, roundTrip: false, toll: null, units: 'metric' };

test('500 km at 10 km/L and BRL 6/L yields 50 L and BRL 75 per traveler', () => {
  const result = calculateManualRoute(example);
  assert.deepEqual(result, { totalDistance: 500, fuel: 50, fuelCost: 300, total: 300, perTraveler: 75,
    toll: null, perDistance: 0.6, kilometers: 500, liters: 50 });
});

test('round trip doubles distance and fuel while considering tolls once for the whole trip', () => {
  const result = calculateManualRoute({ ...example, roundTrip: true, toll: 35 });
  assert.equal(result.totalDistance, 1000);
  assert.equal(result.fuel, 100);
  assert.equal(result.total, 635);
  assert.equal(result.perTraveler, 158.75);
});

test('US gallons and miles produce equivalent metric quantities and valid local costs', () => {
  const result = calculateManualRoute({ ...example, distance: 100, efficiency: 25, price: 4, units: 'us', toll: 0 });
  assert.equal(result.kilometers, 160.9344);
  assert.equal(result.liters, 15.141647136);
  assert.equal(result.total, 16);
  assert.equal(result.toll, 0);
});

test('accepts decimal point or comma and rejects malformed or missing numbers', () => {
  assert.equal(routeDecimal(' 6,25 '), 6.25);
  assert.equal(routeDecimal('6.25'), 6.25);
  for (const value of ['', '1,200.29', '1e3', '-1', 'Infinity', '0x5']) assert.ok(Number.isNaN(routeDecimal(value)));
});

test('rejects invalid, negative, missing and overflowing inputs', () => {
  for (const patch of [{ distance: 0 }, { efficiency: -1 }, { price: NaN }, { travelers: 1.2 },
    { toll: -1 }, { price: Infinity }, { distance: Number.MAX_VALUE, roundTrip: true }]) {
    assert.equal(calculateManualRoute({ ...example, ...patch }), null);
  }
});
