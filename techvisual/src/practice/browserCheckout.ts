import { subtotal } from '../lessons/api-testing/sim';

export const UNIT_PRICE = 150;
export const MAX_QUANTITY = 5;
export const CASES = ['quantity', 'isolation'] as const;
export type CaseId = (typeof CASES)[number];

export function checkoutTotal(quantity: number, candidate: 'fixed' | 'seeded') {
  return subtotal([{ price: UNIT_PRICE, qty: quantity }], candidate === 'seeded');
}

export function checkoutCases(caseIds: readonly CaseId[]) {
  return caseIds.map((id) => {
    const quantity = id === 'quantity' ? 2 : 1;
    const expected = UNIT_PRICE * quantity;
    return { id, expected, fixed: checkoutTotal(quantity, 'fixed'), seeded: checkoutTotal(quantity, 'seeded') };
  });
}
