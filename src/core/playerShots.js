// Disparo del jugador: ráfagas de balas lentas (aceleran y heredan la inercia lateral) y rápidas.
// Cada tipo tiene su propio cupo de ráfagas en pantalla: en cuanto se libera una, se puede volver a disparar.
import { PY, TAU } from './base.js';
import { snd } from './audio.js';

export const SHOT_DEFAULTS = {
  cap: 2,      // ráfagas en pantalla por tipo
  gap: 6,      // fotogramas mínimos entre ráfagas
  s0: 1.25,    // bala lenta: velocidad al salir
  sac: .14,    // bala lenta: aceleración por fotograma
  smax: 10,    // bala lenta: velocidad máxima
  in: .5,      // bala lenta: inercia lateral heredada de la nave
  fv: 11       // bala rápida: velocidad
};

// Patrones de ráfaga: 0 nada, 1 central, 2 laterales, 3 los tres
export const PATTERNS = ['Nada', 'Central', 'Laterales', 'Los tres'];
export const OFFSETS = [[], [0], [-11, 11], [-11, 0, 11]];
// Niveles del original: [nombre, patrón lento, patrón rápido]
export const SHOT_LEVELS = [['1 lento', 1, 0], ['1 rápido', 0, 1], ['2 rápidos laterales', 0, 2], ['3 rápidos', 0, 3], ['3 lentos', 3, 0], ['3 lentos + 1 rápido', 3, 1], ['3 lentos + 2 rápidos', 3, 2], ['3 lentos + 3 rápidos', 3, 3]];

// Ráfagas vivas de un tipo (una ráfaga cuenta mientras le quede alguna bala)
export const liveVolleys = (G, slow) => new Set(G.pb.filter(b => b.slow === slow).map(b => b.v)).size;

// Intenta disparar; devuelve 0 si no salió nada, 1 si salió lenta, 2 si salió rápida
export function firePlayer(G, cfg, slowPat, fastPat) {
  const P = G.P; let did = 0;
  if (slowPat && P.cs <= 0 && liveVolleys(G, true) < cfg.cap) {
    G.vid++;
    for (const o of OFFSETS[slowPat]) G.pb.push({ x: P.x + o, y: PY - 14, vx: P.vx * cfg.in, vy: -cfg.s0, slow: true, v: G.vid });
    P.cs = cfg.gap; did = 1;
  }
  if (fastPat && P.cf <= 0 && liveVolleys(G, false) < cfg.cap) {
    G.vid++;
    for (const o of OFFSETS[fastPat]) G.pb.push({ x: P.x + o, y: PY - 16, vx: 0, vy: -cfg.fv, slow: false, v: G.vid });
    P.cf = cfg.gap; did = 2;
  }
  if (did) snd(did === 1 ? 600 : 900, .07, 'square', .025, -450);
  return did;
}

export function stepPlayerShots(G, cfg) {
  for (const b of G.pb) { if (b.slow) b.vy = Math.max(-cfg.smax, b.vy - cfg.sac); b.x += b.vx; b.y += b.vy; }
}

export function prunePlayerShots(G, W) {
  G.pb = G.pb.filter(b => !b.dead && b.y > -20 && b.x > -20 && b.x < W + 20);
}

export function drawPlayerShots(x, G) {
  for (const b of G.pb) {
    if (b.slow) { x.fillStyle = '#ff9a3c'; x.beginPath(); x.arc(b.x, b.y, 4, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillRect(b.x - 1, b.y - 1, 2, 2); }
    else { x.fillStyle = '#ffd23f'; x.fillRect(b.x - 1.5, b.y - 7, 3, 14); }
  }
}
