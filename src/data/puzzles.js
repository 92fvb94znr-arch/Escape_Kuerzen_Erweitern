// Rätseldaten (aus dem freigegebenen Rätseldokument). Nur Zahlen und Objekte, keine Lösungen.
// Die Lösungen berechnet src/math/… aus diesen Daten; die Tests in tests/ prüfen Eindeutigkeit.
// "type" bestimmt die Oberfläche (src/ui/puzzles/index.js).

export const PUZZLES = {
  R1: {
    id: 'R1', note: { text: 'note.r1', voice: 'ida_12_tuer' }, type: 'mosaic-door', room: 'e0-hall', closeup: 'c7-door',
    grid: ['YBRY', 'BYYR', 'RBYB'],               // 3 Reihen × 4 Spalten, R rot, B blau, Y gelb
    keyholes: [{ id: 'k1', fraction: [1, 4] }, { id: 'k2', fraction: [1, 3] }, { id: 'k3', fraction: [5, 12] }],
    shards: [{ id: 'red', color: 'R' }, { id: 'blue', color: 'B' }, { id: 'yellow', color: 'Y' }],
    lockSeconds: [10, 20, 30],
    hints: ['r1.hint1', 'r1.hint2', 'r1.hint3'],
    initialState: { placement: { k1: null, k2: null, k3: null } },
    onSolve: { exit: 'e0-to-e1' },
  },

  R2: {
    id: 'R2', note: { text: 'note.r2', voice: 'ida_13_wellen' }, type: 'gear-shafts', room: 'e1-gears', closeup: 'c8-shafts',
    marks: 24,
    shafts: [{ id: 's1', name: 'I', arc: 18 }, { id: 's2', name: 'II', arc: 20 }, { id: 's3', name: 'III', arc: 16 }],
    tags: [{ id: 't1', fraction: [3, 4] }, { id: 't2', fraction: [5, 6] }, { id: 't3', fraction: [2, 3] }, { id: 't4', fraction: [5, 8] }],
    gears: [{ id: 'g2', factor: 2 }, { id: 'g3', factor: 3 }, { id: 'g4', factor: 4 }, { id: 'g6', factor: 6 }, { id: 'g8', factor: 8 }],
    lockSeconds: [10, 20, 30],
    hints: ['r2.hint1', 'r2.hint2', 'r2.hint3'],
    initialState: { tags: { s1: null, s2: null, s3: null }, gears: { s1: null, s2: null, s3: null }, checked: false },
    onSolve: { grant: 'fragmentA', exit: 'e1-to-e2' },
  },

  R3a: {
    id: 'R3a', note: { text: 'note.r3a', voice: 'ida_02_regal' }, type: 'bookshelf', room: 'e2-library', closeup: 'c9-shelf',
    shelves: [{ id: 'h1', fraction: [1, 2] }, { id: 'h2', fraction: [2, 3] }, { id: 'h3', fraction: [3, 4] }],
    books: [
      { id: 'b01', fraction: [4, 8], letter: 'A', look: 0 },  { id: 'b02', fraction: [3, 5], letter: 'S', look: 1 },
      { id: 'b03', fraction: [6, 9], letter: 'G', look: 2 },  { id: 'b04', fraction: [9, 12], letter: 'M', look: 3 },
      { id: 'b05', fraction: [7, 12], letter: 'R', look: 4 }, { id: 'b06', fraction: [5, 10], letter: 'B', look: 2 },
      { id: 'b07', fraction: [5, 8], letter: 'T', look: 0 },  { id: 'b08', fraction: [8, 12], letter: 'H', look: 3 },
      { id: 'b09', fraction: [12, 16], letter: 'O', look: 1 },{ id: 'b10', fraction: [4, 9], letter: 'E', look: 4 },
      { id: 'b11', fraction: [7, 14], letter: 'D', look: 3 }, { id: 'b12', fraction: [10, 15], letter: 'K', look: 0 },
      { id: 'b13', fraction: [6, 8], letter: 'L', look: 2 },  { id: 'b14', fraction: [10, 16], letter: 'N', look: 1 },
    ],
    hints: ['r3a.hint1', 'r3a.hint2', 'r3a.hint3'],
    initialState: { placement: {} },        // { bookId: shelfId }
    onSolve: { stay: true },                // in der Nahansicht bleiben: die Fremden leuchten
  },

  R3b: {
    id: 'R3b', note: { text: 'note.r3a', voice: 'ida_02_regal' }, type: 'letter-rings', room: 'e2-library', closeup: 'c11-trapdoor',
    source: 'R3a',                           // Losungswort aus den Fremden von R3a
    rings: 5,
    hints: ['r3b.hint1', 'r3b.hint2', 'r3b.hint3'],
    initialState: { letters: [0, 0, 0, 0, 0], lectern: {} },
    onSolve: { grant: 'fragmentB', exit: 'e2-to-e3' },
  },

  R4a: {
    id: 'R4a', note: { text: 'note.r4', voice: 'ida_14_kuppel' }, type: 'zenith', room: 'e3-observatory', closeup: 'c12-zenith', task: { target: [3, 8], dark: [] },
    lockSeconds: [5], hints: ['r4.hint1', 'r4.hint2', 'r4a.hint3'], initialState: { lit: [] }, onSolve: {},
  },
  R4b: {
    id: 'R4b', note: { title: 'note.r4b.title', text: 'r4.task.R4b' }, type: 'zenith', room: 'e3-observatory', closeup: 'c12-zenith', task: { target: [5, 16], dark: [] },
    lockSeconds: [5], hints: ['r4.hint1', 'r4.hint2', 'r4b.hint3'], initialState: { lit: [] }, onSolve: {},
  },
  R4c: {
    id: 'R4c', note: { title: 'note.r4c.title', text: 'r4.task.R4c' }, type: 'zenith', room: 'e3-observatory', closeup: 'c12-zenith', task: { target: [3, 4], dark: ['C'] },
    lockSeconds: [5], hints: ['r4.hint1', 'r4.hint2', 'r4c.hint3'], initialState: { lit: [] },
    onSolve: { grant: 'fragmentC', exit: 'e3-to-e4' },
  },

  R5: {
    id: 'R5', note: { text: 'note.r5', voice: 'ida_03_herz' }, type: 'heart', room: 'e4-heart', closeup: 'c13-heart',
    rings: [{ id: 'inner', marks: 12, long: 3 }, { id: 'middle', marks: 24, long: 6 }, { id: 'outer', marks: 60, long: 5 }],
    fragments: [{ id: 'A', item: 'fragmentA', fraction: [14, 20] }, { id: 'B', item: 'fragmentB', fraction: [6, 16] }, { id: 'C', item: 'fragmentC', fraction: [10, 12] }],
    countFeedbackAfter: 2,
    lockSeconds: [5],
    hints: ['r5.hint1', 'r5.hint2', 'r5.hint3'],
    initialState: { sockets: { inner: null, middle: null, outer: null }, pointers: { inner: 0, middle: 0, outer: 0 } },
    onSolve: { finale: true },
  },
};

// Geometrie des Zenitfensters (Seitenlänge 4 Einheiten = 16 Einheitsquadrate), aus dem Rätseldokument
export const ZENITH = {
  side: 4,
  pieces: [
    { id: 'A', points: [[0, 0], [2, 0], [2, 4]] },
    { id: 'B', points: [[0, 0], [2, 4], [0, 4]] },
    { id: 'C', points: [[2, 0], [4, 0], [4, 2], [2, 2]] },
    { id: 'D', points: [[2, 2], [4, 2], [4, 3], [2, 3]] },
    { id: 'E', points: [[2, 3], [3, 3], [3, 4], [2, 4]] },
    { id: 'F', points: [[3, 3], [4, 3], [4, 4], [3, 4]] },
  ],
};
