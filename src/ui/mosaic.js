// Mosaikfenster als exakte Vektorgrafik: alle Scheiben gleich groß, Farben zusätzlich mit Mustern.
// Glasstruktur, Lichtschlieren und leichte Helligkeitsunterschiede lassen es zum gemalten Bild passen,
// ohne die Größe der Scheiben zu verändern.
let uid = 0;

export function mosaicSvg(grid, { w, h, lead = 6 }) {
  const id = ++uid;
  const rows = grid.length, cols = grid[0].length;
  const pw = (w - lead) / cols, ph = (h - lead) / rows;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('class', 'mosaic');
  svg.setAttribute('role', 'img');
  const counts = { R: 0, B: 0, Y: 0 };
  for (const c of grid.join('')) counts[c]++;
  svg.setAttribute('aria-label', `Mosaikfenster mit ${rows * cols} gleich großen Scheiben: ${counts.R} rot, ${counts.B} blau, ${counts.Y} gelb`);
  const scale = Math.max(0.35, w / 700);
  const defs = `
    <defs>
      <linearGradient id="g-r${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#d4574a"/><stop offset=".55" stop-color="#a8352b"/><stop offset="1" stop-color="#7d241d"/></linearGradient>
      <linearGradient id="g-b${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#5d8bc8"/><stop offset=".55" stop-color="#365f9e"/><stop offset="1" stop-color="#24426f"/></linearGradient>
      <linearGradient id="g-y${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#f6d878"/><stop offset=".55" stop-color="#ddb045"/><stop offset="1" stop-color="#b9852a"/></linearGradient>
      <pattern id="p-r${id}" width="${18 * scale}" height="${18 * scale}" patternUnits="userSpaceOnUse"><rect width="${18 * scale}" height="${18 * scale}" fill="url(#g-r${id})"/><circle cx="${9 * scale}" cy="${9 * scale}" r="${3.4 * scale}" fill="#ffd8cc" opacity=".62"/></pattern>
      <pattern id="p-b${id}" width="${14 * scale}" height="${14 * scale}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${14 * scale}" height="${14 * scale}" fill="url(#g-b${id})"/><rect width="${4.5 * scale}" height="${14 * scale}" fill="#d6e6ff" opacity=".45"/></pattern>
      <filter id="glass${id}" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="${0.035 / scale} ${0.09 / scale}" numOctaves="3" seed="${id + 7}"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  0 0 0 .55 -.18"/>
      </filter>
      <linearGradient id="streak${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff8e0" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff8e0" stop-opacity=".12"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>`;
  const fills = { R: `url(#p-r${id})`, B: `url(#p-b${id})`, Y: `url(#g-y${id})` };
  let panes = '';
  grid.forEach((row, r) => [...row].forEach((c, k) => {
    const x = lead + k * pw, y = lead + r * ph, i = r * cols + k;
    const tint = [0.94, 1, 0.97, 1.03, 0.96, 1.01][i % 6]; // leichte Unregelmäßigkeit wie bei echtem Glas
    panes += `<rect class="pane" data-i="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(pw - lead).toFixed(1)}" height="${(ph - lead).toFixed(1)}" rx="${2 * scale}" fill="${fills[c]}" style="--tint:${tint}"/>`;
  }));
  // Bleiruten mit Lichtkante
  let leadLines = '';
  for (let k = 0; k <= cols; k++) { const x = lead / 2 + k * pw; leadLines += `<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`; }
  for (let r = 0; r <= rows; r++) { const y = lead / 2 + r * ph; leadLines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`; }
  svg.innerHTML = defs + `<rect width="${w}" height="${h}" fill="#1c130c"/>` + panes +
    `<rect width="${w}" height="${h}" filter="url(#glass${id})" class="mosaic-texture" style="mix-blend-mode:soft-light"/>` +
    `<rect width="${w}" height="${h}" fill="url(#streak${id})" class="mosaic-streak"/>` +
    `<g class="mosaic-lead" stroke="#2a1d12" stroke-width="${lead}" stroke-linecap="square">${leadLines}</g>` +
    `<g class="mosaic-lead-hi" stroke="#8c6a3a" stroke-opacity=".55" stroke-width="${Math.max(1, lead * 0.18)}" transform="translate(${-lead * 0.22} ${-lead * 0.22})">${leadLines}</g>` +
    `<rect width="${w}" height="${h}" fill="url(#g-y${id})" class="mosaic-glow" opacity="0"/>`;
  return svg;
}

/** Lässt die Scheiben nacheinander aufleuchten */
export async function lightUp(svg, onPane) {
  const panes = [...svg.querySelectorAll('.pane')];
  for (const p of panes) { p.classList.add('lit'); onPane?.(); await new Promise((r) => setTimeout(r, 90)); }
  svg.classList.add('all-lit');
}
