// Colisiones con la nave del jugador, según la forma del dibujo (la misma en el juego y en el laboratorio).
//  · balas y bombas: matan si su CENTRO cae sobre un píxel de la nave (alas incluidas, huecos no)
//  · enemigos: matan si algún píxel de su dibujo toca un píxel de la nave
import { PY } from './base.js';
import { SHIP, PAL, sprCanvas } from './sprites.js';

// Máscara de un dibujo: qué píxeles no son transparentes. Se calcula una vez por dibujo, a partir de sus filas de
// letras (c.filas) y no de los píxeles del canvas, que el navegador puede vaciar con la pestaña en segundo plano.
const COL_MASKS = new WeakMap();
export function spriteMask(c) {
  let m = COL_MASKS.get(c);
  if (!m) {
    m = { w: c.width, h: c.height, on: new Uint8Array(c.width * c.height) };
    if (c.filas) {
      const s = c.escala;
      c.filas.forEach((r, j) => [...r].forEach((ch, i) => {
        if (PAL[ch]) for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) m.on[(j * s + y) * m.w + i * s + x] = 1;
      }));
    } else {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < m.on.length; i++) m.on[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    }
    COL_MASKS.set(c, m);
  }
  return m;
}

// Esquina superior izquierda de la nave dibujada (drawShip la centra en P.x, PY)
const shipLeft = P => P.x - SHIP.width / 2;
const SHIP_TOP = PY - SHIP.height / 2;

// ¿El punto (x, y) está sobre un píxel de la nave?
export function pointHitsShip(P, x, y) {
  const m = spriteMask(SHIP), i = Math.floor(x - shipLeft(P)), j = Math.floor(y - SHIP_TOP);
  return i >= 0 && j >= 0 && i < m.w && j < m.h && m.on[j * m.w + i] === 1;
}

// ¿Algún píxel del dibujo spr, centrado en (ex, ey), toca un píxel de la nave?
export function spriteHitsShip(P, spr, ex, ey) {
  const a = spriteMask(SHIP), b = spriteMask(spr);
  const ax = Math.round(shipLeft(P)), ay = Math.round(SHIP_TOP);
  const bx = Math.round(ex - b.w / 2), by = Math.round(ey - b.h / 2);
  const x0 = Math.max(ax, bx), x1 = Math.min(ax + a.w, bx + b.w), y0 = Math.max(ay, by), y1 = Math.min(ay + a.h, by + b.h);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++)
    if (a.on[(y - ay) * a.w + x - ax] && b.on[(y - by) * b.w + x - bx]) return true;
  return false;
}

// Laboratorio: pinta las zonas que cuentan. La nave y los enemigos en rojo translúcido;
// de cada bala enemiga, su centro (el punto que tiene que caer sobre la nave).
const COL_TINTS = new WeakMap();
function tinted(spr) {
  let t = COL_TINTS.get(spr);
  if (!t) {
    const m = spriteMask(spr);
    t = sprCanvas(m.w, m.h, g => { g.fillStyle = '#ff2a2a'; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.on[j * m.w + i]) g.fillRect(i, j, 1, 1); });
    COL_TINTS.set(spr, t);
  }
  return t;
}
export function drawCollisionZones(x, G, enemySprite) {
  x.save(); x.globalAlpha = .55;
  x.drawImage(tinted(SHIP), Math.round(shipLeft(G.P)), Math.round(SHIP_TOP));
  for (const e of G.en) { const s = enemySprite(e); if (s && e.y > -30) x.drawImage(tinted(s), Math.round(e.x - s.width / 2), Math.round(e.y - s.height / 2)); }
  x.globalAlpha = 1; x.fillStyle = '#ffff00';
  for (const b of G.eb) { x.fillRect(Math.floor(b.x) - 1, Math.floor(b.y) - 1, 3, 3); }
  x.restore();
}
