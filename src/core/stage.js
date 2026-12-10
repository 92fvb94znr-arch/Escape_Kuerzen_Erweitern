// Skaliert die Bühne (1920 × 1080) so, dass der sichere Bereich (1440 × 1080) immer sichtbar ist.
import { CONFIG } from '../data/config.js';

let scale = 1;
export const getScale = () => scale;

export function fitStage(stage) {
  const { width, height, safeWidth } = CONFIG.stage;
  const vw = window.innerWidth, vh = window.innerHeight;
  scale = Math.min(vh / height, vw / safeWidth);
  const left = (vw - width * scale) / 2, top = (vh - height * scale) / 2;
  stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
  document.documentElement.style.setProperty('--stage-scale', scale);
  const portrait = vh > vw * 1.05;
  document.body.classList.toggle('portrait', portrait);
  return portrait;
}
