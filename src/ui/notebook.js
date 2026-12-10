// Idas Notizbuch: Inhaltsverzeichnis links, Inhalt rechts, Lesebändchen als Registerkarten.
import { h, richText, speakerButton, overlay } from './components.js';
import { sfx } from '../core/audio.js';
import { hintStatus, revealNext } from '../core/hints.js';
import { store } from '../core/state.js';
import { t } from '../data/texts.de.js';
import { MEMORIES, HEART_SLOTS } from '../data/items.js';
import { ROOMS } from '../data/rooms.js';
import { PUZZLES } from '../data/puzzles.js';
import { fragmentSvg } from './fragments.js';

const NOTE_VOICES = { 'note.zettel': 'ida_01_zettel', 'note.r1': 'ida_12_tuer', 'note.r2': 'ida_13_wellen', 'note.r3a': 'ida_02_regal', 'note.r4': 'ida_14_kuppel', 'note.r5': 'ida_03_herz' };

const TABS = [
  { id: 'task', color: '#c0392b', x: 351 },
  { id: 'hints', color: '#2f6fc0', x: 445 },
  { id: 'heart', color: '#4e8a2c', x: 529 },
  { id: 'map', color: '#d8a520', x: 630 },
  { id: 'memories', color: '#7b3fa0', x: 737 },
];

export function openNotebook(startTab = 'task', onChange, { onTravel } = {}) {
  let tab = startTab, ticker = null, close = null;
  sfx('page');
  const right = h('div', { class: 'nb-page nb-right' });
  const index = h('ol', { class: 'nb-index' });
  const ribbons = h('div', { class: 'nb-ribbons' });

  function select(id) {
    tab = id; sfx('page');
    for (const b of index.querySelectorAll('button')) b.setAttribute('aria-current', b.dataset.tab === id ? 'page' : 'false');
    for (const b of ribbons.querySelectorAll('button')) b.classList.toggle('active', b.dataset.tab === id);
    render();
  }
  for (const tb of TABS) {
    index.append(h('li', {}, h('button', { type: 'button', 'data-tab': tb.id, onclick: () => select(tb.id) },
      h('span', { class: 'nb-swatch', style: { background: tb.color } }), t(`nb.tab.${tb.id}`))));
    ribbons.append(h('button', { type: 'button', class: 'nb-ribbon', 'data-tab': tb.id, style: { left: `${tb.x - 32}px` }, 'aria-label': t(`nb.tab.${tb.id}`), onclick: () => select(tb.id) }));
  }

  function render() {
    clearInterval(ticker);
    const s = store.state;
    const travel = onTravel && ((roomId) => { close?.(); onTravel(roomId); });
    right.replaceChildren(h('h3', { class: 'nb-h', text: t(`nb.tab.${tab}`) }), ...CONTENT[tab](s, render, travel));
    if (tab === 'hints') ticker = setInterval(() => { const c = right.querySelector('[data-countdown]'); if (c) { const st = hintStatus(store.state, c.dataset.countdown); if (st?.ready) render(); else if (st) c.textContent = fmt(st.readyAt - Date.now()); } }, 1000);
  }

  const book = h('div', { class: 'notebook' },
    h('img', { class: 'nb-bg', src: 'assets/img/ui/notebook-open.webp', alt: '' }),
    h('div', { class: 'nb-page nb-left' }, h('h2', { class: 'nb-title', text: t('ui.notebook') }), index),
    right, ribbons);
  close = overlay((closeFn) => { book.append(h('button', { class: 'nb-close', type: 'button', 'aria-label': t('ui.close'), onclick: closeFn }, '×')); return book; },
    { cls: 'center nb-overlay', onClose: () => { clearInterval(ticker); onChange?.(); } });
  select(tab);
  return close;
}

