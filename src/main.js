// Einstieg: Bühne einrichten, Bilder laden, Spiel starten.
import { fitStage } from './core/stage.js';
import { initParticles } from './core/particles.js';
import { preloadImages } from './core/assets.js';
import { installErrorHandlers } from './core/errors.js';
import { startGame } from './core/flow.js';
import { showErrorCard } from './ui/dialogs.js';

const stage = document.getElementById('stage');
const fit = () => fitStage(stage);
fit();
window.addEventListener('resize', fit);
// iPhone/iPad: Safari zoomt beim Tippen in Eingabefelder hinein und bleibt danach vergrößert.
// Die Schrift der Eingabefelder ist deshalb mindestens 17 px groß (siehe CSS); zusätzlich wird
// nach dem Verlassen eines Feldes die Ansicht zurückgesetzt und die Bühne neu eingepasst.
window.visualViewport?.addEventListener('resize', fit);
document.addEventListener('focusout', (e) => {
  if (e.target instanceof HTMLInputElement) setTimeout(() => { window.scrollTo(0, 0); fit(); }, 60);
});
window.addEventListener('orientationchange', () => setTimeout(fit, 200));

// iPad-Gesten auf der Bühne unterdrücken (Zoom durch Doppeltippen und Zwei-Finger-Gesten)
for (const ev of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });

installErrorHandlers(showErrorCard);
initParticles(document.getElementById('particles'));

const fill = document.getElementById('loading-fill');
preloadImages((p) => { fill.style.width = `${Math.round(p * 100)}%`; }).then(() => {
  document.getElementById('loading').classList.add('done');
  startGame();
});

// Offline-Betrieb (nur über https, z. B. GitHub Pages; in Vorschau-Umgebungen nicht verfügbar)
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
