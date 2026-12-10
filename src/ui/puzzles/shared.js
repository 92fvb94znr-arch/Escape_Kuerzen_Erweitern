// Gemeinsame Bausteine der Rätseloberflächen.
import { store } from '../../core/state.js';
import { h, showNote } from '../components.js';
import { t } from '../../data/texts.de.js';

export const pos = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Sperrzeit nach Fehlversuchen (Sekunden aus puzzle.lockSeconds, die letzte Zahl gilt für alle weiteren).
 * onUpdate(aktiv, restSekunden) wird bei jeder Änderung aufgerufen. Die Sperre überdauert ein Neuladen.
 */
export function lockHelper(ps, puzzle, onUpdate) {
  let timer = null;
  const active = () => ps().lockUntil > Date.now();
  const tick = () => {
    const rest = Math.ceil((ps().lockUntil - Date.now()) / 1000);
    onUpdate(rest > 0, Math.max(0, rest));
    if (rest <= 0) { clearInterval(timer); timer = null; }
  };
  const start = () => { tick(); clearInterval(timer); timer = setInterval(tick, 250); };
  function fail(wrongEntries = []) {
    store.update((s) => {
      const p = s.puzzles[puzzle.id];
      p.fails++;
      p.wrong = [...(p.wrong || []), ...wrongEntries].slice(-40);
      const list = puzzle.lockSeconds || [];
      if (list.length) p.lockUntil = Date.now() + list[Math.min(p.fails, list.length) - 1] * 1000;
    });
    start();
  }
  if (active()) start(); else onUpdate(false, 0);
  return { active, fail, stop: () => clearInterval(timer) };
}

/** Buchrücken mit Bruch und Buchstabe (für R3a und das Lesepult) */
export function bookSpine(_h, frac, book, attrs = {}) {
  return h('button', { class: 'book', type: 'button', 'aria-label': `Buch ${book.fraction[0]}/${book.fraction[1]}, Buchstabe ${book.letter}`, ...attrs },
    h('img', { src: `assets/img/items/book-${book.look}.webp`, alt: '' }),
    h('span', { class: 'book-frac' }, frac(book.fraction)),
    h('span', { class: 'book-letter', text: book.letter }));
}

/** Kleine gefaltete Notiz in der Ecke der Nahansicht; öffnet Idas Rätselnotiz in voller Größe */
export function noteButton(cu, key, voice) {
  return h('button', { class: 'cu-notebtn', type: 'button', 'aria-label': t(`${key}.title`), style: { left: cu.noteCard.x + 'px', top: cu.noteCard.y + 'px' },
    onclick: (e) => { e.stopPropagation(); showNote({ title: `${key}.title`, text: key, voice }); } },
    h('img', { src: 'assets/img/items/note.webp', alt: '' }), h('span', { text: t('ui.idaNote') }));
}