const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const CONTENT = {
  task(s) {
    if (!s.inventory.includes('notebook')) return [h('p', { class: 'nb-text', text: t('nb.task.none') })];
    const room = ROOMS[s.room];
    // In der Halle erscheint Idas Türnotiz erst, wenn die Tür einmal geöffnet wurde
    const notes = (room?.task || []).filter((key) => key !== 'note.r1' || s.hints.R1);
    if (!notes.length) return [h('p', { class: 'nb-text', text: t('e0.firstTip') })];
    return notes.map((key) => h('div', { class: 'nb-note' }, h('h4', { text: t(`${key}.title`) }), h('p', {}, richText(t(key))), NOTE_VOICES[key] ? speakerButton(NOTE_VOICES[key]) : null));
  },
  hints(s, rerender) {
    const open = Object.keys(PUZZLES).filter((id) => s.hints[id]);
    if (!open.length) return [h('p', { class: 'nb-text', text: t('nb.hints.none') })];
    return open.flatMap((id) => {
      const st = hintStatus(s, id);
      const items = st.revealed.map((key, i) => h('li', {}, h('span', { class: 'nb-level', text: `${t('nb.hints.level')} ${i + 1}` }), h('p', {}, richText(t(key)))));
      let action = null;
      if (s.solved.includes(id)) action = h('p', { class: 'nb-text', text: t('nb.hints.solved') });
      else if (st.level < st.max) action = st.ready
        ? h('button', { class: 'btn-brass', type: 'button', onclick: () => { store.update((x) => revealNext(x, id), 'hint'); rerender(); }, text: `${t('nb.hints.reveal')} (${st.level + 1}/${st.max})` })
        : h('p', { class: 'nb-wait' }, `${t('nb.hints.waiting')} `, h('span', { 'data-countdown': id, text: fmt(st.readyAt - Date.now()) }));
      return [h('ol', { class: 'nb-hints' }, items), action];
    });
  },
  heart(s) {
    return [h('p', { class: 'nb-text', text: t('nb.heart.intro') }),
      h('div', { class: 'nb-slots' }, HEART_SLOTS.map((slot) => s.inventory.includes(slot.id)
        ? h('div', { class: 'nb-slot filled' }, fragmentSvg(slot), h('span', { class: 'nb-slot-l', text: `${t(slot.name)} · ${t(slot.label)}` }))
        : h('div', { class: 'nb-slot' }, h('span', { class: 'nb-slot-q', text: '?' }), h('span', { class: 'nb-slot-l', text: t('nb.heart.empty') }))))];
  },
  map(s, _rerender, travel) {
    const current = ROOMS[s.room]?.floor ?? 0;
    const floors = [4, 3, 2, 1, 0].map((f) => {
      const roomId = Object.keys(ROOMS).find((r) => ROOMS[r].floor === f);
      const known = roomId && s.visited.includes(roomId);
      const floorPuzzles = Object.values(PUZZLES).filter((p) => ROOMS[p.room]?.floor === f);
      const solved = floorPuzzles.length > 0 && floorPuzzles.every((p) => s.solved.includes(p.id));
      // Rückweg: jede schon besuchte Ebene außer der aktuellen ist erreichbar
      const go = travel && known && f !== current
        ? h('button', { class: 'btn-brass nb-go', type: 'button', text: t('nb.map.go'), 'aria-label': `${t('nb.map.go')}: ${t(`floor.${f}`)}`, onclick: () => travel(roomId) }) : null;
      return h('li', { class: `nb-floor${f === current ? ' here' : ''}${known ? '' : ' unknown'}` },
        h('span', { class: 'nb-floor-n', text: `${t('floor.label')} ${f}` }),
        h('span', { class: 'nb-floor-name', text: known ? t(`floor.${f}`) : t('floor.unknown') }),
        solved || go ? h('span', { class: 'nb-floor-extra' }, solved ? h('span', { class: 'nb-check', text: `✓ ${t('nb.map.solved')}` }) : null, go) : null);
    });
    return [travel && s.visited.length > 1 ? h('p', { class: 'nb-text nb-map-intro', text: t('nb.map.intro') }) : null, h('ol', { class: 'nb-tower' }, floors)];
  },
  memories(s) {
    return [h('ol', { class: 'nb-memories' }, MEMORIES.map((m, i) => s.found.includes(m.id)
      ? h('li', { class: 'found' }, h('h4', { text: t(m.title) }), h('p', {}, t(m.text)), m.voice ? speakerButton(m.voice) : null)
      : h('li', { class: 'missing' }, h('span', { text: `${i + 1}. ${t('nb.memories.missing')}` }))))];
  },
};
