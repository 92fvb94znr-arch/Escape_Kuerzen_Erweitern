// Audio über die Web Audio API. Geräusche werden im Prototyp synthetisch erzeugt,
// Sprachdateien werden geladen, wenn sie vorhanden sind.
import { VOICE } from '../data/audio.js';
import { logError } from './errors.js';

let ctx = null, master = null, sfxBus = null, voiceBus = null, ambBus = null;
let enabled = true;

/** Muss aus einer Berührung oder einem Klick heraus aufgerufen werden (iPad) */
export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      // Gleiche Abtastrate wie die Audiodateien (44,1 kHz): vermeidet falsches Tempo beim Umrechnen in Safari
      try { ctx = new AC({ sampleRate: 44100 }); } catch { ctx = new AC(); }
      master = ctx.createGain(); master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
      voiceBus = ctx.createGain(); voiceBus.gain.value = 1; voiceBus.connect(master);
      ambBus = ctx.createGain(); ambBus.gain.value = 0.0; ambBus.connect(master);
      setEnabled(enabled);
      startAmbience();
      setupVoiceElement();
      loadSfx();
      setupMusic();
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { logError('Audio konnte nicht gestartet werden', e); }
}

export function setEnabled(on) {
  enabled = on;
  if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
  if (voiceEl) voiceEl.muted = !on;
  updateMusic();
}

export function suspendAudio(hidden) {
  if (hidden) stopVoice();
  updateMusic();
  if (!ctx) return;
  if (hidden) ctx.suspend(); else ctx.resume();
}

// Sprachaufnahmen laufen über ein einziges <audio>-Element statt über Web Audio:
// Safari spielt dekodierte Puffer mit 44,1 kHz in einem 48-kHz-Kontext teils zu langsam und zu tief ab.
// Das Element wird beim ersten Antippen freigeschaltet und danach wiederverwendet (iPad-Autoplay-Regel).
let voiceEl = null, unlocking = false;

// Hintergrundmusik (ruhiges Klavier) als eigenes <audio>-Element in Dauerschleife.
// Die Datei ist bereits leise abgemischt, weil iPads die Lautstärke von <audio> nicht verändern lassen.
let musicEl = null, musicOn = true;
const MUSIC_URL = 'assets/audio/music/klavier.mp3', MUSIC_VOL = 0.8, MUSIC_DUCK = 0.35;
function setupMusic() {
  musicEl = new Audio(MUSIC_URL);
  musicEl.loop = true; musicEl.preload = 'auto'; musicEl.volume = MUSIC_VOL;
  updateMusic();
}
function updateMusic() {
  if (!musicEl) return;
  if (enabled && musicOn && !document.hidden) musicEl.play().catch(() => {});
  else musicEl.pause();
}
export function setMusic(on) { musicOn = on; updateMusic(); }
function setupVoiceElement() {
  voiceEl = new Audio();
  voiceEl.preload = 'auto';
  voiceEl.playbackRate = 1;
  const first = Object.values(VOICE).find((v) => v.present);
  if (!first) return;
  unlocking = true; voiceEl.muted = true; voiceEl.src = first.url;
  const done = () => { if (!unlocking) return; unlocking = false; voiceEl.pause(); voiceEl.muted = !enabled; };
  voiceEl.play().then(done).catch(done);
}

export const hasVoice = (id) => !!VOICE[id]?.present;

export function playVoice(id) {
  if (!voiceEl || !VOICE[id]?.present) return null;
  unlocking = false;
  stopVoice();
  voiceEl.src = VOICE[id].url;
  voiceEl.playbackRate = 1; voiceEl.defaultPlaybackRate = 1;
  voiceEl.muted = !enabled;
  if (ctx) { sfxBus.gain.setTargetAtTime(0.25, ctx.currentTime, 0.1); ambBus.gain.setTargetAtTime(0.02, ctx.currentTime, 0.1); }
  if (musicEl) musicEl.volume = MUSIC_DUCK;   // Musik leiser, solange Ida spricht (am iPad ohne Wirkung)
  voiceEl.onended = voiceEl.onpause = () => { if (musicEl) musicEl.volume = MUSIC_VOL; if (ctx) { sfxBus.gain.setTargetAtTime(0.7, ctx.currentTime, 0.3); ambBus.gain.setTargetAtTime(0.06, ctx.currentTime, 0.5); } };
  voiceEl.play().catch(() => {});
  return voiceEl;
}
/** Für Tests: Zustand der Sprachwiedergabe */
export const voiceState = () => voiceEl && { src: voiceEl.src.split('/').pop(), paused: voiceEl.paused, time: voiceEl.currentTime, rate: voiceEl.playbackRate, muted: voiceEl.muted };
export function stopVoice() { if (voiceEl && !voiceEl.paused) voiceEl.pause(); }

