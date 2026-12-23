// IDEA: Reflejos. Una nave arriba copia tu movimiento con un poco de retraso y dispara recto hacia abajo (avisa con
// un destello antes). Si te quedas quieto te da; si te mueves, te sigue. Se van al cabo de un rato.
// Oleada 2: además otra que se mueve como en un espejo (cuando vas a la derecha, ella va a la izquierda).
import { W, TAU, clamp } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaBala, ideaSeg, ideaPintar } from './comun.js';

export const RE_DEFAULTS = { re_y: 110, re_retraso: .3, re_cada: 1.4, re_aviso: .4, re_vb: 4.5, re_vida: 5, re_tiempo: 25 };
const RE_SPR = spr(["mm.......mm", "mpp.....ppm", ".mpppppppm.", "..mpkwkpm..", "...mpwpm...", "....mpm....", "....m.m...."]);

export const IDEA_REFLEJO = {
  id: 'reflejo', n: 'Reflejos', corto: 'te copian y disparan recto',
  d: 'Una nave arriba copia tu movimiento con un poco de retraso y dispara recto hacia abajo, avisando con un destello. Si te quedas quieto, te da. En la oleada 2 llega otra que se mueve como en un espejo.',
  oleadas: 2, olas: ['una que te copia', 'una que te copia y otra en espejo'],
  D: RE_DEFAULTS,
  barras: [
    ['re_y', 'Altura', 40, 300, 10], ['re_retraso', 'Segundos de retraso al copiarte', 0, 1.5, .05], ['re_cada', 'Segundos entre disparos', .5, 4, .1],
    ['re_aviso', 'Segundos de aviso antes de disparar', 0, 1.5, .05], ['re_vb', 'Velocidad de la bala', 2, 10, .25],
    ['re_vida', 'Golpes que aguantan', 1, 15, 1], ['re_tiempo', 'Segundos hasta que se van', 8, 60, 1]
  ],
  dibujos: [RE_SPR],
  crear(G, w, c) {
    G.ola.hist = [];
    ideaNuevo(G, 're', W / 2, -30, { espejo: false, cool: ideaSeg(c.re_cada), hp: c.re_vida, spr: RE_SPR, caja: { hitW: 15, hitH: 10 } });
    if (w === 2) ideaNuevo(G, 're', W / 2, -60, { espejo: true, cool: ideaSeg(c.re_cada * 1.5), hp: c.re_vida, spr: RE_SPR, caja: { hitW: 15, hitH: 10 } });
  },
  paso(G) { G.ola.hist.push(G.P.x); if (G.ola.hist.length > 200) G.ola.hist.shift(); },
  mover(G, e, c) {
    const h = G.ola.hist, px = h[Math.max(0, h.length - 1 - ideaSeg(c.re_retraso))] ?? G.P.x, tx = e.espejo ? W - px : px;
    e.x += clamp(tx - e.x, -6, 6);
    if (e.t > ideaSeg(c.re_tiempo)) { e.vy -= .05; e.y += e.vy; if (e.y < -40) e.dead = e.fuera = true; return; }
    e.y += (c.re_y - e.y) * .05;
    e.carga = e.cool <= ideaSeg(c.re_aviso);
    if (--e.cool <= 0) { e.cool = ideaSeg(c.re_cada); ideaBala(G, e.x, e.y + 14, 0, c.re_vb, { c: '#c77dff', r: 4 }); }
  },
  dibujar(x, e, fl) {
    ideaPintar(x, e);
    if (e.carga && (fl >> 1) % 2) { x.fillStyle = '#ffffffcc'; x.beginPath(); x.arc(e.x, e.y + 14, 5, 0, TAU); x.fill(); }
  }
};
