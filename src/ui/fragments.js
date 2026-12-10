// Herzteile als exakte Vektorgrafik: Die Anzahl der Zähne, Fliesen und Sterne ist garantiert richtig.
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (vb, label) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', vb); s.setAttribute('class', 'fragment-svg'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', label);
  return s;
};

/** Zahnrad mit `total` Zähnen, davon `marked` golden (zusammenhängend) */
function gear(marked, total) {
  const s = svgEl('-110 -110 220 220', `Zahnrad mit ${total} Zähnen, davon ${marked} golden`);
  let teeth = '';
  for (let i = 0; i < total; i++) {
    const a = (i / total) * 360;
    const gold = i < marked;
    teeth += `<path transform="rotate(${a})" d="M-7 -78 L-5.5 -100 L5.5 -100 L7 -78 Z" fill="${gold ? 'url(#fg-gold)' : '#4a3b2c'}" stroke="${gold ? '#7a5418' : '#2a2018'}" stroke-width="1.5"/>`;
  }
  s.innerHTML = `<defs><radialGradient id="fg-gold" cx=".4" cy=".3"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e2b24a"/><stop offset="1" stop-color="#9a6a1c"/></radialGradient>
    <radialGradient id="fg-body" cx=".4" cy=".35"><stop offset="0" stop-color="#8a7356"/><stop offset="1" stop-color="#3b2f22"/></radialGradient></defs>
    ${teeth}<circle r="80" fill="url(#fg-body)" stroke="#2a2018" stroke-width="2"/><circle r="56" fill="none" stroke="#2a2018" stroke-width="2" opacity=".6"/><circle r="20" fill="#1a130c"/>`;
  return s;
}

/** 4 × 4 Fliesen, davon `marked` blau gestreift */
function tiles(marked, total) {
  const n = Math.round(Math.sqrt(total));
  const blue = new Set([1, 4, 6, 11, 13, 15].slice(0, marked));
  const s = svgEl('0 0 200 200', `Fliesenmuster mit ${total} gleich großen Fliesen, davon ${marked} blau`);
  const size = 200 / n;
  let cells = '';
  for (let i = 0; i < total; i++) {
    const x = (i % n) * size, y = Math.floor(i / n) * size;
    cells += `<rect x="${x + 3}" y="${y + 3}" width="${size - 6}" height="${size - 6}" rx="3" fill="${blue.has(i) ? 'url(#fb-blue)' : '#efe3c4'}" stroke="#6a4a24" stroke-width="2"/>`;
  }
  s.innerHTML = `<defs><pattern id="fb-blue" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#2f5e9e"/><rect width="4" height="12" fill="#cfe0ff" opacity=".6"/></pattern></defs>
    <rect width="200" height="200" rx="6" fill="#d9c49a"/>${cells}`;
  return s;
}

/** Sternbild aus `total` Sternen, davon `marked` leuchtend */
function stars(marked, total) {
  const pos = [[30, 40], [70, 25], [112, 48], [160, 30], [182, 78], [140, 100], [96, 92], [52, 110], [28, 160], [80, 168], [128, 150], [172, 170]].slice(0, total);
  const s = svgEl('0 0 210 200', `Sternbild aus ${total} Sternen, davon ${marked} leuchtend`);
  const lines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 5]];
  const star = (x, y, on) => `<path transform="translate(${x} ${y})" d="M0 -13 L3.6 -4 L13 -4 L5.5 2 L8.5 12 L0 6 L-8.5 12 L-5.5 2 L-13 -4 L-3.6 -4 Z" fill="${on ? '#ffe9a8' : '#3c4766'}" stroke="${on ? '#fff8dc' : '#566088'}" stroke-width="1" ${on ? 'filter="url(#fs-glow)"' : ''}/>`;
  s.innerHTML = `<defs><filter id="fs-glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="210" height="200" rx="8" fill="#141d36"/>
    ${lines.map(([a, b]) => `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="#7d8fbf" stroke-width="1" opacity=".35"/>`).join('')}
    ${pos.map(([x, y], i) => star(x, y, i < marked)).join('')}`;
  return s;
}

export function fragmentSvg(slot) {
  const [m, t] = slot.counts;
  if (slot.kind === 'gear') return gear(m, t);
  if (slot.kind === 'tiles') return tiles(m, t);
  return stars(m, t);
}
