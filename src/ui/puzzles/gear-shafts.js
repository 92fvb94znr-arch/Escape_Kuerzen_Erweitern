// Rätseloberfläche R2: Bruchetiketten und Übersetzungsräder an drei Wellen.
import { h, frac, richText, caption } from '../components.js';
import { draggable, dropTarget, clearTargets } from '../../core/input.js';
import { sfx } from '../../core/audio.js';
import { checkShafts } from '../../math/r2-gears.js';
import { store } from '../../core/state.js';
import { t } from '../../data/texts.de.js';
import { lockHelper, pos, wait } from './shared.js';
import { noteButton } from './shared.js';

export function mountGearShafts(root, puzzle, cu, cb) {
  clearTargets();
  const ps = () => store.state.puzzles[puzzle.id];
  const solved = () => store.state.solved.includes(puzzle.id);
  const tagById = Object.fromEntries(puzzle.tags.map((x) => [x.id, x]));
  const gearById = Object.fromEntries(puzzle.gears.map((x) => [x.id, x]));
  let busy = false;

  const note = noteButton(cu, 'note.r2', 'ida_13_wellen');
  const layer = h('div', { class: 'gs-layer' });

  // Anzeigen mit 24 Strichen und Etikettenfassung in der Mitte
  const tagSlots = {}, mounts = {}, results = {};
  puzzle.shafts.forEach((s, i) => {
    const c = cu.dials[i];
    layer.append(dialSvg(c, cu.dialRadius, puzzle.marks, s.arc, s.name));
    const slot = h('button', { class: 'gs-tagslot', type: 'button', 'aria-label': `${t('r2.tagSlot')} ${s.name}`, style: { left: c.x - 70 + 'px', top: c.y - 64 + 'px' } });
    tagSlots[s.id] = slot; layer.append(slot);
    dropTarget(slot, `tag-${s.id}`, (id) => place('tags', id, s.id), () => takeBack('tags', s.id));
    const m = cu.mounts[i];
    const mount = h('button', { class: 'gs-mount', type: 'button', 'aria-label': `${t('r2.gearSlot')} ${s.name}`, style: { left: m.x - 80 + 'px', top: m.y - 80 + 'px' } });
    mounts[s.id] = mount; layer.append(mount);
    dropTarget(mount, `gear-${s.id}`, (id) => place('gears', id, s.id), () => takeBack('gears', s.id));
    results[s.id] = h('div', { class: 'gs-result', style: { left: m.x - 150 + 'px', top: m.y + 84 + 'px' }, hidden: true });
    layer.append(results[s.id]);
  });

  // Räder auf der Werkbank, Etiketten am Hakenbrett
  const gearBtns = {}, tagBtns = {};
  puzzle.gears.forEach((g, i) => {
    const b = gearButton(g); b.classList.add('gs-loose');
    Object.assign(b.style, { left: cu.gearRow.x + i * 94 + 'px', top: cu.gearRow.y + 'px' });
    draggable(b, g.id); gearBtns[g.id] = b; layer.append(b);
  });
  puzzle.tags.forEach((tg, i) => {
    const b = tagButton(tg); b.classList.add('gs-loose');
    Object.assign(b.style, { left: cu.hooks[i].x - 65 + 'px', top: cu.hooks[i].y - 40 + 'px' });
    draggable(b, tg.id); tagBtns[tg.id] = b; layer.append(b);
  });
  layer.append(h('span', { class: 'gs-row-label tray-label', style: { left: cu.gearRow.x + 'px', top: cu.gearRow.y - 34 + 'px' }, text: t('r2.gearRow') }));
  const bench = h('div', { class: 'gs-bench', style: { left: '240px', top: '780px', width: '1440px', height: '300px' } });
  layer.prepend(bench);
  dropTarget(bench, 'bench', (id) => { const kind = id.startsWith('t') ? 'tags' : 'gears'; const from = findShaft(kind, id); if (from) takeBack(kind, from); });

  const lever = h('button', { class: 'gs-lever', type: 'button', style: pos(cu.lever) },
    h('img', { src: 'assets/img/items/lever.webp', alt: '' }), h('span', { class: 'lever-label', text: t('r2.lever') }));
  lever.addEventListener('click', () => pull());
  layer.append(lever);

  root.replaceChildren(note, layer);
  const lock = lockHelper(ps, puzzle, (on, rest) => {
    lever.disabled = on;
    lever.querySelector('.lever-label').textContent = on ? `${t('r2.locked')} · ${rest} s` : t('r2.lever');
    layer.classList.toggle('locked', on);
  });

  function findShaft(kind, id) { const m = ps()[kind]; return Object.keys(m).find((k) => m[k] === id) || null; }

  function place(kind, id, shaftId) {
    if (busy || solved() || lock.active()) return;
    if ((kind === 'tags') !== id.startsWith('t')) { sfx('wrong'); return; } // Rad gehört nicht an die Etikettenfassung und umgekehrt
    store.update((st) => {
      const m = st.puzzles[puzzle.id][kind];
      const from = Object.keys(m).find((k) => m[k] === id);
      const prev = m[shaftId];
      if (from) m[from] = prev || null;
      m[shaftId] = id;
      st.puzzles[puzzle.id].checked = false;
    });
    sfx('place'); render();
  }
  function takeBack(kind, shaftId) {
    if (busy || solved() || lock.active() || !ps()[kind][shaftId]) return;
    store.update((st) => { st.puzzles[puzzle.id][kind][shaftId] = null; st.puzzles[puzzle.id].checked = false; });
    sfx('tap'); render();
  }

  function render() {
    const st = ps();
    const usedTags = new Set(Object.values(st.tags).filter(Boolean));
    const usedGears = new Set(Object.values(st.gears).filter(Boolean));
    for (const [id, b] of Object.entries(tagBtns)) b.hidden = usedTags.has(id);
    for (const [id, b] of Object.entries(gearBtns)) b.hidden = usedGears.has(id);
    const res = checkShafts(puzzle, st);
    for (const s of puzzle.shafts) {
      const tg = st.tags[s.id], gr = st.gears[s.id];
      tagSlots[s.id].replaceChildren(...(tg ? [tagButton(tagById[tg], true)] : []));
      tagSlots[s.id].classList.toggle('filled', !!tg);
      mounts[s.id].replaceChildren(...(gr ? [gearButton(gearById[gr], true)] : []));
      mounts[s.id].classList.toggle('filled', !!gr);
      const r = res.shafts.find((x) => x.id === s.id);
      const show = st.checked && r.complete;
      results[s.id].hidden = !show;
      mounts[s.id].classList.toggle('spinning', (show && r.correct) || solved());
      if (show) {
        const f = tagById[tg].fraction, k = gearById[gr].factor;
        results[s.id].className = `gs-result ${r.correct ? 'ok' : 'bad'}`;
        results[s.id].replaceChildren(frac([`${f[0]}·${k}`, `${f[1]}·${k}`]), h('span', { text: '=' }), frac(r.result),
          h('span', { class: 'gs-verdict', text: r.correct ? `✓ ${t('r2.fits')}` : t('r2.noFit') }));
      }
    }
  }

  async function pull() {
    if (busy || solved() || lock.active()) return;
    const res = checkShafts(puzzle, ps());
    if (!res.complete) { caption(t('r2.leverNeedsAll'), 4000, 'side'); return; }
    busy = true;
    sfx('unlock');
    lever.classList.add('pulled');
    store.update((st) => { st.puzzles[puzzle.id].checked = true; });
    render();
    await wait(700);
    lever.classList.remove('pulled');
    if (res.solved) {
      sfx('success');
      caption(t('r2.solved'), 4000, 'side');
      await wait(2600);
      cb.onSolved();
      return;
    }
    sfx('wrong');
    const wrong = res.shafts.filter((x) => !x.correct).map((x) => {
      const s = puzzle.shafts.find((y) => y.id === x.id);
      const f = tagById[ps().tags[x.id]].fraction;
      return `Welle ${s.name}: ${f[0]}/${f[1]} mit ${gearById[ps().gears[x.id]].factor}`;
    });
    lock.fail(wrong);
    caption(t('r2.wrong'), 4500, 'side');
    cb.onFail(ps().fails);
    busy = false;
  }

  render();
}

