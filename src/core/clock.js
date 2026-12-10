// Spielzeit 23:30 → 0:00. Läuft mit der echten Uhrzeit weiter, auch im Hintergrund.
import { CONFIG } from '../data/config.js';

/** Verstrichene Spielminuten (mit Nachkommastellen) oder 0, wenn die Uhr noch nicht läuft */
export function elapsedMinutes(state, now = Date.now()) {
  if (!state.clock.startedAt) return 0;
  // Nach dem Finale bleibt die Uhr bei der Lösungszeit stehen
  const end = state.clock.finishedAt || now;
  return Math.max(0, (end - state.clock.startedAt) / 60000);
}

/** Uhrzeit im Turm als { h, m, s, overtime, label } */
export function towerTime(state, now = Date.now()) {
  const e = elapsedMinutes(state, now);
  const total = CONFIG.clock.startHour * 60 + CONFIG.clock.startMinute + e;
  const h = Math.floor(total / 60) % 24;
  const m = Math.floor(total % 60);
  const s = Math.floor((e * 60) % 60);
  return { h, m, s, minutes: e, overtime: e >= CONFIG.clock.durationMinutes,
    label: `${h}:${String(m).padStart(2, '0')}` };
}
