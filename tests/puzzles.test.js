// Unabhängige Prüfung der Rätsel R2–R5: Lösungen und Eindeutigkeit durch vollständiges Durchprobieren.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, ZENITH } from '../src/data/puzzles.js';
import { checkShafts } from '../src/math/r2-gears.js';
import { shelfComplete, strangers, codeWord, checkWord, fits } from '../src/math/r3-books.js';
import { area, checkTask } from '../src/math/r4-zenith.js';
import { checkHeart } from '../src/math/r5-heart.js';
import { reduce } from '../src/math/fraction.js';

const perms = (arr, k) => (k === 0 ? [[]] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)], k - 1).map((p) => [x, ...p])));

test('R2: genau eine Belegung löst alle drei Wellen (3/4·6, 5/6·4, 2/3·8)', () => {
  const p = PUZZLES.R2; const sols = [];
  for (const T of perms(p.tags.map((t) => t.id), 3)) for (const G of perms(p.gears.map((g) => g.id), 3)) {
    const st = { tags: { s1: T[0], s2: T[1], s3: T[2] }, gears: { s1: G[0], s2: G[1], s3: G[2] } };
    if (checkShafts(p, st).solved) sols.push(st);
  }
  assert.equal(sols.length, 1);
  assert.deepEqual(sols[0], { tags: { s1: 't1', s2: 't2', s3: 't3' }, gears: { s1: 'g6', s2: 'g4', s3: 'g8' } });
});

test('R2: 5/8 passt zu keiner Welle', () => {
  const p = PUZZLES.R2;
  for (const s of p.shafts) for (const g of p.gears) assert.ok(!(5 * g.factor === s.arc && 8 * g.factor === 24));
});

test('R3a: jedes Fach hat genau 3 passende Bücher, 5 Fremde', () => {
  const p = PUZZLES.R3a;
  for (const s of p.shelves) assert.equal(p.books.filter((b) => fits(b, s)).length, 3);
  assert.deepEqual(strangers(p).map((b) => b.fraction.join('/')).sort(), ['10/16', '3/5', '4/9', '5/8', '7/12']);
  for (const b of strangers(p)) assert.ok(!p.shelves.some((s) => fits(b, s)));
});

test('R3a: Fach mit falschem Buch ist nicht fertig', () => {
  const p = PUZZLES.R3a;
  assert.ok(shelfComplete(p, { b01: 'h1', b06: 'h1', b11: 'h1' }, 'h1'));
  assert.ok(!shelfComplete(p, { b01: 'h1', b06: 'h1', b10: 'h1' }, 'h1'));
  assert.ok(!shelfComplete(p, { b04: 'h3', b13: 'h3', b05: 'h3' }, 'h3'));
});

test('R3b: Losungswort STERN, Nenner verschieden, Füllbuchstaben ohne S T E R N', () => {
  const p = PUZZLES.R3a;
  assert.equal(codeWord(p), 'STERN');
  const den = strangers(p).map((b) => b.fraction[1]);
  assert.equal(new Set(den).size, den.length);
  for (const b of p.books.filter((x) => !strangers(p).includes(x))) assert.ok(!'STERN'.includes(b.letter));
  assert.ok(checkWord(p, 'stern')); assert.ok(!checkWord(p, 'ERNST')); assert.ok(!checkWord(p, 'STERNE'));
});

test('R4: Flächen 4, 4, 4, 2, 1, 1 = 16', () => {
  assert.deepEqual(ZENITH.pieces.map((x) => area(x.points)), [4, 4, 4, 2, 1, 1]);
});

const subsets = (ids) => ids.reduce((acc, id) => acc.concat(acc.map((s) => [...s, id])), [[]]).filter((s) => s.length);
test('R4a/b/c: 6, 6 und genau 1 Lösung', () => {
  const ids = ZENITH.pieces.map((x) => x.id);
  const sol = (id) => subsets(ids).filter((s) => checkTask(ZENITH, PUZZLES[id].task, s) === 'ok').map((s) => s.join(''));
  assert.deepEqual(sol('R4a').sort(), ['AD', 'AEF', 'BD', 'BEF', 'CD', 'CEF']);
  assert.deepEqual(sol('R4b').sort(), ['AE', 'AF', 'BE', 'BF', 'CE', 'CF']);
  assert.deepEqual(sol('R4c'), ['ABDEF']);
});

test('R5: unter allen Zuordnungen und Zeigerstellungen genau eine Lösung (10, 9, 42)', () => {
  const p = PUZZLES.R5; const sols = [];
  for (const P of perms(['A', 'B', 'C'], 3)) {
    const sockets = { inner: P[0], middle: P[1], outer: P[2] };
    for (let i = 0; i < 12; i++) for (let m = 0; m < 24; m++) for (let o = 0; o < 60; o++) {
      if (checkHeart(p, { sockets, pointers: { inner: i, middle: m, outer: o } }).solved) sols.push([P.join(''), i, m, o]);
    }
  }
  assert.deepEqual(sols, [['CBA', 10, 9, 42]]);
});

test('R5: Herzteile gekürzt 7/10, 3/8, 5/6', () => {
  assert.deepEqual(PUZZLES.R5.fragments.map((f) => reduce(f.fraction)), [[7, 10], [3, 8], [5, 6]]);
});
