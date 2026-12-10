// HUD am Bildschirmrand: Turmuhr, Notizbuch, Zurück, Einstellungen, Lehrkraft.
import { h, svgIcon } from './components.js';
import { towerTime } from '../core/clock.js';
import { CONFIG } from '../data/config.js';
import { t } from '../data/texts.de.js';

let els = {};

export function buildHud(root, handlers) {
  const hands = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  hands.setAttribute('viewBox', '0 0 100 100'); hands.setAttribute('class', 'clock-hands'); hands.setAttribute('aria-hidden', 'true');
  hands.innerHTML = '<line class="hand-h" x1="50" y1="50" x2="50" y2="31"/><line class="hand-m" x1="50" y1="50" x2="50" y2="20"/><circle cx="50" cy="50" r="3"/>';
  els.clock = h('div', { class: 'hud-clock', role: 'timer', 'aria-label': t('ui.clock') },
    h('div', { class: 'clock-face' }, h('img', { src: 'assets/img/ui/tower-clock.webp', alt: '' }), hands),
    h('span', { class: 'clock-label', text: '23:30' }), h('span', { class: 'clock-left' }));
  els.hands = hands;

  els.notebook = h('button', { class: 'hud-notebook', type: 'button', 'aria-label': t('ui.notebook'), title: t('ui.notebook'), hidden: true, onclick: handlers.notebook },
    h('img', { src: 'assets/img/items/notebook-closed.webp', alt: '' }));
  els.back = h('button', { class: 'hud-back', type: 'button', hidden: true, onclick: handlers.back }, svgIcon('back'), h('span', { text: t('ui.back') }));
  els.settings = h('button', { class: 'hud-icon hud-settings', type: 'button', 'aria-label': t('ui.settings'), title: t('ui.settings'), onclick: handlers.settings }, svgIcon('gear'));
  els.teacher = h('button', { class: 'hud-icon hud-teacher', type: 'button', 'aria-label': t('ui.teacher'), title: t('ui.teacher'), onclick: handlers.teacher }, svgIcon('lock'));
  root.replaceChildren(els.clock, els.notebook, els.back, els.settings, els.teacher);
}

export function flashClock() {
  els.clock.classList.remove('started'); void els.clock.offsetWidth; els.clock.classList.add('started');
}

export function updateHud(state, { inRoom, inCloseup, glowNotebook }) {
  const tt = towerTime(state);
  const hour = state.clock.startedAt ? tt.h % 12 + tt.m / 60 : 11.5;
  const min = state.clock.startedAt ? tt.m + tt.s / 60 : 30;
  els.hands.querySelector('.hand-h').setAttribute('transform', `rotate(${hour * 30} 50 50)`);
  els.hands.querySelector('.hand-m').setAttribute('transform', `rotate(${min * 6} 50 50)`);
  const label = state.clock.startedAt ? tt.label : '23:30';
  els.clock.querySelector('.clock-label').textContent = label;
  // Restzeit sekundengenau, damit sichtbar ist, dass die Zeit läuft
  const left = CONFIG.clock.durationMinutes * 60 - Math.floor(tt.minutes * 60);
  els.clock.querySelector('.clock-left').textContent = !state.clock.startedAt ? '' : left > 0
    ? `${t('ui.timeLeft')} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : t('ui.timeOver');
  els.clock.setAttribute('aria-label', `${t('ui.clock')}: ${label}`);
  els.clock.classList.toggle('warn', tt.minutes >= CONFIG.clock.warnFromMinute && !tt.overtime);
  els.clock.classList.toggle('overtime', tt.overtime);
  els.clock.hidden = !inRoom;
  els.notebook.hidden = !(inRoom && state.inventory.includes('notebook'));
  els.notebook.classList.toggle('glow', !!glowNotebook);
  els.back.hidden = !inCloseup;
  els.settings.hidden = false;
}
