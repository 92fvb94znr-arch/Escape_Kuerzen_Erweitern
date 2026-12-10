// Gestufte Hinweise: Stufe 1 sofort, jede weitere frühestens 90 s nach der vorigen.
import { CONFIG } from '../data/config.js';
import { PUZZLES } from '../data/puzzles.js';

export function openPuzzle(state, id) {
  state.hints[id] ||= { openedAt: Date.now(), revealedAt: [] };
}

/** Status für das Notizbuch: aufgedeckte Texte, ob die nächste Stufe bereitsteht und wann */
export function hintStatus(state, id, now = Date.now()) {
  const p = PUZZLES[id];
  const h = state.hints[id];
  if (!p || !h) return null;
  const level = h.revealedAt.length;
  const max = p.hints.length;
  let readyAt = null;
  if (level < max) readyAt = level === 0 ? h.openedAt : h.revealedAt[level - 1] + CONFIG.hints.delayBetweenLevelsMs;
  return { revealed: p.hints.slice(0, level), level, max, ready: level < max && now >= readyAt, readyAt };
}

export function revealNext(state, id, now = Date.now()) {
  const st = hintStatus(state, id, now);
  if (!st || !st.ready) return false;
  state.hints[id].revealedAt.push(now);
  return true;
}

export const hintsUsed = (state) => Object.values(state.hints).reduce((n, h) => n + h.revealedAt.length, 0);
