// Rätseloberfläche R4a–c: Glasstücke im exakt quadratischen Zenitfenster leuchten lassen.
import { h, frac, richText, caption } from '../components.js';
import { clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { checkTask, area } from '../../math/r4-zenith.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { ZENITH } from '../../data/puzzles.js';
import { lockHelper, pos, wait } from './shared.js';
import { noteButton } from './shared.js';

const NS = 'http://www.w3.org/2000/svg';

export function mountZenith(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solved = () => store.state.solved.includes(puzzle.id);
  let busy = false;
  const unit = cu.square.size / ZENITH.side;
  const series = ['R4a', 'R4b', 'R4c'];
  const index = series.indexOf(puzzle.id);
  // Hinweis Stufe 2: Kreidegitter; Stufe 3: Anzahl der Kästchen je Stück (wie im Rätseldokument)
  const showGrid = series.some((id) => (store.state.hints[id]?.revealedAt.length || 0) >= 2);
  const showCounts = (store.state.hints[puzzle.id]?.revealedAt.length || 0) >= 3;

  const note = noteButton(cu, 'note.r4', 'ida_14_kuppel');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `-8 -8 ${cu.square.size + 16} ${cu.square.size + 16}`);
  svg.setAttribute('class', 'zn-window');
  Object.assign(svg.style, { left: cu.square.x - 8 + 'px', top: cu.square.y - 8 + 'px', width: cu.square.size + 16 + 'px', height: cu.square.size + 16 + 'px' });
  svg.innerHTML = `<defs><linearGradient id="zn-lit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef5ff"/><stop offset=".5" stop-color="#bcd3f2"/><stop offset="1" stop-color="#8fb0e0"/></linearGradient>
    <linearGradient id="zn-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d98a"/><stop offset=".5" stop-color="#b8893b"/><stop offset="1" stop-color="#6e4b15"/></linearGradient></defs>`;
  const pieceEls = {};
  for (const p of ZENITH.pieces) {
    const poly = document.createElementNS(NS, 'polygon');
    poly.setAttribute('points', p.points.map(([x, y]) => `${x * unit},${y * unit}`).join(' '));
    poly.setAttribute('class', 'zn-piece'); poly.setAttribute('tabindex', '0'); poly.setAttribute('role', 'button');
    poly.setAttribute('aria-label', `${t('r4.piece')} ${p.id}`);
    poly.addEventListener('click', () => toggle(p.id));
    poly.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p.id); } });
    pieceEls[p.id] = poly; svg.append(poly);
  }
  if (showGrid) {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'zn-grid');
    for (let k = 1; k < ZENITH.side; k++) g.innerHTML += `<line x1="${k * unit}" y1="0" x2="${k * unit}" y2="${cu.square.size}"/><line x1="0" y1="${k * unit}" x2="${cu.square.size}" y2="${k * unit}"/>`;
    svg.append(g);
  }
  if (showCounts) {
    for (const p of ZENITH.pieces) {
      const cx = p.points.reduce((s, q) => s + q[0], 0) / p.points.length, cy = p.points.reduce((s, q) => s + q[1], 0) / p.points.length;
      const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', cx * unit); tx.setAttribute('y', cy * unit + 8); tx.setAttribute('class', 'zn-count');
      tx.textContent = `${area(p.points)}`; svg.append(tx);
    }
  }
  // Bleistege über Gitter und Zahlen, damit die Umrisse der Glasstücke immer klar bleiben
  const lead = document.createElementNS(NS, 'g'); lead.setAttribute('class', 'zn-lead');
  for (const p of ZENITH.pieces) lead.innerHTML += `<polygon points="${p.points.map(([x, y]) => `${x * unit},${y * unit}`).join(' ')}"/>`;
  svg.append(lead);
  const frame = document.createElementNS(NS, 'rect');
  frame.setAttribute('x', -6); frame.setAttribute('y', -6); frame.setAttribute('width', cu.square.size + 12); frame.setAttribute('height', cu.square.size + 12);
  frame.setAttribute('class', 'zn-frame'); svg.append(frame);

  const tablet = h('div', { class: 'zn-tablet', style: pos(cu.tablet) },
    h('span', { class: 'zn-tablet-n', text: `${t('r4.tablet')} ${index + 1} / 3` }),
    h('p', {}, richText(t(`r4.task.${puzzle.id}`))),
    h('div', { class: 'zn-dots' }, series.map((id, i) => h('span', { class: store.state.solved.includes(id) ? 'done' : i === index ? 'now' : '' }))));
  const lever = h('button', { class: 'gs-lever zn-lever', type: 'button', style: pos(cu.lever), onclick: () => align() },
    h('img', { src: 'assets/img/items/lever.webp', alt: '' }), h('span', { class: 'lever-label', text: t('r4.lever') }));
  const fog = h('div', { class: 'zn-fog', 'aria-hidden': 'true', style: { left: cu.square.x + 'px', top: cu.square.y + 'px', width: cu.square.size + 'px', height: cu.square.size + 'px' } });
  root.replaceChildren(note, svg, fog, tablet, lever);

  const lock = lockHelper(ps, puzzle, (on, rest) => {
    lever.disabled = on; fog.classList.toggle('on', on);
    lever.querySelector('.lever-label').textContent = on ? `${t('r4.fog')} · ${rest} s` : t('r4.lever');
  });

  function toggle(id) {
    if (busy || solved() || lock.active()) return;
    store.update((s) => { const l = s.puzzles[puzzle.id].lit; const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.push(id); });
    sfx('pane'); render();
  }
  function render() { for (const [id, el] of Object.entries(pieceEls)) el.classList.toggle('lit', ps().lit.includes(id)); }

  async function align() {
    if (busy || solved() || lock.active()) return;
    busy = true;
    lever.classList.add('pulled'); sfx('unlock'); await wait(500); lever.classList.remove('pulled');
    const r = checkTask(ZENITH, puzzle.task, ps().lit);
    if (r === 'ok') {
      sfx('success'); svg.classList.add('constellation');
      caption(t(puzzle.onSolve?.grant ? 'r4.solved' : 'r4.ok'), 3500, 'side');
      await wait(2000);
      cb.onSolved();
      return;
    }
    sfx('wrong');
    lock.fail([`${t(`r4.task.${puzzle.id}`).split('.')[0]}: ${[...ps().lit].sort().join('') || '–'}`]);
    caption(t(`r4.${r}`), 4000, 'side');
    cb.onFail(ps().fails);
    busy = false;
  }
  render();
}

