// Exakte Bruchrechnung mit natürlichen Zahlen (keine Gleitkommazahlen).

/** Größter gemeinsamer Teiler */
export function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Vollständig gekürzter Bruch als [Zähler, Nenner] */
export function reduce([n, d]) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d <= 0) throw new Error(`Ungültiger Bruch ${n}/${d}`);
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
}

/** Gleichwertigkeit zweier Brüche (über Kreuzprodukt, ohne Rundung) */
export function equals([a, b], [c, d]) {
  return a * d === b * c;
}

/** Erweitern mit k: Zähler und Nenner werden mit derselben Zahl multipliziert */
export function expand([n, d], k) {
  return [n * k, d * k];
}

const NAMES = { 2: 'Halbe', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 12: 'Zwölftel', 16: 'Sechzehntel', 20: 'Zwanzigstel', 24: 'Vierundzwanzigstel', 60: 'Sechzigstel' };

/** Gesprochene Form für Screenreader, z. B. „5 Zwölftel“ */
export function spoken([n, d]) {
  return NAMES[d] ? `${n} ${NAMES[d]}` : `${n} von ${d}`;
}
