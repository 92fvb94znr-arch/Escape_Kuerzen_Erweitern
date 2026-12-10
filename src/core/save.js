// Speichern und Laden im localStorage, mit Version, Prüfsumme und Schemaprüfung.
import { CONFIG } from '../data/config.js';
import { createInitialState, clone } from './state.js';
import { logError } from './errors.js';

export function fnv(str) {
  let h = 0x811c9dc5;
  for (const c of str) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16);
}

let available = true;
try { const k = '__mw_test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch { available = false; }
export const storageAvailable = () => available;

/** Übernimmt nur bekannte Felder mit passendem Typ aus einem geladenen Stand */
function sanitize(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object' || raw.version !== CONFIG.saveVersion) return null;
  const out = clone(base);
  for (const key of Object.keys(base)) {
    if (!(key in raw)) continue;
    const b = base[key], r = raw[key];
    if (Array.isArray(b)) { if (Array.isArray(r)) out[key] = r.filter((x) => typeof x === 'string').slice(0, 50); }
    else if (typeof b === 'object' && b !== null) { if (r && typeof r === 'object' && !Array.isArray(r)) out[key] = { ...b, ...r }; }
    else if (typeof b === typeof r) out[key] = r;
  }
  // Rätselzustände einzeln zusammenführen, damit neue Felder (z. B. Sperrzeit) Standardwerte behalten
  out.puzzles = { ...base.puzzles };
  for (const id of Object.keys(base.puzzles)) if (raw.puzzles && typeof raw.puzzles[id] === 'object') out.puzzles[id] = { ...base.puzzles[id], ...raw.puzzles[id] };
  if (typeof out.player !== 'string') out.player = '';
  out.player = out.player.slice(0, CONFIG.playerName.maxLength);
  if (!['title', 'prolog', 'room', 'finale', 'epilog', 'certificate'].includes(out.phase)) out.phase = 'room';
  return out;
}

export function loadGame() {
  if (!available) return null;
  try {
    const text = localStorage.getItem(CONFIG.saveKey);
    if (!text) return null;
    const { checksum, data } = JSON.parse(text);
    if (fnv(JSON.stringify(data)) !== checksum) throw new Error('Prüfsumme des Spielstands stimmt nicht');
    return sanitize(data);
  } catch (e) {
    logError('Spielstand konnte nicht geladen werden', e);
    try { localStorage.setItem(CONFIG.saveKey + '.backup', localStorage.getItem(CONFIG.saveKey) || ''); } catch {}
    return null;
  }
}

let timer = null;
export function saveGame(state, immediate = false) {
  if (!available) return;
  const write = () => {
    try {
      const data = state;
      localStorage.setItem(CONFIG.saveKey, JSON.stringify({ checksum: fnv(JSON.stringify(data)), data }));
    } catch (e) { logError('Spielstand konnte nicht gespeichert werden', e); }
  };
  clearTimeout(timer);
  if (immediate) write(); else timer = setTimeout(write, 400);
}

export function deleteSave() {
  try { localStorage.removeItem(CONFIG.saveKey); } catch {}
}
