// R2 – Zahnradkammer: Etikett erweitert mit Radfaktor muss genau den goldenen Bogen ergeben.
import { expand } from './fraction.js';

/** Ergebnis einer Welle: Etikett erweitert mit dem Faktor des Rades, z. B. 3/4 mit 6 → [18, 24] */
export const shaftResult = (fraction, factor) => expand(fraction, factor);

/**
 * Prüft alle Wellen. state = { tags: { s1: 't1', … }, gears: { s1: 'g6', … } }
 * Ergebnis je Welle: { complete, correct, result }
 */
export function checkShafts(puzzle, state) {
  const tag = Object.fromEntries(puzzle.tags.map((t) => [t.id, t.fraction]));
  const gear = Object.fromEntries(puzzle.gears.map((g) => [g.id, g.factor]));
  const shafts = puzzle.shafts.map((s) => {
    const t = state.tags[s.id], g = state.gears[s.id];
    if (!t || !g) return { id: s.id, complete: false, correct: false, result: null };
    const result = shaftResult(tag[t], gear[g]);
    return { id: s.id, complete: true, correct: result[0] === s.arc && result[1] === puzzle.marks, result };
  });
  return { shafts, complete: shafts.every((x) => x.complete), solved: shafts.every((x) => x.correct) };
}
