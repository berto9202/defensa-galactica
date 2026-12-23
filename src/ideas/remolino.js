// IDEA: Remolino. Nacen uno tras otro de un nido y salen girando en espiral, cada vez más abierta, hasta salir de la
// pantalla: el brazo de la espiral barre la pantalla entera. Oleada 2: varios brazos a la vez.
import { W, TAU } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaSeg, ideaPintar } from './comun.js';

export const RM_DEFAULTS = { rm_n: 14, rm_giro: .45, rm_abre: 80, rm_cada: .3, rm_cy: 200, rm_brazos: 3 };
const RM_SPR = spr(["y...o..", "yy..o..", ".yyoo..", "..oko..", "..ooyy.", "..o..yy", "..o...y"]);
const RM_NIDO = spr([".nqqqn.", "nqNNNqn", "qNkkkNq", "qNkkkNq", "nqNNNqn", ".nqqqn."]);

export const IDEA_REMOLINO = {
  id: 'remolino', n: 'Remolino', corto: 'salen del nido en espiral',
  d: 'Nacen uno tras otro de un nido y salen girando en una espiral cada vez más abierta, hasta salir de la pantalla. El brazo de la espiral barre la pantalla entera: busca el hueco entre vueltas.',
  oleadas: 2, olas: ['un brazo', 'varios brazos'],
  D: RM_DEFAULTS,
  barras: [
    ['rm_n', 'Enemigos por brazo', 4, 30, 1], ['rm_giro', 'Vueltas por segundo (cerca del nido)', .1, 1.5, .05, 'Lejos del nido giran más despacio'],
    ['rm_abre', 'Cuánto se abre la espiral por vuelta', 30, 200, 5], ['rm_cada', 'Segundos entre salidas', .1, 1, .05],
    ['rm_cy', 'Altura del nido', 80, 400, 10], ['rm_brazos', 'Oleada 2: brazos', 2, 5, 1]
  ],
  dibujos: [RM_SPR, RM_NIDO],
  crear(G, w, c) { G.ola.pend = c.rm_n; G.ola.prox = 0; G.ola.brazos = w === 1 ? 1 : c.rm_brazos; G.ola.nido = true; },
  paso(G, c) {
    if (G.ola.pend > 0 && --G.ola.prox <= 0) {
      G.ola.prox = ideaSeg(c.rm_cada); G.ola.pend--;
      for (let k = 0; k < G.ola.brazos; k++) ideaNuevo(G, 'rm', W / 2, c.rm_cy, { th: TAU * k / G.ola.brazos, r: 6, spr: RM_SPR, caja: { hitW: 9, hitH: 9 } });
    }
  },
  mover(G, e, c) {
    const om = c.rm_giro * TAU / 60 / (1 + e.r / 120);   // lejos del nido, más despacio
    e.th += om; e.r += c.rm_abre * om / TAU;
    e.x = W / 2 + e.r * Math.cos(e.th); e.y = c.rm_cy + e.r * Math.sin(e.th); e.rot = e.t * .25;
    if (e.r > 760) e.dead = e.fuera = true;
  },
  dibujar(x, e, fl, G, c) {
    if (G.ola.pend > 0) x.drawImage(RM_NIDO, W / 2 - RM_NIDO.width / 2, c.rm_cy - RM_NIDO.height / 2);
    ideaPintar(x, e);
  }
};
