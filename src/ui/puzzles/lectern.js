// Lesepult: Ablage für die fünf Fremden (Ordnungshilfe für R3b, ohne eigene Prüfung).
import { h, frac, richText } from '../components.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { strangers } from '../../math/r3-books.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { PUZZLES } from '../../data/puzzles.js';
import { pos, bookSpine } from './shared.js';
import { noteButton } from './shared.js';

export function mountLectern(root, puzzle, cu) {
  clearTargets();
  const source = PUZZLES[puzzle.source];
  const ps = () => store.state.puzzles[puzzle.id];
  const note = noteButton(cu, 'note.r3a', 'ida_02_regal');
  const layer = h('div', { class: 'lc-layer' });

  if (!store.state.solved.includes(source.id)) {
    root.replaceChildren(note, h('div', { class: 'lc-empty' }, h('p', { text: t('r3b.lecternEmpty') })));
    return;
  }
  const books = strangers(source);
  const rests = cu.rests.map((r, i) => {
    const el = h('button', { class: 'lc-rest', type: 'button', 'aria-label': `${t('r3b.lectern')} Platz ${i + 1}`, style: { left: r.x - 60 + 'px', top: r.y - 120 + 'px' } });
    dropTarget(el, `rest${i}`, (bookId) => place(bookId, i), () => { const b = occupant(i); if (b) place(b, null); });
    layer.append(el);
    return el;
  });
  const tray = h('div', { class: 'bs-tray lc-tray', style: pos(cu.tray) }, h('span', { class: 'tray-label', text: t('r3b.lecternTray') }), h('div', { class: 'bs-tray-row' }));
  dropTarget(tray, 'lc-tray', (bookId) => place(bookId, null));
  layer.append(tray);
  const els = Object.fromEntries(books.map((b) => { const el = bookSpine(h, frac, b); draggable(el, b.id); return [b.id, el]; }));
  root.replaceChildren(note, layer);

  const occupant = (i) => Object.keys(ps().lectern).find((k) => ps().lectern[k] === i);
  function place(bookId, rest) {
    store.update((s) => {
      const l = s.puzzles[puzzle.id].lectern;
      const prevOwner = rest == null ? null : Object.keys(l).find((k) => l[k] === rest);
      const from = l[bookId];
      if (prevOwner && prevOwner !== bookId) { if (from != null) l[prevOwner] = from; else delete l[prevOwner]; }
      if (rest == null) delete l[bookId]; else l[bookId] = rest;
    });
    sfx(rest == null ? 'tap' : 'place');
    render();
  }
  function render() {
    const l = ps().lectern;
    rests.forEach((el, i) => { const id = occupant(i); el.replaceChildren(...(id ? [els[id]] : [])); });
    tray.querySelector('.bs-tray-row').replaceChildren(...books.filter((b) => l[b.id] == null).map((b) => els[b.id]));
  }
  render();
}