function dialSvg(c, r, marks, arc, name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const size = r * 2 + 20;
  s.setAttribute('viewBox', `${-r - 10} ${-r - 10} ${size} ${size}`);
  s.setAttribute('class', 'gs-dial'); s.setAttribute('role', 'img');
  s.setAttribute('aria-label', `Welle ${name}: ${t('r2.dialLabel')} ${arc}`);
  Object.assign(s.style, { left: c.x - r - 10 + 'px', top: c.y - r - 10 + 'px', width: size + 'px', height: size + 'px' });
  const a0 = -Math.PI / 2, step = (2 * Math.PI) / marks;
  const pt = (rad, k) => [Math.cos(a0 + k * step) * rad, Math.sin(a0 + k * step) * rad];
  const band = (from, to) => {
    const [x1, y1] = pt(r - 14, from), [x2, y2] = pt(r - 14, to);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r - 14} ${r - 14} 0 ${to - from > marks / 2 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  let ticks = '';
  for (let k = 0; k < marks; k++) {
    const long = k % 6 === 0;
    const [x1, y1] = pt(r - (long ? 34 : 26), k), [x2, y2] = pt(r - 4, k);
    // Strich 0 (oben) ist die dunkle Startmarke; die Striche 1 bis arc sind golden: genau „arc von 24 Strichen golden“
    const gold = k >= 1 && k <= arc;
    const line = (stroke, w) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
    ticks += gold ? line('#5a3a08', long ? 9 : 7.5) + line('#ffc93c', long ? 5.5 : 4.5) : line('#3a2810', long ? 5 : 3.2);
  }
  s.innerHTML = `<circle r="${r}" fill="#e9d6a6" stroke="#6e4b15" stroke-width="6"/>
    <circle r="${r - 40}" fill="#d8bf86" stroke="#8a6a2e" stroke-width="2"/>
    <path d="${band(0, arc)}" fill="none" stroke="#f6dc8e" stroke-width="30"/>
    ${ticks}
    <text y="${-r + 58}" text-anchor="middle" class="gs-dial-name">${name}</text>`;
  return s;
}

function gearButton(g, small = false) {
  const el = h(small ? 'span' : 'button', { class: `gs-gear${small ? ' in-mount' : ''}`, ...(small ? {} : { type: 'button' }), 'aria-label': `Übersetzungsrad: ${t('r2.gearLabel')} ${g.factor}` },
    h('img', { src: 'assets/img/items/gear.webp', alt: '' }),
    h('span', { class: 'gs-gear-label' }, small ? h('small', { text: t('r2.gearLabel') }) : null, h('b', { text: g.factor })));
  return el;
}

function tagButton(tg, small = false) {
  return h(small ? 'span' : 'button', { class: `gs-tag${small ? ' in-slot' : ''}`, ...(small ? {} : { type: 'button' }), 'aria-label': `Bruchetikett ${tg.fraction[0]}/${tg.fraction[1]}` },
    h('img', { src: 'assets/img/items/tag.webp', alt: '' }), h('span', { class: 'gs-tag-frac' }, frac(tg.fraction, 'engraved')));
}
