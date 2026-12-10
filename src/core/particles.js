// Türkiser Staub und eingefrorene Schneeflocken auf einer Canvas-Ebene (halbe Auflösung).
const W = 960, H = 540;
let canvas, g, parts = [], raf = 0, mode = 'frozen', stutterUntil = 0, reduced = false, running = true;

export function initParticles(el) {
  canvas = el; canvas.width = W; canvas.height = H; g = canvas.getContext('2d');
  loop();
}

/** Legt Staub und optional Schnee in einem Bereich (Bühnenkoordinaten) an */
export function setScene({ dust = 70, snowArea = null, flowing = false } = {}) {
  mode = flowing ? 'flowing' : 'frozen';
  parts = [];
  const n = reduced ? Math.round(dust / 3) : dust;
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.6, p: Math.random() * 6.28, sp: 0.4 + Math.random(), vx: (Math.random() - 0.5) * 0.15, vy: -0.05 - Math.random() * 0.1, c: 'dust' });
  if (snowArea) {
    const a = { x: snowArea.x / 2, y: snowArea.y / 2, w: snowArea.w / 2, h: snowArea.h / 2 };
    for (let i = 0; i < (reduced ? 12 : 36); i++) parts.push({ x: a.x + Math.random() * a.w, y: a.y + Math.random() * a.h, r: 0.8 + Math.random() * 1.4, p: Math.random() * 6.28, sp: 0.5, vx: 0, vy: 0.3 + Math.random() * 0.3, c: 'snow', area: a });
  }
}

export function setFlowing(on) { mode = on ? 'flowing' : 'frozen'; }
export function stutter(ms = 300) { stutterUntil = performance.now() + ms; }
export function setReducedMotion(on) { reduced = on; }
export function pauseParticles(p) { running = !p; if (running) loop(); }

function loop() {
  cancelAnimationFrame(raf);
  if (!running) return;
  raf = requestAnimationFrame(loop);
  const now = performance.now();
  const frozen = now < stutterUntil;
  g.clearRect(0, 0, W, H);
  for (const q of parts) {
    if (!frozen && mode === 'flowing') {
      q.x += q.vx; q.y += q.vy;
      if (q.c === 'snow') { if (q.y > q.area.y + q.area.h) q.y = q.area.y; }
      else { if (q.y < -5) q.y = H + 5; if (q.x < -5) q.x = W + 5; if (q.x > W + 5) q.x = -5; }
    }
    const tw = frozen ? 1 : 0.55 + 0.45 * Math.sin(now / 900 * q.sp + q.p);
    if (q.c === 'snow') { g.fillStyle = mode === 'frozen' ? `rgba(200,245,240,${0.55 + 0.35 * tw})` : `rgba(255,255,255,${0.8})`; }
    else g.fillStyle = `rgba(111,214,200,${0.25 + 0.55 * tw})`;
    g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill();
  }
}
