// Prüft, ob die Spieldaten zueinander passen (keine toten Verweise).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS, CLOSEUPS } from '../src/data/rooms.js';
import { PUZZLES } from '../src/data/puzzles.js';
import { TEXTS } from '../src/data/texts.de.js';
import { MEMORIES } from '../src/data/items.js';

test('Jeder Hotspot verweist auf vorhandene Ziele und Texte', () => {
  for (const room of Object.values(ROOMS)) for (const hs of room.hotspots) {
    const a = hs.action;
    for (const k of ['text', 'lockedText', 'openText', 'emptyText', 'title']) if (a[k]) assert.ok(a[k] in TEXTS, `${hs.id}: Text ${a[k]} fehlt`);
    if (a.closeup) assert.ok(CLOSEUPS[a.closeup], `${hs.id}: Nahansicht ${a.closeup} fehlt`);
    if (a.puzzle) assert.ok(PUZZLES[a.puzzle], `${hs.id}: Rätsel ${a.puzzle} fehlt`);
    if (a.exit) assert.ok(room.exits?.[a.exit], `${hs.id}: Ausgang ${a.exit} fehlt`);
    if (a.memory) assert.ok(MEMORIES.some((m) => m.id === a.memory), `${hs.id}: Erinnerung ${a.memory} fehlt`);
  }
});

test('Ausgänge führen in vorhandene Räume, Rätsel liegen in vorhandenen Räumen', () => {
  for (const room of Object.values(ROOMS)) for (const ex of Object.values(room.exits || {})) {
    assert.ok(ROOMS[ex.to]); assert.ok(ex.label in TEXTS);
  }
  for (const p of Object.values(PUZZLES)) {
    assert.ok(ROOMS[p.room]); assert.ok(CLOSEUPS[p.closeup]);
    for (const h of p.hints) assert.ok(h in TEXTS, `Hinweis ${h} fehlt`);
    if (p.onSolve?.exit) assert.ok(ROOMS[p.room].exits[p.onSolve.exit]);
  }
});

test('Alle bedienbaren Hotspots liegen im sicheren Bereich (x 240–1680)', () => {
  for (const room of Object.values(ROOMS)) for (const hs of room.hotspots) {
    assert.ok(hs.shape.x >= 240 && hs.shape.x + hs.shape.w <= 1680, `${hs.id} ragt aus dem sicheren Bereich`);
  }
});
