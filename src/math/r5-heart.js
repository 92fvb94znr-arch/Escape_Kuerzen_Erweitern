// R5 – Uhrwerk-Herz: Jedes Herzteil an den Ring, auf den es sich ganzzahlig erweitern lässt.

/** Steht ein Ring richtig? Herzteil-Anteil × Strichzahl muss ganzzahlig sein und der Zeigerstellung entsprechen */
export function ringCorrect(fraction, marks, pointer) {
  if (!fraction) return false;
  const [n, d] = fraction;
  if ((n * marks) % d !== 0) return false;
  return (n * marks) / d === pointer;
}

/** state = { sockets: { inner: 'A', … }, pointers: { inner: 10, … } } */
export function checkHeart(puzzle, state) {
  const frac = Object.fromEntries(puzzle.fragments.map((f) => [f.id, f.fraction]));
  const rings = puzzle.rings.map((r) => ({ id: r.id, correct: ringCorrect(frac[state.sockets[r.id]], r.marks, state.pointers[r.id]) }));
  const complete = puzzle.rings.every((r) => state.sockets[r.id]);
  return { rings, complete, correctCount: rings.filter((r) => r.correct).length, solved: rings.every((r) => r.correct) };
}
