// Ausführen mit: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gcd, reduce, equals, expand } from '../src/math/fraction.js';
import { colorShares, check, allSolutions } from '../src/math/r1-mosaic.js';
import { PUZZLES } from '../src/data/puzzles.js';

test('Bruchrechnung', () => {
  assert.equal(gcd(12, 3), 3);
  assert.deepEqual(reduce([3, 12]), [1, 4]);
  assert.deepEqual(reduce([5, 12]), [5, 12]);
  assert.ok(equals([4, 12], [1, 3]));
  assert.ok(!equals([5, 12], [1, 3]));
  assert.deepEqual(expand([3, 4], 6), [18, 24]);
});

test('R1: Fenster hat 12 Scheiben, Rot 3, Blau 4, Gelb 5', () => {
  const s = colorShares(PUZZLES.R1.grid);
  assert.deepEqual(s, { Y: [5, 12], B: [4, 12], R: [3, 12] });
});

test('R1: genau eine Lösung, und zwar Rot 1/4, Blau 1/3, Gelb 5/12', () => {
  const sols = allSolutions(PUZZLES.R1);
  assert.equal(sols.length, 1);
  assert.deepEqual(sols[0], { k1: 'red', k2: 'blue', k3: 'yellow' });
});

test('R1: unvollständige oder falsche Belegung ist nicht gelöst', () => {
  assert.equal(check(PUZZLES.R1, { k1: 'red', k2: null, k3: 'yellow' }).solved, false);
  assert.equal(check(PUZZLES.R1, { k1: 'blue', k2: 'red', k3: 'yellow' }).solved, false);
});
