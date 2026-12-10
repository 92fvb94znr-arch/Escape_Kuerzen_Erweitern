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
