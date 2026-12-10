// Einstellungen, Lehrkraftmenü und Fehlermeldung.
import { h, dialog, overlay } from './components.js';
import { fnv } from '../core/save.js';
import { getErrorLog } from '../core/errors.js';
import { hintsUsed } from '../core/hints.js';
import { towerTime } from '../core/clock.js';
import { store } from '../core/state.js';
import { CONFIG } from '../data/config.js';
import { t } from '../data/texts.de.js';

function toggleRow(label, getValue, setValue) {
  const btn = h('button', { class: 'toggle', type: 'button', role: 'switch' });
  const sync = () => { const v = getValue(); btn.setAttribute('aria-checked', String(v)); btn.textContent = v ? t('settings.on') : t('settings.off'); };
  btn.onclick = () => { setValue(!getValue()); sync(); };
  sync();
  return h('div', { class: 'setting-row' }, h('span', { text: label }), btn);
}

export function openSettings({ onSound, onMusic, onMotion, onNewGame }) {
  const s = () => store.state.settings;
  dialog({
    title: t('ui.settings'),
    body: h('div', { class: 'settings' },
      toggleRow(t('settings.sound'), () => s().sound, (v) => { store.update((x) => { x.settings.sound = v; }, 'settings'); onSound(v); }),
      toggleRow(t('settings.music'), () => s().music !== false, (v) => { store.update((x) => { x.settings.music = v; }, 'settings'); onMusic?.(v); }),
      toggleRow(t('settings.motion'), () => s().reducedMotion, (v) => { store.update((x) => { x.settings.reducedMotion = v; }, 'settings'); onMotion(v); })),
    actions: [
      { label: t('settings.newGame'), onClick: () => confirmNew(onNewGame) },
      { label: t('ui.close'), primary: true },
    ],
  });
}

function confirmNew(onNewGame) {
  dialog({ title: t('settings.newGame'), body: h('p', { class: 'dialog-text', text: t('settings.confirmNew') }),
    actions: [{ label: t('ui.cancel') }, { label: t('settings.newGame'), primary: true, onClick: onNewGame }] });
}

export function openTeacher(handlers) {
  const input = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: 20, id: 'teacher-code' });
  const msg = h('p', { class: 'dialog-text error', 'aria-live': 'polite' });
  const tryCode = () => {
    if (fnv('mitternachtswerk:' + input.value.trim()) === CONFIG.teacherCodeHash) { close(); teacherMenu(handlers); }
    else { msg.textContent = t('teacher.wrong'); input.select(); }
  };
  const close = dialog({
    title: t('ui.teacher'),
    body: h('form', { class: 'teacher-login', onsubmit: (e) => { e.preventDefault(); tryCode(); } },
      h('label', { for: 'teacher-code', text: t('teacher.codeLabel') }), input, msg),
    actions: [{ label: t('ui.cancel') }, { label: t('teacher.unlock'), primary: true, keepOpen: true, onClick: tryCode }],
  });
}

function teacherMenu(handlers) {
  const s = store.state;
  const log = getErrorLog();
  const stats = h('dl', { class: 'stats' },
    h('dt', { text: 'Name' }), h('dd', { text: s.player || '–' }),
    h('dt', { text: 'Gelöst' }), h('dd', { text: s.solved.join(', ') || '–' }),
    ...Object.entries(s.puzzles).flatMap(([id, p]) => [
      h('dt', { text: `Fehlversuche ${id}` }), h('dd', { text: String(p.fails ?? 0) }),
      h('dt', { text: `${t('teacher.wrongPairs')} ${id}` }), h('dd', { text: summarize(p.wrong) })]),
    h('dt', { text: 'Hinweise genutzt' }), h('dd', { text: String(hintsUsed(s)) }),
    h('dt', { text: 'Turmuhr' }), h('dd', { text: s.clock.startedAt ? towerTime(s).label : 'steht noch' }),
    h('dt', { text: 'Übersprungen' }), h('dd', { text: s.teacher.skipped.join(', ') || '–' }));
  const actions = h('div', { class: 'teacher-actions' },
    h('button', { class: 'btn-plain', type: 'button', disabled: !handlers.canSkip(), onclick: () => { closeMenu(); handlers.skip(); }, text: t('teacher.skip') }),
    h('button', { class: 'btn-plain', type: 'button', disabled: !handlers.canResetClock(), onclick: () => { closeMenu(); handlers.resetClock(); }, text: t('teacher.resetClock') }),
    h('button', { class: 'btn-plain', type: 'button', 'aria-pressed': String(s.settings.debug), onclick: () => { closeMenu(); handlers.toggleDebug(); }, text: t('teacher.debug') }),
    h('button', { class: 'btn-plain danger', type: 'button', onclick: () => { closeMenu(); handlers.deleteSave(); }, text: t('teacher.deleteSave') }));
  const logList = h('details', { class: 'teacher-log' }, h('summary', { text: `${t('teacher.log')} (${log.length})` }),
    log.length ? h('ol', {}, log.map((e) => h('li', { text: `${e.time} – ${e.message}${e.detail ? ': ' + e.detail : ''}` }))) : h('p', { text: t('teacher.logEmpty') }));
  const closeMenu = dialog({ title: t('ui.teacher'), cls: 'wide', body: h('div', {}, h('h3', { class: 'dialog-sub', text: t('teacher.stats') }), stats, actions, logList),
    actions: [{ label: t('ui.close'), primary: true }] });
}

/** Fasst Einträge wie "Rot → 1/3" zusammen: "Rot → 1/3 (2×), Blau → 1/4 (1×)" */
function summarize(list = []) {
  if (!list.length) return t('teacher.noWrong');
  const counts = {};
  for (const e of list) counts[e] = (counts[e] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n}×)`).join(', ');
}

export function showErrorCard() {
  if (document.querySelector('.overlay.error-card')) return;
  overlay(() => h('div', { class: 'dialog' },
    h('h2', { class: 'dialog-title', text: t('error.title') }),
    h('p', { class: 'dialog-text', text: t('error.text') }),
    h('div', { class: 'dialog-actions' }, h('button', { class: 'btn-brass', type: 'button', onclick: () => location.reload(), text: t('error.reload') }))),
  { cls: 'center error-card', dismissible: false });
}