// ---------- Synthetische Geräusche ----------
function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(freq, type, start, dur, peak = 0.3, bus = sfxBus) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq; o.connect(g); g.connect(bus);
  env(g, start, 0.005, peak, dur); o.start(start); o.stop(start + dur + 0.05);
  return o;
}
function noise(start, dur, peak, filterFreq, type = 'bandpass', q = 1) {
  const len = Math.ceil(ctx.sampleRate * (dur + 0.05));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq; f.Q.value = q;
  const g = ctx.createGain(); src.connect(f); f.connect(g); g.connect(sfxBus);
  env(g, start, 0.003, peak, dur); src.start(start); src.stop(start + dur + 0.05);
  return f;
}

const SOUNDS = {
  tap: (t) => noise(t, 0.05, 0.15, 3000),
  pickup: (t) => { tone(880, 'sine', t, 0.25, 0.15); tone(1320, 'sine', t + 0.08, 0.35, 0.12); },
  place: (t) => { tone(2093, 'sine', t, 0.6, 0.12); tone(3136, 'sine', t + 0.01, 0.4, 0.06); noise(t, 0.04, 0.1, 5000); },
  wrong: (t) => { tone(98, 'triangle', t, 0.4, 0.35); for (let i = 0; i < 3; i++) { tone(1800 + i * 300, 'sine', t + 0.12 + i * 0.07, 0.2, 0.07); noise(t + 0.12 + i * 0.07, 0.04, 0.08, 4000); } },
  pane: (t) => { tone(1568, 'sine', t, 0.9, 0.06); tone(2349, 'sine', t, 0.6, 0.03); },
  unlock: (t) => { for (let i = 0; i < 3; i++) { noise(t + i * 0.18, 0.06, 0.35, 900 + i * 200, 'bandpass', 4); tone(180 - i * 20, 'square', t + i * 0.18, 0.08, 0.05); } },
  success: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 'sine', t + i * 0.12, 1.2, 0.12)); },
  bell: (t) => { [110, 220, 262, 330, 440].forEach((f, i) => tone(f, 'sine', t, 4 - i * 0.6, 0.18 / (i + 1), sfxBus)); },
  page: (t) => { const f = noise(t, 0.25, 0.12, 1200, 'highpass'); f.frequency.exponentialRampToValueAtTime(5000, t + 0.25); },
  whoosh: (t) => { const f = noise(t, 2.6, 0.18, 300, 'bandpass', 0.7); f.frequency.exponentialRampToValueAtTime(2400, t + 2.6); },
  secret: (t) => { [784, 988, 1175].forEach((f, i) => tone(f, 'triangle', t + i * 0.1, 0.5, 0.06)); },
};

// Aufgenommene Geräusche (ElevenLabs) mit Lautstärke je Geräusch; bis sie geladen sind, klingen die synthetischen
const SFX_FILES = { tap: 0.35, pickup: 0.7, place: 0.5, wrong: 0.55, pane: 0.4, unlock: 0.55, success: 0.65, bell: 0.6, page: 0.45, whoosh: 0.5, secret: 0.5 };
const sfxBuffers = new Map();
async function loadSfx() {
  const load = async (name) => {
    const res = await fetch(`assets/audio/sfx/${name}.mp3`);
    if (!res.ok) throw new Error(name);
    return ctx.decodeAudioData(await res.arrayBuffer());
  };
  for (const name of Object.keys(SFX_FILES)) {
    try { sfxBuffers.set(name, await load(name)); } catch { /* synthetischer Ersatz bleibt */ }
  }
  try { startAmbienceLoop(await load('ambience')); } catch { /* summende Ersatz-Atmosphäre bleibt */ }
}

export function sfx(name) {
  if (!ctx || !enabled) return;
  try {
    const buf = sfxBuffers.get(name);
    if (buf) {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf; g.gain.value = SFX_FILES[name]; src.connect(g); g.connect(sfxBus); src.start();
    } else if (SOUNDS[name]) SOUNDS[name](ctx.currentTime + 0.01);
  } catch (e) { logError('Geräusch fehlgeschlagen', e); }
}

// Turm-Atmosphäre (Ticken, Wind) als nahtlose Schleife; ersetzt das synthetische Summen
let humGain = null;
function startAmbienceLoop(buf) {
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; src.loop = true; g.gain.value = 0;
  src.connect(g); g.connect(ambBus); src.start();
  g.gain.setTargetAtTime(4, ctx.currentTime, 2);          // ambBus steht auf 0,06 → effektiv etwa 0,24
  if (humGain) humGain.gain.setTargetAtTime(0, ctx.currentTime, 1.5);
}

// Leises Summen des Zeitstillstands
function startAmbience() {
  const t = ctx.currentTime;
  humGain = ctx.createGain(); humGain.connect(ambBus);
  [55, 82.4, 110.2].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.25 / (i + 1);
    lfo.frequency.value = 0.07 + i * 0.05; lg.gain.value = 0.12 / (i + 1);
    lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(humGain); o.start(t); lfo.start(t);
  });
  ambBus.gain.setTargetAtTime(0.06, t, 2);
}
