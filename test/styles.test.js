'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { STYLES, balance } = require('../src/styles.js');

test('the automatic style evens out the balance, within limits', () => {
  assert.ok(Object.values(balance({ bass: 1, mid: 1, treble: 10 ** -1.5 })).every((x) => Math.abs(x) < 0.05));
  const dull = balance({ bass: 4, mid: 1, treble: 0.003 });
  assert.ok(dull.bass < 0 && dull.treble > 0);
  assert.deepStrictEqual(balance({ bass: 0, mid: 1, treble: 100 }), { bass: 5, treble: -5 });
  assert.deepStrictEqual(balance({ bass: 0, mid: 0, treble: 0 }), { bass: 0, treble: 0 });
  for (const bands of Object.values(STYLES)) assert.ok(bands.length === 3 && bands.every((x) => Math.abs(x) <= 12));
});
