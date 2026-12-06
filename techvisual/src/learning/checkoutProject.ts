import { subtotal } from '../lessons/api-testing/sim';

export interface CheckoutCase {
  price: number;
  quantity: number;
  expected: number;
}

export const MAX_CASES = 8;

export function isCheckoutCase(value: CheckoutCase) {
  return Number.isSafeInteger(value.price) && value.price >= 1 && value.price <= 100_000 &&
    Number.isSafeInteger(value.quantity) && value.quantity >= 1 && value.quantity <= 100 &&
    Number.isSafeInteger(value.expected) && value.expected >= 0 && value.expected <= 10_000_000;
}

export function evaluateCheckoutProject(cases: readonly CheckoutCase[]) {
  const results = cases.map(({ price, quantity, expected }) => {
    const items = [{ price, qty: quantity }];
    const fixed = subtotal(items);
    const broken = subtotal(items, true);
    return { price, quantity, expected, fixed, broken, passesFixed: fixed === expected, catchesRegression: broken !== expected };
  });
  return {
    results,
    // Both a valid non-regression control and a regression-catching case are required.
    complete: results.every((result) => result.passesFixed) &&
      results.some((result) => result.quantity === 1) &&
      results.some((result) => result.catchesRegression),
  };
}
