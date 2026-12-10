// Zusammenhänge zwischen Daten, Texten, Bildern und Oberflächen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PUZZLES } from '../src/data/puzzles.js';
import { ROOMS, CLOSEUPS } from '../src/data/rooms.js';
import { HEART_SLOTS, MEMORIES } from '../src/data/items.js';
import { TEXTS } from '../src/data/texts.de.js';
import { IMAGES } from '../src/core/assets.js';

test('jedes Rätsel hat eine Oberfläche, Hinweise und Texte', () => {
  const registry = fs.readFileSync('src/ui/puzzles/index.js', 'utf8');
  for (const p of Object.values(PUZZLES)) {
    assert.match(registry, new RegExp(`'?${p.type}'?:`), `Oberfläche für ${p.type}`);
    assert.ok(CLOSEUPS[p.closeup].puzzles.includes(p.id), `${p.id} in ${p.closeup}`);
    for (const k of p.hints) assert.ok(TEXTS[k], `Hinweistext ${k}`);
  }
});

test('Nahansichten verweisen auf vorhandene Rätsel und Bilder', () => {
  for (const cu of Object.values(CLOSEUPS)) {
    for (const id of cu.puzzles) assert.ok(PUZZLES[id], `${cu.id}: ${id}`);
    assert.ok(fs.existsSync(cu.background), cu.background);
    assert.ok(['cover', 'safe'].includes(cu.fit), `${cu.id}: fit`);
  }
});

test('Herzteile: jedes Teil wird genau einmal vergeben und in R5 gebraucht', () => {
  const grants = Object.values(PUZZLES).map((p) => p.onSolve?.grant).filter(Boolean);
  assert.deepEqual([...grants].sort(), HEART_SLOTS.map((s) => s.id).sort());
  for (const f of PUZZLES.R5.fragments) {
    const slot = HEART_SLOTS.find((s) => s.key === f.id);
    assert.equal(slot.id, f.item);
    assert.deepEqual(slot.counts, f.fraction, `Grafik von ${f.id} zeigt denselben Anteil wie das Rätsel`);
  }
});

test('fünf Erinnerungen, jede genau einmal versteckt', () => {
  const secrets = Object.values(ROOMS).flatMap((r) => r.hotspots).filter((h) => h.action.type === 'secret').map((h) => h.action.memory);
  assert.deepEqual(secrets.sort(), MEMORIES.map((m) => m.id).sort());
});

test('alle vorgeladenen und verwendeten Bilder existieren', () => {
  for (const src of IMAGES) assert.ok(fs.existsSync(src), src);
  const code = fs.readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync('src/' + f, 'utf8')).join('\n');
  for (const m of code.matchAll(/assets\/img\/[\w\-/.]+\.webp/g)) assert.ok(fs.existsSync(m[0]), m[0]);
});

test('Offline-Liste ist aktuell (sonst: node tools/build-sw.mjs)', () => {
  const sw = fs.readFileSync('sw.js', 'utf8');
  for (const f of ['index.html', ...IMAGES, 'src/main.js', 'src/ui/ending.js']) assert.ok(sw.includes(`"${f}"`), f);
});
