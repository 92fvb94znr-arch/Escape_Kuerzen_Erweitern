// R3 – Bibliothek: Bücher gleichen Werts ins passende Fach, die Fremden ergeben das Losungswort.
import { equals } from './fraction.js';

export const fits = (book, shelf) => equals(book.fraction, shelf.fraction);

/** Ein Fach ist fertig, wenn genau die Bücher darin stehen, die zu seinem Anteil passen */
export function shelfComplete(puzzle, placement, shelfId) {
  const shelf = puzzle.shelves.find((s) => s.id === shelfId);
  const inside = puzzle.books.filter((b) => placement[b.id] === shelfId);
  const belonging = puzzle.books.filter((b) => fits(b, shelf));
  return inside.length === belonging.length && inside.every((b) => fits(b, shelf));
}

export const shelvesSolved = (puzzle, placement) => puzzle.shelves.every((s) => shelfComplete(puzzle, placement, s.id));

/** Bücher, die in kein Fach passen */
export const strangers = (puzzle) => puzzle.books.filter((b) => !puzzle.shelves.some((s) => fits(b, s)));

/** Losungswort: Fremde nach Nennern geordnet (vom kleinsten zum größten) */
export function codeWord(puzzle) {
  const list = [...strangers(puzzle)].sort((a, b) => a.fraction[1] - b.fraction[1]);
  return list.map((b) => b.letter).join('');
}

/** Eingabe prüfen: nur Buchstaben, Groß-/Kleinschreibung egal */
export function checkWord(puzzle, word) {
  const clean = String(word || '').toUpperCase().replace(/[^A-ZÄÖÜ]/g, '');
  return clean.length === codeWord(puzzle).length && clean === codeWord(puzzle);
}
