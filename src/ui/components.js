// Wiederverwendbare Bausteine der Oberfläche.
import { spoken } from '../math/fraction.js';
import { hasVoice, playVoice, stopVoice, sfx } from '../core/audio.js';
import { pauseParticles } from '../core/particles.js';
import { t } from '../data/texts.de.js';

/** Erzeugt ein Element. Texte werden immer als reiner Text eingefügt, nie als HTML. */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** Bruch gestapelt mit waagerechtem Bruchstrich */
export function frac([n, d], cls = '') {
  return h('span', { class: `frac ${cls}`, role: 'img', 'aria-label': spoken([n, d]) },
    h('span', { class: 'frac-n', 'aria-hidden': 'true', text: n }),
    h('span', { class: 'frac-bar', 'aria-hidden': 'true' }),
    h('span', { class: 'frac-d', 'aria-hidden': 'true', text: d }));
}

/** Text, in dem „3/12“ automatisch als gestapelter Bruch dargestellt wird */
export function richText(str) {
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of str.matchAll(/(\d+)\/(\d+)/g)) {
    frag.append(str.slice(last, m.index), frac([+m[1], +m[2]], 'inline'));
    last = m.index + m[0].length;
  }
  frag.append(str.slice(last));
  return frag;
}

/** Lautsprecher-Knopf, der nur erscheint, wenn die Sprachdatei vorhanden ist */
export function speakerButton(voiceId) {
  const btn = h('button', { class: 'speaker', type: 'button', 'aria-label': t('ui.listen'), title: t('ui.listen'), hidden: !hasVoice(voiceId) },
    svgIcon('speaker'));
  btn.addEventListener('click', (e) => { e.stopPropagation(); playVoice(voiceId); });
  const onAvail = (e) => { if (e.detail === voiceId) btn.hidden = false; };
  document.addEventListener('voice-available', onAvail);
  return btn;
}

export function svgIcon(name) {
  const paths = {
    speaker: 'M4 9h4l5-4v14l-5-4H4z M16 8.5a5 5 0 0 1 0 7 M18.5 6a8.5 8.5 0 0 1 0 12',
    gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1',
    lock: 'M7 11V8a5 5 0 0 1 10 0v3 M5.5 11h13v10h-13z M12 15v3',
    back: 'M15 5l-7 7 7 7',
    close: 'M6 6l12 12 M18 6L6 18',
  };
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', paths[name]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '1.8'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
  s.append(p); return s;
}

// ---------- Bildunterschrift (Pergamentstreifen unten auf der Bühne) ----------
let captionTimer = null;
/** pos: 'bottom' (Standard) oder 'side' (rechts neben der Tür, damit nichts Wichtiges verdeckt wird) */
export function caption(text, ms = 6000, pos = 'bottom') {
  const layer = document.getElementById('caption');
  layer.classList.toggle('side', pos === 'side');
  layer.classList.toggle('top', pos === 'top');
  layer.replaceChildren(h('p', {}, richText(text)));
  layer.classList.add('show');
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => layer.classList.remove('show'), ms);
}
export function hideCaption() { document.getElementById('caption').classList.remove('show'); }

// ---------- Overlays auf der Bühne ----------
/** Öffnet ein Overlay und gibt eine Schließen-Funktion zurück */
export function overlay(content, { cls = '', onClose, dismissible = true } = {}) {
  const layer = document.getElementById('overlay');
  const backdrop = h('div', { class: `overlay ${cls}`, role: 'dialog', 'aria-modal': 'true' });
  // Solange ein Overlay offen ist, stehen die Partikel still: weniger Neuzeichnen, kein Flackern in Safari
  pauseParticles(true);
  const close = () => {
    stopVoice(); backdrop.classList.add('closing'); document.removeEventListener('keydown', onKey);
    setTimeout(() => { backdrop.remove(); if (!layer.querySelector('.overlay')) pauseParticles(document.hidden); }, 220);
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape' && dismissible) close(); };
  if (dismissible) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', onKey);
  backdrop.append(typeof content === 'function' ? content(close) : content);
  layer.append(backdrop);
  setTimeout(() => backdrop.querySelector('button, input')?.focus({ preventScroll: true }), 50);
  return close;
}

/** Zettel mit Idas Handschrift */
export function showNote({ title, text, voice, autoplay = true }) {
  sfx('page');
  if (voice && autoplay) setTimeout(() => playVoice(voice), 250);
  return overlay((close) => h('div', { class: 'note-card' },
    h('h2', { class: 'note-title', text: t(title) }),
    h('p', { class: 'note-text' }, richText(t(text))),
    h('div', { class: 'note-actions' },
      voice ? speakerButton(voice) : null,
      h('button', { class: 'btn-brass', type: 'button', onclick: close, text: t('ui.ok') }))), { cls: 'center' });
}

/** Dialog im Messingrahmen */
export function dialog({ title, body, actions = [], cls = '' }) {
  return overlay((close) => h('div', { class: `dialog ${cls}` },
    h('h2', { class: 'dialog-title', text: title }),
    body,
    h('div', { class: 'dialog-actions' },
      ...actions.map((a) => h('button', { class: a.primary ? 'btn-brass' : 'btn-plain', type: 'button',
        onclick: () => { if (a.keepOpen) a.onClick?.(); else { close(); a.onClick?.(); } }, text: a.label })))), { cls: 'center' });
}
