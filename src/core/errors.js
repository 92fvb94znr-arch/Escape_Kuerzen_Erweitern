// Zentrale Fehlerbehandlung: Protokoll für die Lehrkraft und freundliche Meldung im Spiel.
const log = [];
let showFn = null;

export function logError(message, err) {
  const entry = { time: new Date().toLocaleTimeString('de-DE'), message, detail: err ? String(err.message || err) : '' };
  log.push(entry);
  if (log.length > 50) log.shift();
  console.warn('[Mitternachtswerk]', message, err || '');
}

export const getErrorLog = () => [...log];

export function installErrorHandlers(show) {
  showFn = show;
  window.addEventListener('error', (e) => { logError('Programmfehler', e.error || e.message); showFn?.(); });
  window.addEventListener('unhandledrejection', (e) => { logError('Programmfehler (async)', e.reason); showFn?.(); });
}
