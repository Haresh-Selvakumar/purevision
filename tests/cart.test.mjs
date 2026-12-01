import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliseCart, subtotal, updateQuantity } from '../src/lib/cart.ts';

test('ignores invalid or obsolete persisted bag data', () => {
  for (const value of [null, {}, 'bad', 4]) assert.deepEqual(normaliseCart(value), []);
  assert.deepEqual(normaliseCart([{id:'missing',quantity:2},null,{id:'dune-onyx',quantity:'2'},{id:'dune-onyx',quantity:Infinity}]), []);
});
test('restores only positive integer quantities of stocked variants', () => {
  assert.deepEqual(normaliseCart([{id:'sol-berry',quantity:1},{id:'dune-onyx',quantity:0},{id:'dune-onyx',quantity:-1},{id:'dune-onyx',quantity:1.5},{id:'dune-onyx',quantity:2}]), [{id:'dune-onyx',quantity:2}]);
});
test('merges duplicate variants and clamps them to available demo stock', () => {
  assert.deepEqual(normaliseCart([{id:'aero-gold',quantity:1},{id:'aero-gold',quantity:20}]), [{id:'aero-gold',quantity:2}]);
});
test('keeps different colour variants as separate bag lines', () => {
  assert.equal(normaliseCart([{id:'dune-onyx',quantity:1},{id:'dune-cobalt',quantity:1}]).length, 2);
});
test('calculates totals in integer paise from current catalogue prices', () => {
  assert.equal(subtotal([{id:'dune-onyx',quantity:2},{id:'dune-cobalt',quantity:1}]), 459700);
});
test('changing quantity removes zero quantities and preserves other lines', () => {
  assert.deepEqual(updateQuantity([{id:'dune-onyx',quantity:1},{id:'sol-honey',quantity:2}], 'dune-onyx', 0), [{id:'sol-honey',quantity:2}]);
});
test('quantity changes cannot add unknown or sold-out variants', () => {
  assert.deepEqual(updateQuantity([], 'missing', 2), []);
  assert.deepEqual(updateQuantity([], 'sol-berry', 2), []);
});
test('quantity changes cannot exceed stock', () => {
  assert.deepEqual(updateQuantity([], 'aero-gold', 100), [{id:'aero-gold',quantity:2}]);
});
