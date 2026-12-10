// Rätseloberfläche R1: Glasscherben in die Schlüssellöcher der Mosaiktür stecken.
import { h, frac, richText, caption } from '../components.js';
import { mosaicSvg, lightUp } from '../mosaic.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { check } from '../../math/r1-mosaic.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';

const SHARD_IMG = { red: 'assets/img/items/shard-red.webp', blue: 'assets/img/items/shard-blue.webp', yellow: 'assets/img/items/shard-yellow.webp' };

/**
 * Baut die Rätseloberfläche in den Container der Nahansicht.
 * @param {HTMLElement} root  Bühnenebene der Nahansicht
 * @param {object} puzzle     Daten aus PUZZLES.R1
 * @param {object} cu         Layout aus CLOSEUPS['c7-door']
 * @param {{onSolved: Function, onFail: Function}} cb
 */
export function mountMosaicDoor(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solvedAlready = store.state.solved.includes(puzzle.id);
  let busy = false;

  const svg = mosaicSvg(puzzle.grid, { w: cu.window.w, h: cu.window.h, lead: 9 });
  const win = h('div', { class: 'cu-window', style: pos(cu.window) }, svg);

  const plate = h('div', { class: 'cu-plate', style: pos(cu.plate) });
  const slots = {};
  for (const hole of puzzle.keyholes) {
    const slot = h('button', { class: 'keyhole', type: 'button', 'aria-label': `${t('r1.keyholeLabel')} ${frac(hole.fraction).getAttribute('aria-label')}` },
      h('span', { class: 'keyhole-frac' }, frac(hole.fraction, 'engraved')),
      h('span', { class: 'keyhole-slot', 'aria-hidden': 'true' }, keyholeSvg(), h('img', { class: 'keyhole-shard', alt: '', hidden: true })));
    slots[hole.id] = slot;
    plate.append(slot);
    dropTarget(slot, hole.id, (shardId) => place(shardId, hole.id), () => { if (ps().placement[hole.id] && !busy) place(ps().placement[hole.id], null); });
  }

  const tray = h('div', { class: 'cu-tray', style: pos(cu.tray) }, h('span', { class: 'tray-label', text: t('r1.floor') }));
  const trayRow = h('div', { class: 'tray-row' });
  tray.append(trayRow);
  dropTarget(tray, 'tray', (shardId) => place(shardId, null));
  const shardBtns = {};
  for (const s of puzzle.shards) {
    const b = h('button', { class: `shard shard-${s.id}`, type: 'button', 'aria-label': t('r1.shardLabel')[s.id] }, h('img', { src: SHARD_IMG[s.id], alt: '' }));
    draggable(b, s.id);
    shardBtns[s.id] = b;
    trayRow.append(b);
  }

  const note = h('div', { class: 'cu-note', style: { left: cu.noteCard.x + 'px', top: cu.noteCard.y + 'px' } },
    h('p', {}, richText(t('note.r1'))));

  root.replaceChildren(win, plate, tray, note);

  function place(shardId, holeId) {
    if (busy || store.state.solved.includes(puzzle.id)) return;
    store.update((s) => {
      const pl = s.puzzles[puzzle.id].placement;
      const from = Object.keys(pl).find((k) => pl[k] === shardId);
      if (holeId) {
        const prev = pl[holeId];
        if (from) pl[from] = prev || null; // Tausch, falls das Ziel belegt war
        else if (prev) { /* vorherige Scherbe geht zurück auf den Boden */ }
        pl[holeId] = shardId;
      } else if (from) pl[from] = null;
    }, 'r1-place');
    sfx(holeId ? 'place' : 'tap');
    render();
    const result = check(puzzle, ps().placement);
    if (result.complete) evaluate(result);
  }

  function render() {
    const pl = ps().placement;
    for (const hole of puzzle.keyholes) {
      const img = slots[hole.id].querySelector('.keyhole-shard');
      const sh = pl[hole.id];
      img.hidden = !sh; if (sh) img.src = SHARD_IMG[sh];
      slots[hole.id].classList.toggle('filled', !!sh);
    }
    const used = new Set(Object.values(pl).filter(Boolean));
    for (const [id, b] of Object.entries(shardBtns)) { b.hidden = used.has(id); }
  }

  async function evaluate(result) {
    busy = true;
    await wait(450);
    if (result.solved) {
      sfx('unlock');
      plate.classList.add('turned');
      await lightUp(svg, () => sfx('pane'));
      win.classList.add('blaze');
      sfx('success');
      caption(t('r1.solved'), 3500);
      await wait(1900);
      cb.onSolved();
    } else {
      sfx('wrong');
      plate.classList.add('shake');
      await wait(520);
      plate.classList.remove('shake');
      store.update((s) => { s.puzzles[puzzle.id].placement = { k1: null, k2: null, k3: null }; s.puzzles[puzzle.id].fails++; }, 'r1-fail');
      render();
      caption(t('r1.wrong'), 4000);
      cb.onFail(ps().fails);
      busy = false;
    }
  }

  if (solvedAlready) { svg.classList.add('all-lit'); svg.querySelectorAll('.pane').forEach((p) => p.classList.add('lit')); }
  render();
}

const pos = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function keyholeSvg() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 40 64'); s.setAttribute('class', 'keyhole-svg');
  s.innerHTML = '<ellipse cx="20" cy="32" rx="19" ry="30" fill="#6b4a17" opacity=".55"/><circle cx="20" cy="22" r="9" fill="#120b05"/><path d="M14 26 L11 52 H29 L26 26 Z" fill="#120b05"/>';
  return s;
}
