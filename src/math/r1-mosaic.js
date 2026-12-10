// R1 – Mosaiktür: Prüflogik ohne gespeicherte Lösung.
import { equals } from './fraction.js';

/** Anteil jeder Farbe am Fenster, ungekürzt, z. B. { R: [3, 12], … } */
export function colorShares(grid) {
  const cells = grid.join('');
  const total = cells.length;
  const shares = {};
  for (const c of cells) shares[c] = shares[c] || [0, total];
  for (const c of cells) shares[c][0]++;
  return shares;
}

/**
 * Prüft eine Belegung { keyholeId: shardId | null }.
 * Ergebnis: { complete, solved, correct: Set der richtig belegten Schlüssellöcher }
 * Die Menge „correct“ wird dem Kind nicht angezeigt (nur für Tests und Lehrkraft-Protokoll).
 */
export function check(puzzle, placement) {
  const shares = colorShares(puzzle.grid);
  const shardColor = Object.fromEntries(puzzle.shards.map((s) => [s.id, s.color]));
  const correct = new Set();
  let complete = true;
  for (const hole of puzzle.keyholes) {
    const shard = placement[hole.id];
    if (!shard) { complete = false; continue; }
    if (equals(shares[shardColor[shard]], hole.fraction)) correct.add(hole.id);
  }
  return { complete, solved: complete && correct.size === puzzle.keyholes.length, correct };
}

/** Alle Belegungen, die das Rätsel lösen (für die Eindeutigkeitsprüfung in den Tests) */
export function allSolutions(puzzle) {
  const ids = puzzle.shards.map((s) => s.id);
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  return perms(ids)
    .map((p) => Object.fromEntries(puzzle.keyholes.map((h, i) => [h.id, p[i]])))
    .filter((pl) => check(puzzle, pl).solved);
}
