// Finale (Herz läuft an), Epilog (Ida erwacht) und Urkunde.
import { h, richText, speakerButton } from './components.js';
import { sfx, playVoice, stopVoice } from '../core/audio.js';
import { setScene } from '../core/particles.js';
import { elapsedMinutes } from '../core/clock.js';
import { hintsUsed } from '../core/hints.js';
import { t } from '../data/texts.de.js';
import { ROOMS, CLOSEUPS } from '../data/rooms.js';
import { MEMORIES } from '../data/items.js';
import { CONFIG } from '../data/config.js';

const scene = () => document.getElementById('scene');

/** Finale: Herz dreht sich, Licht flutet den Turm, zwölf Glockenschläge (bei reduzierter Bewegung kürzer) */
export function showFinale(onDone, reduced) {
  setScene({ dust: 120, flowing: true });
  const text = h('p', { class: 'finale-text', text: t('finale.text') });
  const wrap = h('section', { class: 'screen finale' },
    h('img', { class: 'bg', src: CLOSEUPS['c13-heart'].background, alt: '' }),
    h('div', { class: 'finale-light', 'aria-hidden': 'true' }), text);
  let done = false;
  const finish = () => { if (done) return; done = true; stopVoice(); onDone(); };
  const skip = h('button', { class: 'btn-plain finale-skip', type: 'button', text: t('prolog.skip'), onclick: finish });
  wrap.append(skip);
  scene().replaceChildren(wrap);
  sfx('success');
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('go')));
  setTimeout(() => { text.classList.add('in'); if (!done) playVoice('erz_04_epilog'); }, reduced ? 100 : 1200);
  const strikes = reduced ? 3 : 12;
  for (let i = 0; i < strikes; i++) setTimeout(() => { if (!done) sfx('bell'); }, 2200 + i * 900);
  setTimeout(finish, 2200 + strikes * 900 + 1800);
}

/** Epilog in der warm beleuchteten Turmhalle mit der erwachten Ida */
export function showEpilog(state, onNext) {
  setScene({ dust: 50, flowing: true });
  const all = MEMORIES.every((m) => state.found.includes(m.id));
  const box = h('div', { class: 'epilog-box' },
    h('p', {}, richText(t('epilog.ida'))), speakerButton('ida_05_epilog'),
    all ? h('p', { class: 'epilog-bonus' }, richText(t('epilog.bonus'))) : null,
    all ? speakerButton('ida_06_bonus') : null,
    h('button', { class: 'btn-brass big', type: 'button', text: t('epilog.toCertificate'), onclick: () => { stopVoice(); sfx('tap'); onNext(); } }));
  scene().replaceChildren(h('section', { class: 'screen epilog' },
    h('img', { class: 'bg warm', src: ROOMS['e0-hall'].background, alt: '' }),
    h('img', { class: 'prop ida-smile', src: 'assets/img/characters/ida-smile.webp', alt: 'Ida Teilmann lächelt' }),
    h('div', { class: 'epilog-glow', 'aria-hidden': 'true' }), box));
  playVoice('ida_05_epilog');
}

/** Urkunde mit Name, Zeit, Hinweisen, Erinnerungen und Auszeichnungen */
export function showCertificate(state, { onNewGame }) {
  setScene({ dust: 30, flowing: true });
  const minutes = elapsedMinutes(state);
  const mm = Math.floor(minutes), ss = Math.floor((minutes - mm) * 60);
  const hints = hintsUsed(state);
  const memories = MEMORIES.filter((m) => state.found.includes(m.id)).length;
  const inTime = minutes <= CONFIG.clock.durationMinutes;
  const badges = [];
  if (memories === MEMORIES.length) badges.push(t('cert.chronicler'));
  if (!inTime) badges.push(t('cert.nightshift'));
  const stars = 3 - (hints > 6 ? 2 : hints > 2 ? 1 : 0);
  const card = h('div', { class: 'certificate' },
    h('img', { class: 'cert-bg', src: 'assets/img/ui/certificate.webp', alt: '' }),
    h('div', { class: 'cert-content' },
      h('h2', { class: 'cert-title', text: t('cert.title') }),
      h('p', { class: 'cert-name', text: state.player }),
      h('p', { class: 'cert-body', text: t('cert.body') }),
      h('p', { class: 'cert-rank', text: t('cert.rank') }),
      h('div', { class: 'cert-stars', 'aria-label': `${stars} von 3 Sternen` }, [0, 1, 2].map((i) => h('span', { class: i < stars ? 'on' : '', text: '★' }))),
      h('dl', { class: 'cert-stats' },
        h('dt', { text: t('cert.time') }), h('dd', { text: `${mm}:${String(ss).padStart(2, '0')} min` }),
        h('dt', { text: t('cert.hints') }), h('dd', { text: String(hints) }),
        h('dt', { text: t('cert.memories') }), h('dd', { text: `${memories} / ${MEMORIES.length}` })),
      badges.length ? h('p', { class: 'cert-badges' }, badges.map((b) => h('span', { class: 'cert-badge', text: b }))) : null,
      state.teacher.skipped.length ? h('p', { class: 'cert-skipped', text: `${state.teacher.skipped.length} × ${t('cert.skipped')}` }) : null,
      h('p', { class: 'cert-date', text: new Date(state.clock.finishedAt || Date.now()).toLocaleDateString('de-DE') })));
  scene().replaceChildren(h('section', { class: 'screen cert-screen' },
    h('img', { class: 'bg blur warm', src: ROOMS['e0-hall'].background, alt: '' }), card,
    h('div', { class: 'cert-actions' },
      h('button', { class: 'btn-plain', type: 'button', text: t('cert.print'), onclick: () => window.print() }),
      h('button', { class: 'btn-brass', type: 'button', text: t('cert.newGame'), onclick: onNewGame }))));
  sfx('success');
}
