// Rätseloberfläche R3b: fünf Buchstabenringe an der Falltür, Losungswort aus den Fremden von R3a.
import { h, caption } from '../components.js';
import { clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { checkWord } from '../../math/r3-books.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { PUZZLES } from '../../data/puzzles.js';
import { wait } from './shared.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function mountLetterRings(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solved = () => store.state.solved.includes(puzzle.id);
  let busy = false;
  const layer = h('div', { class: 'lr-layer' });
  const letters = [];

  cu.rings.forEach((c, i) => {
    const disp = h('span', { class: 'lr-letter', 'aria-live': 'polite' });
    const up = h('button', { class: 'lr-arrow up', type: 'button', 'aria-label': `${t('r3b.ringUp')} (Ring ${i + 1})`, style: { left: c.x - 40 + 'px', top: c.y - cu.ringRadius - 96 + 'px' }, onclick: () => turn(i, 1) }, '▲');
    const down = h('button', { class: 'lr-arrow down', type: 'button', 'aria-label': `${t('r3b.ringDown')} (Ring ${i + 1})`, style: { left: c.x - 40 + 'px', top: c.y + cu.ringRadius + 16 + 'px' }, onclick: () => turn(i, -1) }, '▼');
    const ring = h('div', { class: 'lr-ring', style: { left: c.x - 64 + 'px', top: c.y - 64 + 'px' } }, disp);
    // Wischen auf dem Ring dreht ebenfalls
    let y0 = null;
    ring.addEventListener('pointerdown', (e) => { y0 = e.clientY; ring.setPointerCapture(e.pointerId); });
    ring.addEventListener('pointerup', (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 18) turn(i, dy < 0 ? 1 : -1); });
    letters.push(disp);
    layer.append(up, ring, down);
  });
  const knob = h('button', { class: 'lr-knob', type: 'button', 'aria-label': t('r3b.knob'), title: t('r3b.knob'),
    style: { left: cu.knob.x - cu.knob.r + 'px', top: cu.knob.y - cu.knob.r + 'px', width: cu.knob.r * 2 + 'px', height: cu.knob.r * 2 + 'px' }, onclick: () => pull() });
  layer.append(knob);
  root.replaceChildren(layer);

  function turn(i, d) {
    if (busy || solved()) return;
    store.update((s) => { const l = s.puzzles[puzzle.id].letters; l[i] = (l[i] + d + 26) % 26; });
    sfx('tap'); render();
  }
  function render() { ps().letters.forEach((k, i) => { letters[i].textContent = ALPHABET[k]; }); }

  async function pull() {
    if (busy || solved()) return;
    busy = true;
    knob.classList.add('pulled'); sfx('unlock');
    await wait(500);
    knob.classList.remove('pulled');
    const word = ps().letters.map((k) => ALPHABET[k]).join('');
    if (checkWord(PUZZLES[puzzle.source], word)) {
      sfx('success'); caption(t('r3b.solved'), 3500);
      layer.classList.add('open');
      await wait(1800);
      cb.onSolved();
      return;
    }
    sfx('wrong');
    store.update((s) => { const p = s.puzzles[puzzle.id]; p.fails++; p.wrong = [...(p.wrong || []), word].slice(-40); });
    layer.classList.add('shake'); await wait(500); layer.classList.remove('shake');
    caption(t('r3b.wrong'), 3500);
    cb.onFail(ps().fails);
    busy = false;
  }
  render();
}
