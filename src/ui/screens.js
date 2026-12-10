// Bildschirme: Titel, Prolog, Raum, Nahansicht, Übergang, Herzteil-Fund.
import { h, caption, overlay } from './components.js';
import { fragmentSvg } from './fragments.js';
import { mosaicSvg } from './mosaic.js';
import { playVoice, stopVoice, sfx } from '../core/audio.js';
import { check as cond } from '../core/conditions.js';
import { setScene } from '../core/particles.js';
import { storageAvailable } from '../core/save.js';
import { t } from '../data/texts.de.js';
import { ROOMS } from '../data/rooms.js';
import { PUZZLES } from '../data/puzzles.js';
import { CONFIG } from '../data/config.js';

const scene = () => document.getElementById('scene');

// ---------- Titel ----------
export function showTitle({ saved, onNew, onContinue }) {
  setScene({ dust: 90 });
  const input = h('input', { id: 'player-name', type: 'text', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', maxlength: CONFIG.playerName.maxLength, 'aria-describedby': 'name-error' });
  const err = h('p', { id: 'name-error', class: 'title-error', 'aria-live': 'polite' });
  const submit = (e) => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!CONFIG.playerName.pattern.test(name)) { err.textContent = t('title.nameError'); input.focus(); return; }
    onNew(name);
  };
  const form = h('form', { class: 'title-form', onsubmit: submit, novalidate: true },
    h('label', { for: 'player-name', text: t('title.nameLabel') }),
    h('div', { class: 'title-row' }, input, h('button', { class: 'btn-brass big', type: 'submit', text: saved ? t('title.newGame') : t('title.enter') })),
    err);
  const cont = saved ? h('button', { class: 'btn-brass big continue', type: 'button', onclick: onContinue },
    h('span', { text: t('title.continue') }), h('small', { text: `${saved.player} · ${t('floor.label')} ${ROOMS[saved.room]?.floor ?? 0}` })) : null;
  scene().replaceChildren(h('section', { class: 'screen title-screen' },
    h('img', { class: 'bg blur', src: ROOMS['e0-hall'].background, alt: '' }),
    h('div', { class: 'title-vignette' }),
    h('div', { class: 'title-block' },
      h('p', { class: 'title-kicker', text: t('game.tagline') }),
      h('h1', { class: 'title-name', text: t('game.title') }),
      cont, form,
      h('p', { class: 'title-hint', text: storageAvailable() ? t('title.hint') : t('title.saveBlocked') }))));
  if (!saved) setTimeout(() => input.focus({ preventScroll: true }), 300);
}

// ---------- Prolog ----------
export function showProlog(state, onDone) {
  setScene({ dust: 60 });
  const cards = [['prolog.1', 'erz_01_prolog_a'], ['prolog.2', 'erz_02_prolog_b'], ['prolog.3', 'erz_03_prolog_c']];
  let i = 0;
  const text = h('p', { class: 'prolog-text', 'aria-live': 'polite' });
  const next = h('button', { class: 'btn-brass big', type: 'button' });
  const skip = h('button', { class: 'btn-plain', type: 'button', text: t('prolog.skip'), onclick: () => { stopVoice(); onDone(); } });
  const dots = h('div', { class: 'prolog-dots', 'aria-hidden': 'true' }, cards.map(() => h('span')));
  const show = () => {
    text.classList.remove('in'); void text.offsetWidth;
    text.textContent = t(cards[i][0]); text.classList.add('in');
    next.textContent = i < cards.length - 1 ? t('prolog.next') : t('prolog.start');
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
    playVoice(cards[i][1]);
  };
  next.onclick = () => { sfx('tap'); if (i < cards.length - 1) { i++; show(); } else { stopVoice(); onDone(); } };
  const props = h('div', { class: 'prolog-props' }, ...propImages(state, ROOMS['e0-hall']));
  scene().replaceChildren(h('section', { class: 'screen prolog-screen' },
    h('img', { class: 'bg dim', src: ROOMS['e0-hall'].background, alt: '' }), props,
    h('div', { class: 'prolog-shade' }),
    h('div', { class: 'prolog-box' }, dots, text, h('div', { class: 'prolog-actions' }, skip, next))));
  show();
  next.focus({ preventScroll: true });
}

