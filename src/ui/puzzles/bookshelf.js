// Rätseloberfläche R3a: 14 Bücher in drei Fächer sortieren (½, ⅔, ¾).
import { h, frac, richText, caption } from '../components.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { shelfComplete, shelvesSolved } from '../../math/r3-books.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { pos, wait, bookSpine } from './shared.js';
import { noteButton } from './shared.js';

const CAPACITY = 3;

export function mountBookshelf(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solved = () => store.state.solved.includes(puzzle.id);
  let busy = false;

  const note = noteButton(cu, 'note.r3a', 'ida_02_regal');
  const layer = h('div', { class: 'bs-layer' });

  const shelfEls = {};
  puzzle.shelves.forEach((sh, i) => {
    const box = cu.shelves[i];
    const plaque = h('div', { class: 'bs-plaque', style: { left: box.x + box.w / 2 - 70 + 'px', top: box.y + 18 + 'px' } }, sectorSvg(sh.fraction));
    const zone = h('button', { class: 'bs-shelf', type: 'button', 'aria-label': `${t('r3a.shelfLabel')} ${i + 1}, Kreis zu ${sh.fraction[0]}/${sh.fraction[1]} gefüllt`, style: pos(box) },
      h('span', { class: 'bs-row' }));
    shelfEls[sh.id] = zone;
    dropTarget(zone, sh.id, (bookId) => place(bookId, sh.id));
    layer.append(zone, plaque);
  });

  const tray = h('div', { class: 'bs-tray', style: pos(cu.tray) }, h('span', { class: 'tray-label', text: t('r3a.tray') }), h('div', { class: 'bs-tray-row' }));
  dropTarget(tray, 'tray', (bookId) => place(bookId, null));
  layer.append(tray);

  const bookEls = {};
  for (const b of puzzle.books) {
    const el = bookSpine(h, frac, b);
    draggable(el, b.id);
    bookEls[b.id] = el;
  }
  root.replaceChildren(note, layer);

  function place(bookId, shelfId) {
    if (busy || solved()) return;
    const cur = ps().placement[bookId];
    if (cur && shelfComplete(puzzle, ps().placement, cur)) return; // eingerastete Bücher bleiben
    if (shelfId) {
      if (shelfComplete(puzzle, ps().placement, shelfId)) return;
      const count = Object.entries(ps().placement).filter(([id, s]) => s === shelfId && id !== bookId).length;
      if (count >= CAPACITY) { caption(t('r3a.full'), 3000, 'side'); sfx('wrong'); return; }
    }
    const before = puzzle.shelves.filter((s) => shelfComplete(puzzle, ps().placement, s.id)).length;
    store.update((s) => { const pl = s.puzzles[puzzle.id].placement; if (shelfId) pl[bookId] = shelfId; else delete pl[bookId]; });
    sfx(shelfId ? 'place' : 'tap');
    render();
    const after = puzzle.shelves.filter((s) => shelfComplete(puzzle, ps().placement, s.id)).length;
    if (after > before) { sfx('unlock'); caption(t('r3a.shelfDone'), 2500, 'side'); }
    if (shelvesSolved(puzzle, ps().placement)) finish();
  }

  function render() {
    const pl = ps().placement;
    const row = tray.querySelector('.bs-tray-row');
    row.replaceChildren(...puzzle.books.filter((b) => !pl[b.id]).map((b) => bookEls[b.id]));
    for (const sh of puzzle.shelves) {
      const done = shelfComplete(puzzle, pl, sh.id);
      shelfEls[sh.id].classList.toggle('done', done);
      shelfEls[sh.id].querySelector('.bs-row').replaceChildren(...puzzle.books.filter((b) => pl[b.id] === sh.id).map((b) => bookEls[b.id]));
      for (const b of puzzle.books.filter((x) => pl[x.id] === sh.id)) bookEls[b.id].disabled = done;
    }
    if (solved()) for (const b of puzzle.books.filter((x) => !pl[x.id])) bookEls[b.id].classList.add('stranger');
  }

  async function finish() {
    busy = true;
    await wait(700);
    sfx('success');
    caption(t('r3a.solved'), 5000, 'side');
    for (const b of puzzle.books.filter((x) => !ps().placement[x.id])) bookEls[b.id].classList.add('stranger');
    await wait(1600);
    cb.onSolved();
  }

  render();
}

/** Kreis mit Teilungslinien: n Sektoren, davon z golden (½, ⅔, ¾) */
function sectorSvg([z, n]) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '-60 -60 120 120'); s.setAttribute('class', 'bs-sector'); s.setAttribute('aria-hidden', 'true');
  let parts = '';
  for (let i = 0; i < n; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / n, a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / n;
    const p = (a) => `${(Math.cos(a) * 44).toFixed(2)} ${(Math.sin(a) * 44).toFixed(2)}`;
    parts += `<path d="M0 0 L${p(a1)} A44 44 0 ${n === 1 ? 1 : 0} 1 ${p(a2)} Z" fill="${i < z ? '#e0b24c' : '#f4ead2'}" stroke="#5a3a12" stroke-width="3"/>`;
  }
  s.innerHTML = `<ellipse rx="58" ry="58" fill="#b8893b" stroke="#6e4b15" stroke-width="4"/>${parts}`;
  return s;
}
