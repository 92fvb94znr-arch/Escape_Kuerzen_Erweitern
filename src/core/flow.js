// Spielablauf: Zustandsautomat zwischen Titel, Prolog, Raum, Nahansicht, Übergang, Herzteil und Ende.
// Rätsel, Ausgänge und Texte kommen ausschließlich aus src/data/ und src/ui/puzzles/index.js.
import { store, createInitialState } from './state.js';
import { saveGame, deleteSave, loadGame } from './save.js';
import { check as cond } from './conditions.js';
import { openPuzzle, hintStatus, hintsUsed } from './hints.js';
import { elapsedMinutes, towerTime } from './clock.js';
import { unlockAudio, setEnabled, setMusic, sfx, playVoice, suspendAudio } from './audio.js';
import { stutter, setReducedMotion, pauseParticles } from './particles.js';
import { clearTargets, cancelSelection } from './input.js';
import { caption, hideCaption, showNote } from '../ui/components.js';
import { buildHud, updateHud, flashClock } from '../ui/hud.js';
import { openNotebook } from '../ui/notebook.js';
import { openSettings, openTeacher } from '../ui/dialogs.js';
import { showTitle, showProlog, showRoom, showCloseup, playTransition, showFragment } from '../ui/screens.js';
import { showFinale, showEpilog, showCertificate } from '../ui/ending.js';
import { PUZZLE_UI, VIEW_UI } from '../ui/puzzles/index.js';
import { CONFIG } from '../data/config.js';
import { ROOMS, CLOSEUPS } from '../data/rooms.js';
import { PUZZLES } from '../data/puzzles.js';
import { MEMORIES, HEART_SLOTS } from '../data/items.js';
import { t } from '../data/texts.de.js';

let view = 'title';      // title | prolog | room | closeup | transition | fragment | ending
let glow = false;
let openCloseupId = null;
let lastBellMinute = -1, lastStutter = 0;
const s = () => store.state;
const inGame = () => ['room', 'closeup'].includes(view) && !!s().player;
const unsolvedHere = () => Object.values(PUZZLES).filter((p) => p.room === s().room && !s().solved.includes(p.id));

