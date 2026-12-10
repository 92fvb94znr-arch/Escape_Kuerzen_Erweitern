// Rätseldaten. Nur Zahlen und Objekte, keine Lösungen.
// Die Lösung wird von src/math/… aus diesen Daten berechnet.
// "type" bestimmt, welche Oberfläche das Rätsel zeigt (siehe src/ui/puzzles/index.js).

export const PUZZLES = {
  R1: {
    id: 'R1',
    type: 'mosaic-door',
    room: 'e0-hall',
    closeup: 'c7-door',
    requires: { has: 'notebook' },
    // Mosaikfenster: 3 Reihen × 4 Spalten, R = rot, B = blau, Y = gelb
    grid: ['YBRY', 'BYYR', 'RBYB'],
    keyholes: [
      { id: 'k1', fraction: [1, 4] },
      { id: 'k2', fraction: [1, 3] },
      { id: 'k3', fraction: [5, 12] },
    ],
    shards: [
      { id: 'red', color: 'R' },
      { id: 'blue', color: 'B' },
      { id: 'yellow', color: 'Y' },
    ],
    lockSeconds: [10, 20, 30],   // Sperrzeit nach dem 1., 2., 3. und jedem weiteren Fehlversuch
    hints: ['r1.hint1', 'r1.hint2', 'r1.hint3'],
    initialState: { placement: { k1: null, k2: null, k3: null } },
    onSolve: { exit: 'e0-to-e1' },
  },
};
