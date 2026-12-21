export interface BudgetExpense {
  amount: number;
  perTraveler: boolean;
  daily: boolean;
}

export function expenseTotal(expense: BudgetExpense, travelers: number, days: number) {
  return expense.amount * (expense.perTraveler ? travelers : 1) * (expense.daily ? days : 1);
}

export function budgetTotals(subtotal: number, reservePercent: number, travelers: number, days: number) {
  const reserve = Math.round(subtotal * reservePercent) / 100;
  const total = subtotal + reserve;
  return { reserve, total, perTraveler: total / travelers, perTravelerDay: total / travelers / days };
}

export function parseRoadBudget(value: string | null) {
  if (!value || !/^\d{1,8}(\.\d{1,2})?$/.test(value)) return null;
  return Number(value);
}
