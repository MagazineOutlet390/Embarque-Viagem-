import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetTotals, expenseTotal, parseRoadBudget } from '../src/lib/tripBudget.ts';

test('allocates daily and shared expenses', () => {
  assert.equal(expenseTotal({ amount: 20, daily: true, perTraveler: true }, 3, 4), 240);
  assert.equal(expenseTotal({ amount: 70, daily: false, perTraveler: false }, 3, 4), 70);
  assert.equal(expenseTotal({ amount: 70, daily: true, perTraveler: false }, 3, 4), 280);
});
test('adds reserve and computes per-person totals without intermediate rounding', () => {
  assert.deepEqual(budgetTotals(500, 10, 2, 5),
    { reserve: 50, total: 550, perTraveler: 275, perTravelerDay: 55 });
  assert.equal(budgetTotals(10.09, 5, 3, 2).reserve, 0.5);
});
test('accepts only bounded nonnegative road totals', () => {
  assert.equal(parseRoadBudget('123.50'), 123.5);
  for (const value of [null, '', '-4', 'Infinity', '3e2', '5.123', '100000000']) {
    assert.equal(parseRoadBudget(value), null);
  }
});
