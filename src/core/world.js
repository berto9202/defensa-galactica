// Estado de una partida o prueba (nave, balas, enemigos, partículas) y lo que es común a todos.
import { W, H, PY, TAU, clamp, rnd } from './base.js';
import { SHIP } from './sprites.js';
import { input } from './input.js';

// P: nave · pb: balas del jugador · eb: balas enemigas · en: enemigos · ast: asteroides (aparte: no cuentan
// para acabar la oleada) · fl: fotograma
export function makeWorld() {
  return { P: { x: W / 2, vx: 0, inv: 0, cs: 0, cf: 0 }, pb: [], eb: [], en: [], ast: [], parts: [], fl: 0, vid: 0 };
}

// La nave solo se mueve en horizontal. vx se guarda para la inercia de la bala lenta.
export function movePlayer(G) {
  const P = G.P, k = input.keys, ox = P.x;
  const dx = (k.arrowright || k.d ? 1 : 0) - (k.arrowleft || k.a ? 1 : 0);
  if (dx) P.x += dx * 5;
  else if (input.trkX !== null) P.x += clamp(input.trkX - P.x, -5, 5);
  P.x = clamp(P.x, 18, W - 18);
  P.vx = P.x - ox;
  if (P.cs > 0) P.cs--;
  if (P.cf > 0) P.cf--;
  if (P.inv > 0) P.inv--;
}

export function explode(G, x0, y0, c, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = rnd(1, 3.5);
    G.parts.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(20, 40), c: Math.random() < .3 ? '#fff' : c });
  }
}

export function stepParticles(G) {
  for (const p of G.parts) { p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy *= .96; p.l--; }
  G.parts = G.parts.filter(p => p.l > 0);
}

export function drawParticles(x, G) {
  for (const p of G.parts) { x.globalAlpha = Math.min(1, p.l / 20); x.fillStyle = p.c; x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
  x.globalAlpha = 1;
}

// Fondo de estrellas en tres capas
const STARS = [...Array(80)].map((_, i) => ({ x: Math.random() * W, y: Math.random() * H, l: i % 3 }));
export function stepStars() {
  for (const s of STARS) { s.y += [.3, .7, 1.4][s.l]; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
}
export function drawBackground(x) {
  x.fillStyle = '#04061a'; x.fillRect(0, 0, W, H);
  for (const s of STARS) { x.fillStyle = ['#4a5296', '#a7b0ff', '#fff'][s.l]; x.fillRect(s.x, s.y, 1 + s.l, 1 + s.l); }
}

// Nave con llama del motor; parpadea mientras es invulnerable
export function drawShip(x, G) {
  const P = G.P;
  if (P.inv > 0 && (P.inv >> 2) % 2) return;
  x.fillStyle = G.fl % 4 < 2 ? '#ff9a3c' : '#ffd23f';
  x.fillRect(P.x - 5, PY + 15, 3, 4 + G.fl % 3 * 2);
  x.fillRect(P.x + 2, PY + 15, 3, 4 + G.fl % 3 * 2);
  x.drawImage(SHIP, P.x - SHIP.width / 2, PY - SHIP.height / 2);
}
