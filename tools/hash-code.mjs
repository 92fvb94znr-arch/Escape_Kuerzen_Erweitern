// Erzeugt die Prüfsumme für einen neuen Lehrkraft-Code.
// Aufruf: node tools/hash-code.mjs 4711   → Ergebnis in src/data/config.js bei teacherCodeHash eintragen.
const code = process.argv[2];
if (!code) { console.error('Bitte Code angeben: node tools/hash-code.mjs <code>'); process.exit(1); }
let h = 0x811c9dc5;
for (const c of 'mitternachtswerk:' + code) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
console.log(h.toString(16));
