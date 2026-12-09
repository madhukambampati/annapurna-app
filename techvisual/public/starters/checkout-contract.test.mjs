// Run against the supplied broken candidate with:
// node --test checkout-contract.test.mjs
// Then set regression = false and run again. No installation, server or credentials.
import { equal } from 'node:assert/strict';
import { test } from 'node:test';

const regression = true;

// Local mock of the POST /quote contract. Use integer cents for these totals.
function quote(lines) {
  return { subtotalCents: lines.reduce((sum, { unitPriceCents, quantity }) =>
    sum + unitPriceCents * (regression ? 1 : quantity), 0) };
}

test('quantity one is an unaffected control', () => {
  equal(quote([{ unitPriceCents: 150, quantity: 1 }]).subtotalCents, 150);
});

test('a two-line cart charges for every unit', () => {
  const cart = [
    { unitPriceCents: 150, quantity: 2 },
    { unitPriceCents: 200, quantity: 1 },
  ];
  equal(quote(cart).subtotalCents, 500);
});

// Extend with your own boundary cases and record expected and actual values.
