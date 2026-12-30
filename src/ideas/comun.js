// LABORATORIO DE IDEAS: piezas comunes de los enemigos de prueba (src/ideas/*.js).
// Cada enemigo de ideas es un objeto IDEA_<NOMBRE> con:
//   id, n (nombre), corto (para su botón), d (descripción), oleadas (1–3), olas (qué trae cada oleada),
//   D (sus *_DEFAULTS), barras ([clave, texto, mín, máx, paso, nota, variante: sin ella sale en todas]), dibujos (sus dibujos: no se comparten),
//   crear(G, w, c) pone la oleada w · paso(G, c) lo de toda la oleada (opcional) · mover(G, e, c) cada enemigo
//   golpe(G, e, b, c) cuando una bala tuya le da (opcional: por defecto pierde un golpe de vida)
//   choca(G, e, c) peligros que no son su dibujo, como un rayo (opcional) · dibujar(x, e, fl, G, c) (opcional)
//   variantes: qué trae cada una (opcional: sale un selector y crear lee G.ola.v)
//   huecos(c, v, w): tramos [desde, hasta] donde la nave nunca choca (opcional: sale la casilla "Enseñar los huecos")
// Balas: las propias van en G.ib (ideaBala); en G.eb, las del juego (bomb… de src/core/enemyShots.js), con su gravedad.
// G.ola: estado de la oleada (w, v variante, t y lo que guarde cada enemigo). G.ola.pend > 0: aún faltan enemigos por salir.
// Cada enemigo: e.dead (muere o desaparece) · e.muerto (lo has matado tú) · e.fuera (se ha ido: se escapa)
// e.oculto (ni se ve ni se toca) · e.intocable (se ve pero tus balas lo atraviesan y no choca)
import { W, H, PY, TAU } from '../core/base.js';
import { explode } from '../core/world.js';
import { snd } from '../core/audio.js';

// Enemigo nuevo en la oleada. hp: golpes que aguanta. caja: mitad del ancho y del alto donde le dan tus balas.
export function ideaNuevo(G, k, x, y, o = {}) {
  const e = { k, x, y, vx: 0, vy: 0, hp: 1, t: 0, fl: 0, caja: { hitW: 12, hitH: 10 }, ...o };
  e.hp0 = e.hp; G.en.push(e); return e;
}

// Bala enemiga del laboratorio de ideas (sin la gravedad común): ax, ay aceleración · r radio · c color · vida
export function ideaBala(G, x, y, vx, vy, o = {}) {
  const b = { x, y, vx, vy, ax: 0, ay: 0, r: 3, c: '#ff5a4e', vida: 1200, ...o };
  G.ib.push(b); return b;
}
export function ideaHacia(x, y, tx, ty, v) { const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1; return [dx / d * v, dy / d * v]; }
export function ideaApunta(G, e, v, o) { const [vx, vy] = ideaHacia(e.x, e.y, G.P.x, PY, v); return ideaBala(G, e.x, e.y + 6, vx, vy, o); }
export function ideaAnillo(G, x, y, n, v, giro = 0, o) {
  for (let i = 0; i < n; i++) { const a = giro + TAU * i / n; ideaBala(G, x, y, Math.cos(a) * v, Math.sin(a) * v, o); }
}

export function ideaMuere(G, e, c = '#ff9a3c', n = 16) {
  if (e.dead) return;
  e.dead = e.muerto = true; explode(G, e.x, e.y, c, n); snd(160, .15, 'sawtooth', .03, -80);
}
export function ideaDanar(G, e, c) { e.fl = 6; if (--e.hp <= 0) ideaMuere(G, e, c); else snd(520, .05, 'square', .02); }
export const ideaAcierta = (b, e) => Math.abs(b.x - e.x) < e.caja.hitW && Math.abs(b.y - e.y) < e.caja.hitH;
export const ideaFuera = (e, m = 60) => e.y > H + m || e.x < -m || e.x > W + m;
export const ideaSeg = s => Math.max(1, Math.round(s * 60));   // segundos → fotogramas
// Diferencia entre dos ángulos, de −π a π
export const ideaAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// Dibujo por defecto: su dibujo (girado si tiene rot, transparente si tiene alpha) y un destello al recibir un golpe
export function ideaPintar(x, e, s = e.spr) {
  if (!s) return;
  x.save(); x.translate(e.x, e.y); if (e.rot) x.rotate(e.rot); if (e.alpha != null) x.globalAlpha = e.alpha;
  x.drawImage(s, -s.width / 2, -s.height / 2);
  if (e.fl > 0 && e.fl % 2) { x.globalCompositeOperation = 'lighter'; x.drawImage(s, -s.width / 2, -s.height / 2); }
  x.restore();
}