export function startGame() {
  buildHud(document.getElementById('hud'), {
    notebook: () => {
      glow = false; refreshHud();
      const before = hintsUsed(s());
      // Neue Hinweisstufe in einer Nahansicht: Oberfläche neu aufbauen, damit sichtbare Hilfen (z. B. Kreidegitter) erscheinen
      let travelling = false;
      openNotebook(view === 'closeup' ? 'hints' : 'task', () => { refreshHud(); if (!travelling && view === 'closeup' && hintsUsed(s()) !== before) openCloseup(openCloseupId); },
        { onTravel: inGame() ? (roomId) => { travelling = true; travelTo(roomId); } : null });
    },
    back: () => leaveCloseup(),
    settings: () => openSettings({ onSound: (v) => setEnabled(v), onMusic: (v) => setMusic(v), onMotion: applyMotion, onNewGame: newGame }),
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
  // Antippen einer freien Stelle schließt eine Meldung
  document.getElementById('scene').addEventListener('pointerdown', (e) => { if (!e.target.closest('.hotspot')) hideCaption(); });
  applyMotion(s().settings.reducedMotion);
  toTitle();
}

function toTitle() {
  view = 'title';
  const saved = loadGame();
  showTitle({
    saved: saved && saved.player ? saved : null,
    onNew: (name) => { unlockAudio(); const fresh = createInitialState(); fresh.settings = { ...s().settings, debug: false }; fresh.player = name; fresh.phase = 'prolog'; store.replace(fresh); saveGame(fresh, true); toProlog(); },
    onContinue: () => { setMusic(saved.settings.music !== false); unlockAudio(); store.replace(saved); setEnabled(saved.settings.sound); applyMotion(saved.settings.reducedMotion); resume(); },
  });
  refreshHud();
}

function resume() {
  lastBellMinute = Math.floor(elapsedMinutes(s()));
  const p = s().phase;
  if (p === 'prolog') toProlog();
  else if (p === 'finale' || p === 'epilog') toEpilog();
  else if (p === 'certificate') toCertificate();
  else enterRoom(s().room);
}

function toProlog() {
  view = 'prolog'; refreshHud();
  showProlog(s(), () => { store.update((x) => { x.phase = 'room'; x.flags.prologDone = true; }); enterRoom('e0-hall'); });
}

export function enterRoom(roomId) {
  view = 'room'; clearTargets(); hideCaption();
  store.update((x) => { x.room = roomId; x.phase = 'room'; if (!x.visited.includes(roomId)) x.visited.push(roomId); });
  showRoom(s(), roomId, onHotspot);
  if (!s().flags.tipShown) store.update((x) => { x.flags.tipShown = true; });
  applyDebug();
  refreshHud();
}

// Meldungen zu einem Gegenstand erscheinen auf der anderen Bildschirmhälfte, damit sie ihn nicht verdecken
const awayFrom = (hs) => (hs.shape.y + hs.shape.h / 2 > 520 ? 'top' : 'bottom');

function onHotspot(hs, key) {
  const where = awayFrom(hs);
  if (!s().used.includes(key)) store.update((x) => { x.used.push(key); });
  const a = hs.action;
  switch (a.type) {
    case 'text': {
      const solvedKey = a.textIfSolved && Object.keys(a.textIfSolved).find((id) => s().solved.includes(id));
      caption(t(solvedKey ? a.textIfSolved[solvedKey] : a.text), 6000, where);
      break;
    }
    case 'pickup': {
      sfx('pickup');
      const starts = a.startClock && !s().clock.startedAt;
      store.update((x) => { if (!x.inventory.includes(a.item)) x.inventory.push(a.item); if (starts) x.clock.startedAt = Date.now(); });
      showRoom(s(), s().room, onHotspot); applyDebug();
      caption(t(a.text), 7000, where);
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
        caption(t(a.text), 6000, where);
        const mem = MEMORIES.find((m) => m.id === a.memory);
        setTimeout(() => showNote({ title: mem.title, text: mem.text, voice: mem.voice }), 900);
      } else caption(t(a.emptyText), 6000, where);
      break;
    case 'puzzleDoor':
      if (s().solved.includes(a.puzzle)) { caption(t(a.openText), 2500, where); setTimeout(() => goUp(a.exit), 1200); }
      else if (!cond(a.requires, s())) caption(t(a.lockedText), 6000, where);
      else openCloseup(a.closeup);
      break;
    case 'closeup':
      if (cond(a.requires, s())) openCloseup(a.closeup); else caption(t(a.lockedText), 6000, where);
      break;
  }
}

function openCloseup(id) {
  const cu = CLOSEUPS[id];
  // Bei mehrstufigen Nahansichten (Sternwarte) gilt die erste noch offene Aufgabe
  const puzzle = PUZZLES[cu.puzzles.find((p) => !s().solved.includes(p)) || cu.puzzles[cu.puzzles.length - 1]];
  const mount = cu.view ? VIEW_UI[cu.view] : PUZZLE_UI[puzzle.type];
  if (!mount) throw new Error(`Keine Oberfläche für ${cu.view || puzzle.type}`);
  view = 'closeup'; openCloseupId = id; hideCaption();
  const firstTime = !s().hints[puzzle.id] && !s().solved.includes(puzzle.id) && !cu.view;
  store.update((x) => openPuzzle(x, puzzle.id));
  const ui = showCloseup(cu);
  mount(ui, puzzle, cu, {
    onSolved: () => solvePuzzle(puzzle.id, false),
    onFail: (fails) => { if (fails >= CONFIG.hints.glowAfterFails && hintStatus(s(), puzzle.id)?.ready) { glow = true; refreshHud(); } },
  });
  refreshHud();
  // Jede Aufgabe beginnt mit Idas Notiz (beim ersten Öffnen), vorgelesen, wenn eine Aufnahme da ist
  const n = puzzle.note;
  if (firstTime && n) showNote({ title: n.title || `${n.text}.title`, text: n.text, voice: n.voice });
}

function leaveCloseup() { cancelSelection(); enterRoom(s().room); }

function solvePuzzle(id, skipped) {
  const puzzle = PUZZLES[id];
  const grant = puzzle.onSolve?.grant;
  store.update((x) => {
    if (!x.solved.includes(id)) x.solved.push(id);
    if (skipped && !x.teacher.skipped.includes(id)) x.teacher.skipped.push(id);
    if (grant && !x.inventory.includes(grant)) x.inventory.push(grant);
    // Überspringen von R5 durch die Lehrkraft: fehlende Herzteile gelten als gefunden
    if (puzzle.onSolve?.finale) for (const f of puzzle.fragments || []) if (!x.inventory.includes(f.item)) x.inventory.push(f.item);
  });
  glow = false;
  const next = () => {
    if (puzzle.onSolve?.finale) return toFinale();
    const exit = puzzle.onSolve?.exit;
    if (exit) return goUp(exit);
    // In der Nahansicht bleiben (R3a: die Fremden sollen sichtbar bleiben) oder
    // weitere Aufgabe in derselben Nahansicht (Sternwarte R4a → R4b → R4c)
    const cu = CLOSEUPS[openCloseupId];
    if (view === 'closeup' && cu && puzzle.onSolve?.stay) return openCloseup(openCloseupId);
    if (view === 'closeup' && cu && cu.room === s().room && cu.puzzles.some((p) => !s().solved.includes(p))) return openCloseup(openCloseupId);
    enterRoom(s().room);
  };
  if (grant) { view = 'fragment'; refreshHud(); showFragment(HEART_SLOTS.find((h) => h.id === grant), next); }
  else next();
}

// Rückweg über die Turmkarte zu einer bereits besuchten Ebene
function travelTo(roomId) {
  const room = ROOMS[roomId];
  if (!room || !s().visited.includes(roomId) || roomId === s().room) return;
  cancelSelection();
  view = 'transition'; clearTargets(); hideCaption(); refreshHud();
  playTransition(`transition.floor${room.floor}`, () => enterRoom(roomId), s().settings.reducedMotion, room.floor < (ROOMS[s().room]?.floor ?? 0));
}

function toFinale() {
  view = 'ending'; clearTargets(); hideCaption();
  store.update((x) => { x.phase = 'finale'; if (x.clock.startedAt && !x.clock.finishedAt) x.clock.finishedAt = Date.now(); });
  saveGame(s(), true);
  refreshHud();
  showFinale(() => toEpilog(), s().settings.reducedMotion);
}

function toEpilog() {
  view = 'ending'; hideCaption();
  store.update((x) => { x.phase = 'epilog'; });
  refreshHud();
  showEpilog(s(), () => toCertificate());
}

function toCertificate() {
  view = 'ending';
  store.update((x) => { x.phase = 'certificate'; });
  refreshHud();
  showCertificate(s(), { onNewGame: newGame });
}

function goUp(exitId) {
  const exit = ROOMS[s().room]?.exits?.[exitId];
  if (!exit) return;
  view = 'transition'; clearTargets(); hideCaption(); refreshHud();
  playTransition(exit.label, () => enterRoom(exit.to), s().settings.reducedMotion);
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
  updateHud(s(), { inRoom: ['room', 'closeup'].includes(view), inCloseup: view === 'closeup', glowNotebook: glow });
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
