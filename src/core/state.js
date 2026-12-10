// Zentraler Spielzustand mit einfacher Benachrichtigung bei Änderungen.
import { CONFIG } from '../data/config.js';
import { PUZZLES } from '../data/puzzles.js';

/** Tiefe Kopie über JSON (funktioniert auch in älteren Safari-Versionen ohne structuredClone) */
export const clone = (o) => JSON.parse(JSON.stringify(o));

export function createInitialState() {
  const puzzles = {};
  for (const p of Object.values(PUZZLES)) puzzles[p.id] = { ...clone(p.initialState || {}), fails: 0, lockUntil: 0, wrong: [] };
  return {
    version: CONFIG.saveVersion,
    player: '',
    phase: 'title',          // title | prolog | room | finale | epilog | certificate
    room: 'e0-hall',
    visited: ['e0-hall'],
    solved: [],
    inventory: [],
    found: [],
    used: [],                // bereits benutzte Hotspots (sie funkeln nicht mehr)
    puzzles,
    hints: {},               // { R1: { openedAt, revealedAt: [ts, ts, ts] } }
    clock: { startedAt: null, finishedAt: null },
    teacher: { skipped: [] },
    settings: { sound: true, music: true, reducedMotion: false, debug: false },
    flags: { prologDone: false, overtimeShown: false, tipShown: false },
  };
}

const listeners = new Set();
export const store = {
  state: createInitialState(),
  /** Ändert den Zustand über eine Funktion und benachrichtigt alle Beobachter */
  update(fn, reason = '') {
    fn(this.state);
    for (const l of listeners) l(this.state, reason);
  },
  replace(newState) {
    this.state = newState;
    for (const l of listeners) l(this.state, 'replace');
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

export const has = (s, item) => s.inventory.includes(item);
export const isSolved = (s, id) => s.solved.includes(id);
