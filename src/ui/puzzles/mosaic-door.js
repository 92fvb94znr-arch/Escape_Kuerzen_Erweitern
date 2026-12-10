// Rätseloberfläche R1: Glasscherben in die Schlüssellöcher der Mosaiktür stecken.
import { h, frac, richText, caption } from '../components.js';
import { mosaicSvg, lightUp } from '../mosaic.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { check, colorShares } from '../../math/r1-mosaic.js';
import { reduce, equals } from '../../math/fraction.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';

const SHARD_IMG = { red: 'assets/img/items/shard-red.webp', blue: 'assets/img/items/shard-blue.webp', yellow: 'assets/img/items/shard-yellow.webp' };
const SWATCH = { R: 'swatch-r', B: 'swatch-b', Y: 'swatch-y' };

/**
 * Baut die Rätseloberfläche in den Container der Nahansicht.
 * @param {HTMLElement} root  Bühnenebene der Nahansicht
 * @param {object} puzzle     Daten aus PUZZLES (Typ "mosaic-door")
 * @param {object} cu         Layout aus CLOSEUPS
 * @param {{onSolved: Function, onFail: Function}} cb
 */
export function mountMosaicDoor(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solvedAlready = store.state.solved.includes(puzzle.id);
  let busy = false, lockTimer = null;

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
    dropTarget(slot, hole.id, (shardId) => place(shardId, hole.id), () => { if (ps().placement[hole.id] && !busy && !locked()) place(ps().placement[hole.id], null); });
  }

  const label = h('span', { class: 'tray-label', text: t('r1.floor') });
  const tray = h('div', { class: 'cu-tray', style: pos(cu.tray) }, label);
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

  // ---------- Sperrzeit nach Fehlversuchen ----------
  const locked = () => ps().lockUntil > Date.now();
  function updateLock() {
    const rest = Math.ceil((ps().lockUntil - Date.now()) / 1000);
    const on = rest > 0;
    tray.classList.toggle('locked', on);
    for (const b of Object.values(shardBtns)) b.disabled = on;
    label.textContent = on ? `${t('r1.locked')} · ${rest} s` : t('r1.floor');
    if (!on) { clearInterval(lockTimer); lockTimer = null; }
  }
  function startLock() { updateLock(); clearInterval(lockTimer); lockTimer = setInterval(() => { if (!root.isConnected) return clearInterval(lockTimer); updateLock(); }, 250); }

  function place(shardId, holeId) {
    if (busy || locked() || store.state.solved.includes(puzzle.id)) return;
    store.update((s) => {
      const pl = s.puzzles[puzzle.id].placement;
      const from = Object.keys(pl).find((k) => pl[k] === shardId);
      if (holeId) {
        const prev = pl[holeId];
        if (from) pl[from] = prev || null; // Tausch, falls das Ziel belegt war
        pl[holeId] = shardId;              // eine verdrängte Scherbe geht zurück auf den Boden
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
    for (const [id, b] of Object.entries(shardBtns)) b.hidden = used.has(id);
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
      tray.hidden = true;
      showProof();
    } else {
      sfx('wrong');
      plate.classList.add('shake');
      await wait(520);
      plate.classList.remove('shake');
      const wrongPairs = wrongAssignments(puzzle, ps().placement);
      store.update((s) => {
        const p = s.puzzles[puzzle.id];
        p.wrong = [...p.wrong, ...wrongPairs].slice(-40);
        p.placement = Object.fromEntries(puzzle.keyholes.map((k) => [k.id, null]));
        p.fails++;
        const secs = puzzle.lockSeconds[Math.min(p.fails, puzzle.lockSeconds.length) - 1];
        p.lockUntil = Date.now() + secs * 1000;
      }, 'r1-fail');
      render();
      startLock();
      caption(t('r1.wrong'), 4000, 'side');
      cb.onFail(ps().fails);
      busy = false;
    }
  }

  // ---------- Lösungsmoment: Warum passt jeder Schlüssel? ----------
  function showProof() {
    const shares = colorShares(puzzle.grid);
    const order = puzzle.shards.map((s) => s.color);
    const rows = order.map((c, i) => {
      const raw = shares[c];
      const red = reduce(raw);
      const reducible = red[1] !== raw[1];
      return h('li', { class: 'proof-row', style: { animationDelay: `${0.35 + i * 0.6}s` } },
        h('span', { class: `proof-swatch ${SWATCH[c]}`, 'aria-hidden': 'true' }),
        h('span', { class: 'proof-name', text: `${t('r1.colorName')[c]}:` }),
        h('span', { class: 'proof-count', text: `${raw[0]} ${t('r1.proofOf')} ${raw[1]} ${t('r1.proofPanes')}` }),
        h('span', { class: 'proof-eq', text: '=' }), frac(raw),
        reducible ? [h('span', { class: 'proof-eq', text: '=' }), frac(red, 'proof-final')] : h('span', { class: 'proof-note', text: t('r1.proofNoReduce') }));
    });
    const open = h('button', { class: 'btn-brass big', type: 'button', text: t('r1.open'), onclick: () => { open.disabled = true; openDoor(); } });
    const card = h('div', { class: 'proof-card', role: 'status' }, h('h3', { text: t('r1.proofTitle') }), h('ol', {}, rows), h('div', { class: 'proof-actions' }, open));
    root.append(card);
    document.body.classList.add('proof-open');
    setTimeout(() => open.focus({ preventScroll: true }), 2200);
  }

  async function openDoor() {
    sfx('unlock');
    const light = h('div', { class: 'door-light', 'aria-hidden': 'true' });
    root.append(light);
    requestAnimationFrame(() => light.classList.add('on'));
    await wait(1500);
    document.body.classList.remove('proof-open');
    cb.onSolved();
  }

  if (solvedAlready) { svg.classList.add('all-lit'); svg.querySelectorAll('.pane').forEach((p) => p.classList.add('lit')); }
  render();
  if (locked()) startLock();
}

/** Liste der falsch belegten Schlüssellöcher, z. B. ["Rot → 1/3"], für das Lehrkraftprotokoll */
function wrongAssignments(puzzle, placement) {
  const shares = colorShares(puzzle.grid);
  const color = Object.fromEntries(puzzle.shards.map((s) => [s.id, s.color]));
  return puzzle.keyholes.filter((k) => placement[k.id] && !equals(shares[color[placement[k.id]]], k.fraction))
    .map((k) => `${t('r1.colorName')[color[placement[k.id]]]} → ${k.fraction[0]}/${k.fraction[1]}`);
}

const pos = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function keyholeSvg() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 40 64'); s.setAttribute('class', 'keyhole-svg');
  s.innerHTML = '<ellipse cx="20" cy="32" rx="19" ry="30" fill="#6b4a17" opacity=".55"/><circle cx="20" cy="22" r="9" fill="#120b05"/><path d="M14 26 L11 52 H29 L26 26 Z" fill="#120b05"/>';
  return s;
}