// ---------- Raum ----------
export function showRoom(state, roomId, onHotspot) {
  const room = ROOMS[roomId];
  // Ein Raum wird hell, sobald alle seine Rätsel gelöst sind
  const roomPuzzles = Object.values(PUZZLES).filter((p) => p.room === roomId);
  const solvedAll = roomPuzzles.length > 0 && roomPuzzles.every((p) => state.solved.includes(p.id));
  setScene({ dust: 70, snowArea: room.snowArea, flowing: false });
  const layer = h('section', { class: `screen room room-${roomId} ${solvedAll ? 'light-solved' : 'light-dim'}`, 'aria-label': t(`floor.${room.floor}`) });
  layer.append(h('img', { class: 'bg', src: room.background, alt: '' }));
  if (room.mosaic) {
    const m = mosaicSvg(PUZZLES[room.mosaic.puzzle].grid, { w: room.mosaic.w, h: room.mosaic.h, lead: 4 });
    if (solvedAll) { m.classList.add('all-lit'); m.querySelectorAll('.pane').forEach((p) => p.classList.add('lit')); }
    layer.append(h('div', { class: 'room-mosaic', style: box(room.mosaic) }, m));
  }
  layer.append(...propImages(state, room));
  const spots = h('div', { class: 'hotspots' });
  room.hotspots.forEach((hs, i) => {
    if (!cond(hs.visibleIf, state)) return;
    const key = `${roomId}:${hs.id}`;
    const [sx, sy] = hs.sparkle || [0.5, 0.5];
    const btn = h('button', { class: `hotspot${state.used.includes(key) ? ' used' : ''}`, type: 'button', 'aria-label': hs.label, title: hs.label,
      style: { ...box(hs.shape), '--sx': `${sx * 100}%`, '--sy': `${sy * 100}%`, '--sd': `${(i * 1.7) % 9}s` },
      onclick: () => { sfx('tap'); btn.classList.add('used'); onHotspot(hs, key); } });
    spots.append(btn);
  });
  layer.append(spots);
  scene().replaceChildren(layer);
  if (!state.flags.tipShown) setTimeout(() => caption(t('e0.firstTip'), 5000), 600);
}

// ---------- Nahansicht ----------
// fit 'cover': Bild füllt die Bühne. fit 'safe': Bild vollständig im sicheren Bereich (x 240–1680),
// dahinter dasselbe Bild unscharf, damit auf dem iPad (4:3) nichts Wichtiges abgeschnitten wird.
export function showCloseup(closeup) {
  const layer = h('section', { class: `screen closeup fit-${closeup.fit || 'cover'}` });
  if (closeup.fit === 'safe') layer.append(h('img', { class: 'bg backdrop', src: closeup.background, alt: '' }), h('img', { class: 'bg-safe', src: closeup.background, alt: '' }));
  else layer.append(h('img', { class: 'bg', src: closeup.background, alt: '' }));
  const ui = h('div', { class: 'closeup-ui' });
  layer.append(ui);
  scene().replaceChildren(layer);
  return ui;
}

// ---------- Übergang durch den Pendelschacht ----------
export function playTransition(labelKey, onDone, reduced, down = false) {
  sfx('whoosh');
  const shaft = h('div', { class: 'shaft' },
    h('img', { src: 'assets/img/transition/shaft.webp', alt: '' }),
    pendulumSvg());
  const label = h('p', { class: 'shaft-label', text: t(labelKey) });
  const wrap = h('section', { class: `screen transition${down ? ' down' : ''}`, role: 'presentation' }, shaft, label);
  let done = false;
  const finish = () => { if (done) return; done = true; onDone(); };
  wrap.addEventListener('click', finish);
  scene().replaceChildren(wrap);
  if (reduced) { shaft.style.transform = 'translateY(0)'; setTimeout(finish, 1200); return; }
  requestAnimationFrame(() => requestAnimationFrame(() => shaft.classList.add('up')));
  setTimeout(() => label.classList.add('in'), 1800);
  setTimeout(finish, 4200);
}

function pendulumSvg() {
  // Gemaltes Pendel aus zwei Teilen: Stange (gestreckt) und Pendelkörper
  return h('div', { class: 'pendulum', 'aria-hidden': 'true' },
    h('div', { class: 'swing' },
      h('img', { class: 'pendulum-rod', src: 'assets/img/transition/pendulum-rod.webp', alt: '' }),
      h('img', { class: 'pendulum-bob', src: 'assets/img/transition/pendulum-bob.webp', alt: '' })));
}

// ---------- Herzteil gefunden ----------
export function showFragment(slot, onDone) {
  sfx('secret');
  overlay((close) => h('div', { class: 'fragment-reveal', role: 'dialog', 'aria-label': t('fragment.found') },
    h('div', { class: 'fragment-rays', 'aria-hidden': 'true' }),
    h('div', { class: 'fragment-art' }, fragmentSvg(slot)),
    h('p', { class: 'fragment-kicker', text: t('fragment.found') }),
    h('h2', { class: 'fragment-name', text: t(slot.name) }),
    h('p', { class: 'fragment-label', text: t(slot.label) }),
    h('button', { class: 'btn-brass big', type: 'button', text: t('fragment.take'), onclick: () => { sfx('page'); close(); } })),
  { cls: 'center fragment-overlay', dismissible: false, onClose: onDone });
}

function propImages(state, room) {
  return room.props.filter((p) => cond(p.visibleIf, state))
    .map((p) => h('img', { class: `prop ${p.cls || ''}`, src: p.image, alt: '', style: { ...box(p), transform: p.rot ? `rotate(${p.rot}deg)` : '' } }));
}

const box = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
