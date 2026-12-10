// Ziehen und Ablegen für Maus, Finger, Stift und Tastatur.
// Drei Wege: ziehen; antippen und Ziel antippen; Tab + Leertaste/Enter.
const targets = new Map();      // Element -> { id, onDrop }
let selected = null;            // { el, id }
let suppressClick = false;

function clearSelection() {
  if (selected) selected.el.classList.remove('is-selected');
  selected = null;
  document.body.classList.remove('has-selection');
}

export function cancelSelection() { clearSelection(); }

/** Macht ein Element zu einem ziehbaren Gegenstand */
export function draggable(el, id) {
  el.dataset.dragId = id;
  let start = null, ghost = null, rect = null;

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    rect = el.getBoundingClientRect();
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!ghost && Math.hypot(dx, dy) > 8) {
      clearSelection();
      ghost = el.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.className = el.className + ' drag-ghost';
      Object.assign(ghost.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px', margin: 0, transform: 'none', zIndex: 9999, pointerEvents: 'none' });
      document.body.appendChild(ghost);
      el.classList.add('is-dragging');
      document.body.classList.add('has-selection');
    }
    if (ghost) {
      ghost.style.left = rect.left + dx + 'px';
      ghost.style.top = rect.top + dy + 'px';
      highlightTarget(e.clientX, e.clientY);
    }
  });
  const end = (e) => {
    if (!start) return;
    if (ghost) {
      suppressClick = true; setTimeout(() => (suppressClick = false), 50);
      const t = targetAt(e.clientX, e.clientY);
      ghost.remove(); ghost = null;
      el.classList.remove('is-dragging');
      document.body.classList.remove('has-selection');
      highlightTarget(-1, -1);
      if (t) targets.get(t).onDrop(id);
    }
    start = null;
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', (e) => { if (ghost) { ghost.remove(); ghost = null; el.classList.remove('is-dragging'); } start = null; });

  el.addEventListener('click', (e) => {
    e.stopPropagation(); // nicht an ein umgebendes Ablageziel weiterreichen
    if (suppressClick) { e.preventDefault(); return; }
    if (selected && selected.el === el) { clearSelection(); return; }
    // Gegenstand ausgewählt und ein anderer Gegenstand in einem anderen Ablageziel angetippt:
    // das gilt als Antippen dieses Ziels (z. B. Buch zurück in die volle Ablage)
    if (selected) {
      const here = el.parentElement?.closest('[data-drop-id]'), from = selected.el.parentElement?.closest('[data-drop-id]');
      if (here && targets.has(here) && here !== from) { const item = selected.id; clearSelection(); targets.get(here).onDrop(item); return; }
    }
    clearSelection();
    selected = { el, id };
    el.classList.add('is-selected');
    document.body.classList.add('has-selection');
  });
}

/** Registriert ein Ablageziel */
export function dropTarget(el, id, onDrop, onEmptyClick) {
  el.dataset.dropId = id;
  targets.set(el, { id, onDrop });
  el.addEventListener('click', () => {
    if (!selected) { onEmptyClick?.(); return; }
    const item = selected.id;
    clearSelection();
    onDrop(item);
  });
}

export function clearTargets() { targets.clear(); clearSelection(); }

function targetAt(x, y) {
  for (const node of document.elementsFromPoint(x, y)) {
    const t = node.closest?.('[data-drop-id]');
    if (t && targets.has(t)) return t;
  }
  return null;
}
let lastHi = null;
function highlightTarget(x, y) {
  const t = x < 0 ? null : targetAt(x, y);
  if (t === lastHi) return;
  lastHi?.classList.remove('is-hover');
  t?.classList.add('is-hover');
  lastHi = t;
}

window.addEventListener('keydown', (e) => { if (e.key === 'Escape') clearSelection(); });
