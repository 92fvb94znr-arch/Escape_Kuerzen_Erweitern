// Spielablauf: Zustandsautomat zwischen Titel, Prolog, Raum, Nahansicht, Übergang und Vorschau.
// Rätsel, Ausgänge und Texte kommen ausschließlich aus src/data/ und src/ui/puzzles/index.js.
import { store, createInitialState } from './state.js';
import { saveGame, deleteSave, loadGame } from './save.js';
import { check as cond } from './conditions.js';
import { openPuzzle, hintStatus } from './hints.js';
import { elapsedMinutes, towerTime } from './clock.js';
import { unlockAudio, setEnabled, sfx, playVoice, suspendAudio } from './audio.js';
import { stutter, setReducedMotion, pauseParticles } from './particles.js';
import { clearTargets, cancelSelection } from './input.js';
import { caption, hideCaption, showNote } from '../ui/components.js';
import { buildHud, updateHud, flashClock } from '../ui/hud.js';
import { openNotebook } from '../ui/notebook.js';
import { openSettings, openTeacher } from '../ui/dialogs.js';
import { showTitle, showProlog, showRoom, showCloseup, playTransition, showPreview } from '../ui/screens.js';
import { PUZZLE_UI } from '../ui/puzzles/index.js';
import { CONFIG } from '../data/config.js';
import { ROOMS, CLOSEUPS } from '../data/rooms.js';
import { PUZZLES } from '../data/puzzles.js';
import { MEMORIES } from '../data/items.js';
import { t } from '../data/texts.de.js';

let view = 'title';      // title | prolog | room | closeup | transition | preview
let glow = false;
let lastBellMinute = -1, lastStutter = 0;
const s = () => store.state;
const inGame = () => ['room', 'closeup', 'preview'].includes(view) && !!s().player;
const unsolvedHere = () => Object.values(PUZZLES).filter((p) => p.room === s().room && !s().solved.includes(p.id));

export function startGame() {
  buildHud(document.getElementById('hud'), {
    notebook: () => { glow = false; refreshHud(); openNotebook(view === 'closeup' ? 'hints' : 'task', refreshHud); },
    back: () => leaveCloseup(),
    settings: () => openSettings({ onSound: (v) => setEnabled(v), onMotion: applyMotion, onNewGame: newGame }),
    teacher: () => openTeacher({
      canSkip: () => inGame() && (view === 'room' || view === 'closeup') && unsolvedHere().length > 0,
      skip: () => { const p = unsolvedHere()[0]; if (p) solvePuzzle(p.id, true); },
      canResetClock: () => inGame() && !!s().clock.startedAt,
      resetClock, toggleDebug,
      deleteSave: () => { deleteSave(); location.reload(); },
    }),
  });
  store.subscribe((state) => { if (state.player) saveGame(state); refreshHud(); });
  window.addEventListener('pagehide', () => { if (s().player) saveGame(s(), true); });
  document.addEventListener('visibilitychange', () => { suspendAudio(document.hidden); pauseParticles(document.hidden); });
  setInterval(tick, 1000);
  applyMotion(s().settings.reducedMotion);
  toTitle();
}

function toTitle() {
  view = 'title';
  const saved = loadGame();
  showTitle({
    saved: saved && saved.player ? saved : null,
    onNew: (name) => { unlockAudio(); const fresh = createInitialState(); fresh.settings = { ...s().settings, debug: false }; fresh.player = name; fresh.phase = 'prolog'; store.replace(fresh); saveGame(fresh, true); toProlog(); },
    onContinue: () => { unlockAudio(); store.replace(saved); setEnabled(saved.settings.sound); applyMotion(saved.settings.reducedMotion); resume(); },
  });
  refreshHud();
}

function resume() {
  lastBellMinute = Math.floor(elapsedMinutes(s()));
  const p = s().phase;
  if (p === 'prolog') toProlog();
  else if (p === 'preview') toPreview(s().room);
  else enterRoom(s().room);
}

function toProlog() {
  view = 'prolog'; refreshHud();
  showProlog(s(), () => { store.update((x) => { x.phase = 'room'; x.flags.prologDone = true; }); enterRoom('e0-hall'); });
}

export function enterRoom(roomId) {
  if (ROOMS[roomId]?.preview) return toPreview(roomId);
  view = 'room'; clearTargets(); hideCaption();
  store.update((x) => { x.room = roomId; x.phase = 'room'; if (!x.visited.includes(roomId)) x.visited.push(roomId); });
  showRoom(s(), roomId, onHotspot);
  if (!s().flags.tipShown) store.update((x) => { x.flags.tipShown = true; });
  applyDebug();
  refreshHud();
}

