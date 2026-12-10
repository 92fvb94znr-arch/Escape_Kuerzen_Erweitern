// Mosaikfenster als exakte Vektorgrafik: alle Scheiben gleich groß, Farben zusätzlich mit Mustern.
const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

export function mosaicSvg(grid, { w, h, lead = 6 }) {
  const id = ++uid;
  const rows = grid.length, cols = grid[0].length;
  const pw = (w - lead) / cols, ph = (h - lead) / rows;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('class', 'mosaic');
  svg.setAttribute('role', 'img');
  const counts = { R: 0, B: 0, Y: 0 };
  for (const c of grid.join('')) counts[c]++;
  svg.setAttribute('aria-label', `Mosaikfenster mit ${rows * cols} gleich großen Scheiben: ${counts.R} rot, ${counts.B} blau, ${counts.Y} gelb`);
  const defs = `
    <defs>
      <linearGradient id="g-r${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2574c"/><stop offset="1" stop-color="#9e2a22"/></linearGradient>
      <linearGradient id="g-b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8fd6"/><stop offset="1" stop-color="#2a4f8c"/></linearGradient>
      <linearGradient id="g-y${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d9a92e"/></linearGradient>
      <pattern id="p-r${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="url(#g-r${id})"/><circle cx="9" cy="9" r="3.4" fill="#ffd2c8" opacity=".75"/></pattern>
      <pattern id="p-b${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="url(#g-b${id})"/><rect width="4.5" height="14" fill="#cfe1ff" opacity=".55"/></pattern>
    </defs>`;
  const fills = { R: `url(#p-r${id})`, B: `url(#p-b${id})`, Y: `url(#g-y${id})` };
  let panes = '';
  grid.forEach((row, r) => [...row].forEach((c, k) => {
    const x = lead + k * pw, y = lead + r * ph;
    panes += `<rect class="pane" data-i="${r * cols + k}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(pw - lead).toFixed(1)}" height="${(ph - lead).toFixed(1)}" rx="2" fill="${fills[c]}"/>`;
  }));
  svg.innerHTML = defs + `<rect width="${w}" height="${h}" fill="#1c130c"/>` + panes +
    `<rect width="${w}" height="${h}" fill="url(#g-y${id})" class="mosaic-glow" opacity="0"/>`;
  return svg;
}

/** Lässt die Scheiben nacheinander aufleuchten */
export async function lightUp(svg, onPane) {
  const panes = [...svg.querySelectorAll('.pane')];
  for (const p of panes) { p.classList.add('lit'); onPane?.(); await new Promise((r) => setTimeout(r, 90)); }
  svg.classList.add('all-lit');
}
