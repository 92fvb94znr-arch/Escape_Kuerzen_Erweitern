// Rätseloberfläche R5: Herzteile in die Fassungen der drei Ringe setzen und die Zeiger stellen.
import { h, caption } from '../components.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { checkHeart } from '../../math/r5-heart.js';
import { getScale } from '../../core/stage.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { HEART_SLOTS } from '../../data/items.js';
import { fragmentSvg } from '../fragments.js';
import { lockHelper, pos, wait } from './shared.js';

const NS = 'http://www.w3.org/2000/svg';
const COLORS = { inner: '#e7c46a', middle: '#d0885a', outer: '#9fd3cf' };

export function mountHeart(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solved = () => store.state.solved.includes(puzzle.id);
  let busy = false;
  const slotOf = (fid) => HEART_SLOTS.find((s) => s.key === fid);
  const R = cu.radii, C = cu.center;

  // ---------- Ringe mit Strichen und Zeigern ----------
  const svg = document.createElementNS(NS, 'svg');
  const size = R.outer * 2 + 80;
  svg.setAttribute('viewBox', `${-size / 2} ${-size / 2} ${size} ${size}`);
  svg.setAttribute('class', 'ht-rings'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Drei Ringe: innen 12, Mitte 24, außen 60 Striche');
  Object.assign(svg.style, { left: C.x - size / 2 + 'px', top: C.y - size / 2 + 'px', width: size + 'px', height: size + 'px' });
  let rings = '';
  for (const r of puzzle.rings) {
    const rad = R[r.id];
    rings += `<circle r="${rad}" fill="none" stroke="#2a1d10" stroke-width="44"/><circle r="${rad}" fill="none" stroke="${COLORS[r.id]}" stroke-width="40" opacity=".16"/>`;
    for (let k = 0; k < r.marks; k++) {
      const a = (k / r.marks) * 2 * Math.PI - Math.PI / 2, long = k % r.long === 0;
      const r1 = rad - (long ? 18 : 11), r2 = rad + (long ? 18 : 11);
      rings += `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}" stroke="${k === 0 ? '#fff3c4' : COLORS[r.id]}" stroke-width="${k === 0 ? 5 : long ? 3.6 : 2}" stroke-linecap="round"/>`;
    }
    rings += `<text class="ht-ringcount" y="${rad + 6}" x="0" transform="rotate(180) translate(0 ${-2 * rad - 12})"></text>`;
  }
  svg.innerHTML = `<circle r="${R.outer + 34}" fill="#120d08" opacity=".55"/>${rings}<g class="ht-hands"></g><circle r="16" fill="#d9b064" stroke="#5a3a12" stroke-width="3"/>`;
  const hands = svg.querySelector('.ht-hands');
  const handEls = {};
  for (const r of puzzle.rings) {
    const l = document.createElementNS(NS, 'g');
    l.innerHTML = `<line x1="0" y1="18" x2="0" y2="${-R[r.id] + 4}" stroke="#1a120a" stroke-width="${r.id === 'inner' ? 12 : r.id === 'middle' ? 9 : 6}" stroke-linecap="round"/>
      <line x1="0" y1="14" x2="0" y2="${-R[r.id] + 6}" stroke="${COLORS[r.id]}" stroke-width="${r.id === 'inner' ? 7 : r.id === 'middle' ? 5 : 3}" stroke-linecap="round"/>
      <circle cy="${-R[r.id]}" r="9" fill="${COLORS[r.id]}" stroke="#1a120a" stroke-width="2"/>`;
    handEls[r.id] = l; hands.append(l);
  }

  // Zeiger per Ziehen auf dem Ring stellen
  let dragRing = null;
  const toStage = (e) => { const rect = document.getElementById('stage').getBoundingClientRect(); const s = getScale(); return [(e.clientX - rect.left) / s - C.x, (e.clientY - rect.top) / s - C.y]; };
  svg.addEventListener('pointerdown', (e) => {
    if (busy || solved() || lock.active()) return;
    const [x, y] = toStage(e), d = Math.hypot(x, y);
    let best = null, bd = 70;
    for (const r of puzzle.rings) { const dd = Math.abs(d - R[r.id]); if (dd < bd) { bd = dd; best = r; } }
    if (!best) return;
    dragRing = best; svg.setPointerCapture(e.pointerId); setFromAngle(x, y);
  });
  svg.addEventListener('pointermove', (e) => { if (dragRing) { const [x, y] = toStage(e); setFromAngle(x, y); } });
  const endDrag = () => { if (dragRing) { dragRing = null; sfx('tap'); } };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  function setFromAngle(x, y) {
    let a = Math.atan2(x, -y); if (a < 0) a += 2 * Math.PI;
    const p = Math.round((a / (2 * Math.PI)) * dragRing.marks) % dragRing.marks;
    if (p !== ps().pointers[dragRing.id]) { setPointer(dragRing.id, p); sfx('pane'); }
  }

  // ---------- Bedienfeld je Ring ----------
  const panel = h('div', { class: 'ht-panel', style: pos(cu.panel) });
  const ctl = {};
  for (const r of [...puzzle.rings].reverse()) {
    const socket = h('button', { class: 'ht-socket', type: 'button', 'aria-label': `${t('r5.socket')}: ${t(`r5.ring.${r.id}`)}` });
    dropTarget(socket, `socket-${r.id}`, (fid) => placeFragment(fid, r.id), () => { if (ps().sockets[r.id]) placeFragment(ps().sockets[r.id], null); });
    const val = h('output', { class: 'ht-value' });
    const box = h('div', { class: `ht-ctl ring-${r.id}` },
      h('div', { class: 'ht-ctl-head' }, h('span', { class: 'ht-swatch', style: { background: COLORS[r.id] } }), h('strong', { text: t(`r5.ring.${r.id}`) })),
      h('span', { class: 'ht-marks', text: `${r.marks} ${t('r5.marks')}` }),
      h('div', { class: 'ht-ctl-row' }, socket,
        h('div', { class: 'ht-stepper' },
          h('button', { type: 'button', 'aria-label': `${t('r5.prev')} (${t(`r5.ring.${r.id}`)})`, onclick: () => step(r, -1) }, '◀'),
          h('span', { class: 'ht-valbox' }, h('small', { text: t('r5.pointerShort') }), val),
          h('button', { type: 'button', 'aria-label': `${t('r5.next')} (${t(`r5.ring.${r.id}`)})`, onclick: () => step(r, 1) }, '▶'))));
    ctl[r.id] = { socket, val };
    panel.append(box);
  }

  // ---------- Herzteile ----------
  const tray = h('div', { class: 'ht-tray', style: pos(cu.tray) }, h('span', { class: 'tray-label', text: t('r5.tray') }));
  dropTarget(tray, 'ht-tray', (fid) => placeFragment(fid, null));
  const chips = {};
  for (const f of puzzle.fragments) {
    const slot = slotOf(f.id);
    const chip = h('button', { class: 'ht-chip', type: 'button', 'aria-label': `${t(slot.name)}: ${t(slot.label)}` },
      fragmentSvg(slot), h('span', { class: 'ht-chip-label', text: t(slot.label) }));
    draggable(chip, f.id); chips[f.id] = chip; tray.append(chip);
  }

  const crank = h('button', { class: 'ht-crank', type: 'button', style: pos(cu.crank), onclick: () => turnCrank() },
    h('img', { src: 'assets/img/items/crank.webp', alt: '' }), h('span', { class: 'lever-label', text: t('r5.crank') }));
  root.replaceChildren(svg, panel, tray, crank);

  const lock = lockHelper(ps, puzzle, (on, rest) => { crank.disabled = on; crank.querySelector('.lever-label').textContent = on ? `${t('r5.locked')} · ${rest} s` : t('r5.crank'); });

  function setPointer(id, p) { store.update((s) => { s.puzzles[puzzle.id].pointers[id] = p; }); render(); }
  function step(r, d) { if (busy || solved() || lock.active()) return; setPointer(r.id, (ps().pointers[r.id] + d + r.marks) % r.marks); sfx('pane'); }
  function placeFragment(fid, ringId) {
    if (busy || solved()) return;
    store.update((s) => {
      const so = s.puzzles[puzzle.id].sockets;
      const from = Object.keys(so).find((k) => so[k] === fid);
      if (ringId) { const prev = so[ringId]; if (from) so[from] = prev || null; so[ringId] = fid; } else if (from) so[from] = null;
    });
    sfx(ringId ? 'place' : 'tap'); render();
  }
  function render() {
    const st = ps();
    for (const r of puzzle.rings) {
      handEls[r.id].setAttribute('transform', `rotate(${(st.pointers[r.id] / r.marks) * 360})`);
      ctl[r.id].val.textContent = String(st.pointers[r.id]);
      const f = st.sockets[r.id];
      ctl[r.id].socket.replaceChildren(...(f ? [fragmentSvg(slotOf(f))] : []));
      ctl[r.id].socket.classList.toggle('filled', !!f);
    }
    const used = new Set(Object.values(st.sockets).filter(Boolean));
    for (const f of puzzle.fragments) chips[f.id].hidden = used.has(f.id) || !store.state.inventory.includes(f.item);
  }

  async function turnCrank() {
    if (busy || solved() || lock.active()) return;
    const res = checkHeart(puzzle, ps());
    if (!res.complete) { caption(t('r5.needsAll'), 4000); return; }
    busy = true;
    crank.classList.add('pulled'); sfx('unlock'); await wait(600); crank.classList.remove('pulled');
    if (res.solved) { svg.classList.add('spin'); sfx('success'); await wait(1600); cb.onSolved(); return; }
    sfx('wrong');
    svg.classList.add('twitch'); await wait(450); svg.classList.remove('twitch');
    const st = ps();
    lock.fail([puzzle.rings.map((r) => `${t(`r5.ring.${r.id}`)}: ${st.sockets[r.id]} auf ${st.pointers[r.id]}`).join(', ')]);
    const msg = ps().fails >= puzzle.countFeedbackAfter ? `${t('r5.wrong')} ${res.correctCount} ${t('r5.count')}` : t('r5.wrong');
    caption(msg, 5000);
    cb.onFail(ps().fails);
    busy = false;
  }
  render();
}