function onHotspot(hs, key) {
  if (!s().used.includes(key)) store.update((x) => { x.used.push(key); });
  const a = hs.action;
  switch (a.type) {
    case 'text': {
      const solvedKey = a.textIfSolved && Object.keys(a.textIfSolved).find((id) => s().solved.includes(id));
      caption(t(solvedKey ? a.textIfSolved[solvedKey] : a.text));
      break;
    }
    case 'pickup': {
      sfx('pickup');
      const starts = a.startClock && !s().clock.startedAt;
      store.update((x) => { if (!x.inventory.includes(a.item)) x.inventory.push(a.item); if (starts) x.clock.startedAt = Date.now(); });
      showRoom(s(), s().room, onHotspot); applyDebug();
      caption(t(a.text), 7000);
      if (starts) { lastBellMinute = 0; setTimeout(() => { sfx('bell'); flashClock(); }, 500); }
      break;
    }
    case 'note':
      showNote({ title: a.title, text: a.text, voice: a.voice });
      break;
    case 'secret':
      if (!s().found.includes(a.memory)) {
        sfx('secret');
        store.update((x) => x.found.push(a.memory));
        caption(t(a.text));
        const mem = MEMORIES.find((m) => m.id === a.memory);
        setTimeout(() => showNote({ title: mem.title, text: mem.text, voice: mem.voice }), 900);
      } else caption(t(a.emptyText));
      break;
    case 'puzzleDoor':
      if (s().solved.includes(a.puzzle)) { caption(t(a.openText), 2500); setTimeout(() => goUp(a.exit), 1200); }
      else if (!cond(a.requires, s())) caption(t(a.lockedText));
      else openCloseup(a.closeup);
      break;
    case 'closeup':
      if (cond(a.requires, s())) openCloseup(a.closeup); else caption(t(a.lockedText));
      break;
  }
}

function openCloseup(id) {
  const cu = CLOSEUPS[id];
  const puzzle = PUZZLES[cu.puzzle];
  const mount = PUZZLE_UI[puzzle.type];
  if (!mount) throw new Error(`Keine Oberfläche für Rätseltyp ${puzzle.type}`);
  view = 'closeup'; hideCaption();
  store.update((x) => openPuzzle(x, puzzle.id));
  const ui = showCloseup(cu);
  mount(ui, puzzle, cu, {
    onSolved: () => solvePuzzle(puzzle.id, false),
    onFail: (fails) => { if (fails >= CONFIG.hints.glowAfterFails && hintStatus(s(), puzzle.id)?.ready) { glow = true; refreshHud(); } },
  });
  refreshHud();
}

function leaveCloseup() { cancelSelection(); enterRoom(s().room); }

function solvePuzzle(id, skipped) {
  store.update((x) => {
    if (!x.solved.includes(id)) x.solved.push(id);
    if (skipped && !x.teacher.skipped.includes(id)) x.teacher.skipped.push(id);
  });
  glow = false;
  const exit = PUZZLES[id].onSolve?.exit;
  if (exit) goUp(exit); else enterRoom(s().room);
}

function goUp(exitId) {
  const exit = ROOMS[s().room]?.exits?.[exitId];
  if (!exit) return;
  view = 'transition'; clearTargets(); hideCaption(); refreshHud();
  playTransition(exit.label, () => enterRoom(exit.to), s().settings.reducedMotion);
}

function toPreview(roomId) {
  view = 'preview';
  store.update((x) => { x.phase = 'preview'; x.room = roomId; if (!x.visited.includes(roomId)) x.visited.push(roomId); });
  showPreview({ onBack: () => enterRoom('e0-hall'), onNew: newGame });
  refreshHud();
}

function newGame() {
  deleteSave();
  const fresh = createInitialState(); fresh.settings = { ...s().settings, debug: false };
  store.replace(fresh);
  toTitle();
}

function resetClock() { store.update((x) => { if (x.clock.startedAt) x.clock.startedAt = Date.now(); x.flags.overtimeShown = false; }); lastBellMinute = 0; }
function toggleDebug() { store.update((x) => { x.settings.debug = !x.settings.debug; }); applyDebug(); }
function applyDebug() { document.body.classList.toggle('debug', !!s().settings.debug); }
function applyMotion(on) { setReducedMotion(on); document.body.classList.toggle('reduced-motion', !!on); }

function refreshHud() {
  updateHud(s(), { inRoom: ['room', 'closeup', 'preview'].includes(view), inCloseup: view === 'closeup', glowNotebook: glow });
}

function tick() {
  refreshHud();
  if (!s().clock.startedAt || !inGame()) return;
  const e = elapsedMinutes(s());
  const minute = Math.floor(e);
  if (minute !== lastBellMinute) {
    if (CONFIG.clock.bellAtMinutes.includes(minute) && minute > lastBellMinute) sfx('bell');
    lastBellMinute = minute;
  }
  if (e >= CONFIG.clock.stutterFromMinute && !s().settings.reducedMotion) {
    const every = e >= CONFIG.clock.warnFromMinute ? 30_000 : 60_000;
    if (Date.now() - lastStutter > every) {
      lastStutter = Date.now(); stutter(320);
      const st = document.getElementById('stage'); st.classList.add('stutter'); setTimeout(() => st.classList.remove('stutter'), 340);
    }
  }
  if (towerTime(s()).overtime && !s().flags.overtimeShown) {
    store.update((x) => { x.flags.overtimeShown = true; });
    sfx('bell'); playVoice('ida_04_mitternacht'); caption(t('clock.overtime'), 8000);
  }
}
