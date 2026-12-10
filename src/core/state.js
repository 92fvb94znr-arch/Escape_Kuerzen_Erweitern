// Zentraler Spielzustand mit einfacher Benachrichtigung bei Änderungen.
import { CONFIG } from '../data/config.js';

export function createInitialState() {
  return {
    version: CONFIG.saveVersion,
    player: '',
    phase: 'title',          // title | prolog | room | preview
    room: 'e0-hall',
    visited: ['e0-hall'],
    solved: [],
    inventory: [],
    found: [],
    puzzles: { R1: { placement: { k1: null, k2: null, k3: null }, fails: 0 } },
    hints: {},               // { R1: { openedAt, revealedAt: [ts, ts, ts] } }
    clock: { startedAt: null },
    teacher: { skipped: [] },
    settings: { sound: true, reducedMotion: false, debug: false },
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
