// Erschöpfende Prüfung der programmierten Lösungskontrollen gegen eine unabhängige Wahrheit (BigInt-Kreuzprodukt).
import { PUZZLES, ZENITH } from '../../src/data/puzzles.js';
import { check as r1 } from '../../src/math/r1-mosaic.js';
import { checkShafts } from '../../src/math/r2-gears.js';
import { shelfComplete, shelvesSolved, checkWord, strangers } from '../../src/math/r3-books.js';
import { checkTask } from '../../src/math/r4-zenith.js';
import { checkHeart } from '../../src/math/r5-heart.js';
const eq = ([a, b], [c, d]) => a * d === b * c;
let n = 0, bad = 0; const report = {};
const t = (name, ok) => { n++; report[name] = report[name] || [0, 0]; report[name][0]++; if (!ok) { bad++; report[name][1]++; } };

// R1: alle Belegungen mit 0–3 Scherben (jede Scherbe höchstens einmal)
{ const P = PUZZLES.R1, ids = [null, ...P.shards.map((s) => s.id)], g = P.grid.join('');
  for (const a of ids) for (const b of ids) for (const c of ids) {
    const used = [a, b, c].filter(Boolean); if (new Set(used).size !== used.length) continue;
    const pl = { k1: a, k2: b, k3: c };
    const truth = used.length === 3 && P.keyholes.every((h) => { const col = P.shards.find((s) => s.id === pl[h.id]).color; return eq([[...g].filter((x) => x === col).length, g.length], h.fraction); });
    t('R1', r1(P, pl).solved === truth);
  } }
// R2: alle Zuordnungen (auch leer) von Etiketten und Rädern zu den Wellen
{ const P = PUZZLES.R2; const T = [null, ...P.tags.map((x) => x.id)], G = [null, ...P.gears.map((x) => x.id)];
  const combos = (L) => L.flatMap((a) => L.flatMap((b) => L.map((c) => [a, b, c]))).filter((x) => { const u = x.filter(Boolean); return new Set(u).size === u.length; });
  for (const tg of combos(T)) for (const gr of combos(G)) {
    const st = { tags: { s1: tg[0], s2: tg[1], s3: tg[2] }, gears: { s1: gr[0], s2: gr[1], s3: gr[2] } };
    const truth = P.shafts.every((s, i) => { if (!tg[i] || !gr[i]) return false; const f = P.tags.find((x) => x.id === tg[i]).fraction, k = P.gears.find((x) => x.id === gr[i]).factor; return f[0] * k === s.arc && f[1] * k === P.marks; });
    t('R2', checkShafts(P, st).solved === truth);
  } }
// R3a: jedes Buch einzeln in jedes Fach; dazu 20000 Zufallsbelegungen
{ const P = PUZZLES.R3a;
  for (const b of P.books) for (const sh of P.shelves) {
    const belonging = P.books.filter((x) => eq(x.fraction, sh.fraction)).map((x) => x.id);
    const pl = Object.fromEntries(belonging.filter((x) => x !== b.id).map((x) => [x, sh.id])); pl[b.id] = sh.id;
    t('R3a', shelfComplete(P, pl, sh.id) === eq(b.fraction, sh.fraction));
  }
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 20000; i++) {
    const pl = {}; for (const b of P.books) { const r = Math.floor(rnd() * 4); if (r) pl[b.id] = P.shelves[r - 1].id; }
    const truth = P.shelves.every((sh) => P.books.every((b) => (pl[b.id] === sh.id) === eq(b.fraction, sh.fraction)));
    t('R3a', shelvesSolved(P, pl) === truth);
  } }
// R3b: alle 26^2 Varianten der ersten beiden Buchstaben + Schreibweisen
{ const S = PUZZLES.R3a, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const x of A) for (const y of A) { const w = x + y + 'ERN'; t('R3b', checkWord(S, w) === (w === 'STERN')); }
  for (const [w, ok] of [['STERN', true], ['stern', true], ['S T E R N', true], ['STERNE', false], ['NRETS', false], ['', false], ['STER', false], ['SSTERN', false]]) t('R3b Schreibweisen', checkWord(S, w) === ok);
  t('R3b Fremde', strangers(S).map((b) => b.id).sort().join() === 'b02,b05,b07,b10,b14'); }
// R4: alle 64 Teilmengen für jede Aufgabe
{ const area = (p) => Math.abs(p.reduce((s, [x1, y1], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x1 * y2 - x2 * y1; }, 0)) / 2;
  for (const id of ['R4a', 'R4b', 'R4c']) { const T = PUZZLES[id].task;
    for (let m = 0; m < 64; m++) {
      const lit = ZENITH.pieces.filter((_, i) => m & (1 << i)).map((p) => p.id);
      const a = ZENITH.pieces.filter((p) => lit.includes(p.id)).reduce((s, p) => s + area(p.points), 0);
      const truth = eq([a, 16], T.target) && !T.dark.some((d) => lit.includes(d));
      t(id, (checkTask(ZENITH, T, lit) === 'ok') === truth);
      if (!truth) { const r = checkTask(ZENITH, T, lit); const exp = T.dark.some((d) => lit.includes(d)) ? 'dark' : a * T.target[1] < 16 * T.target[0] ? 'more' : 'less'; t(id + ' Rückmeldung', r === exp); }
    } } }
// R5: alle Zuordnungen der Herzteile und alle Zeigerstellungen (6 × 12 × 24 × 60)
{ const P = PUZZLES.R5, F = P.fragments.map((f) => f.id);
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const pm of perms) for (let i = 0; i < 12; i++) for (let j = 0; j < 24; j++) for (let k = 0; k < 60; k++) {
    const sockets = { inner: F[pm[0]], middle: F[pm[1]], outer: F[pm[2]] }, pointers = { inner: i, middle: j, outer: k };
    const truth = P.rings.every((r) => { const f = P.fragments.find((x) => x.id === sockets[r.id]).fraction; return f[0] * r.marks === pointers[r.id] * f[1]; });
    t('R5', checkHeart(P, { sockets, pointers }).solved === truth);
  } }
for (const [k, [c, b]] of Object.entries(report)) console.log(`${b ? 'FEHL' : 'OK  '} ${k}: ${c} Fälle${b ? `, ${b} falsch` : ''}`);
console.log(bad ? `${bad} ABWEICHUNGEN` : `ALLE ${n} FÄLLE KORREKT`);
