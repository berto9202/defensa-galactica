// Balas enemigas. Todas caen con la misma gravedad (eg).
//  · bomba: se lanza en horizontal hacia el jugador con alcance corto, sin impulso vertical
//  · dirigida: tiro parabólico calculado para caer donde está el jugador
//  · con inercia: hereda el movimiento del enemigo (solo en el laboratorio)
import { W, H, PY, TAU, clamp } from './base.js';
import { snd } from './audio.js';
import { pointHitsShip } from './collision.js';

export const ENEMY_SHOT_DEFAULTS = { eg: .05, eh: 1, ev: .5 };

export function shotCounts(G) {
  let bombs = 0; for (const b of G.eb) if (b.bomb) bombs++;
  return { bombs, other: G.eb.length - bombs };
}

// cfg.treach: alcance lateral máximo · cfg.tdrag: frenado lateral por fotograma
export function bomb(G, e, cfg) {
  const r = clamp(G.P.x - e.x, -cfg.treach, cfg.treach);
  G.eb.push({ x: e.x, y: e.y + 8, vx: r * (1 - cfg.tdrag), vy: 0, dr: cfg.tdrag, bomb: 1 });
  snd(240, .06, 'triangle', .015);
}

// cfg.bas: velocidad media · cfg.bacc: puntería (1 = exacta)
export function aimShot(G, e, cfg) {
  const tx = G.P.x + (Math.random() - .5) * (1 - cfg.bacc) * 160, dx = tx - e.x, dy = Math.max(20, PY - e.y - 10);
  const g = Math.max(.005, cfg.eg);
  // nunca sale hacia arriba: el vuelo no dura más que una caída libre desde parado
  const t = Math.max(10, Math.min(Math.hypot(dx, dy) / cfg.bas, Math.sqrt(2 * dy / g)));
  G.eb.push({ x: e.x, y: e.y + 10, vx: dx / t, vy: (dy - .5 * g * t * t) / t, a: 1 });
  snd(320, .05, 'square', .015);
}

export function inertiaShot(G, e, cfg) {
  G.eb.push({ x: e.x, y: e.y + 10, vx: e.vx * cfg.eh, vy: cfg.ev + e.vy * cfg.eh });
  snd(300, .05, 'triangle', .02);
}

export function stepEnemyShots(G, cfg) {
  for (const b of G.eb) { if (b.dr) b.vx *= b.dr; b.x += b.vx; b.y += b.vy; b.vy += cfg.eg; }
}

export function pruneEnemyShots(G) {
  G.eb = G.eb.filter(b => !b.dead && b.y < H + 10 && b.x > -20 && b.x < W + 20);
}

// bombLook: dibuja como bomba también las balas con inercia
export function drawEnemyShot(x, b, fl, bombLook) {
  if (b.bomb || (bombLook && !b.a)) {
    x.save(); x.translate(b.x, b.y); x.rotate(Math.atan2(b.vy, b.vx) - Math.PI / 2);
    x.fillStyle = '#6b5a8a'; x.fillRect(-4, -9, 2, 4); x.fillRect(2, -9, 2, 4);
    x.fillStyle = '#c9b7ff'; x.beginPath(); x.ellipse(0, 0, 3.5, 7, 0, 0, TAU); x.fill();
    x.fillStyle = fl % 10 < 5 ? '#ff5a4e' : '#ffd23f'; x.beginPath(); x.arc(0, 5, 2.5, 0, TAU); x.fill();
    x.restore();
  } else {
    x.fillStyle = fl % 8 < 4 ? '#ff5a4e' : '#ffb3ad'; x.beginPath(); x.arc(b.x, b.y, 3, 0, TAU); x.fill();
  }
}

// Choque con la nave: mata si el centro de la bala cae sobre un píxel de la nave (ver collision.js)
export const shotHitsShip = (b, P) => pointHitsShip(P, b.x, b.y);
