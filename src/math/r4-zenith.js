// R4 – Sternwarte: Flächenanteile ungleich großer Glasstücke im quadratischen Zenitfenster.
import { equals } from './fraction.js';

/** Fläche eines Polygons (Eckpunkte in Gittereinheiten) nach der Gaußschen Trapezformel */
export function area(points) {
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

export const totalArea = (puzzle) => puzzle.side * puzzle.side;

/** Leuchtender Anteil als Bruch [Fläche, Gesamtfläche] */
export function litShare(puzzle, lit) {
  const a = puzzle.pieces.filter((p) => lit.includes(p.id)).reduce((s, p) => s + area(p.points), 0);
  return [a, totalArea(puzzle)];
}

/**
 * Prüft eine Aufgabe { target: [n, d], dark: ['C'] }.
 * Ergebnis: 'ok' | 'more' (zu wenig Licht) | 'less' (zu viel Licht) | 'dark' (verbotenes Stück leuchtet)
 */
export function checkTask(puzzle, task, lit) {
  if ((task.dark || []).some((id) => lit.includes(id))) return 'dark';
  const share = litShare(puzzle, lit);
  if (equals(share, task.target)) return 'ok';
  return share[0] * task.target[1] < task.target[0] * share[1] ? 'more' : 'less';
}
