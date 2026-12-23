// IDEA: Estorninos. Una bandada a tu altura entra por un lado y te barre hacia el otro borde: avanza hasta dejar
// libre solo un hueco junto a la pared (el rincón), espera un poco y se va hacia arriba. Hay que huir hacia el rincón
// y, si puedes, abrirte paso a tiros por el frente de la bandada.
// Oleada 2: desde el otro lado. Oleada 3: una bandada y, cuando se va, otra desde el lado contrario.
import { W, PY, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaSeg } from './comun.js';

export const ES_DEFAULTS = { es_n: 14, es_v: 1.2, es_rincon: 70, es_espera: 2, es_alto: 60, es_largo: 150 };
const ES_SPR = [spr(["o.....o", "oo...oo", ".ooNoo.", "..oNo..", "...N..."]), spr(["...N...", "..oNo..", ".ooNoo.", "oo...oo", "o.....o"])];

// Bandada: f es su frente (el pájaro más adelantado); lado 1 entra por la izquierda y avanza hacia la derecha
function esBandada(G, c, lado) {
  const B = { lado, f: lado > 0 ? -10 : W + 10, fase: 'entra', t: 0 };
  G.ola.bandadas.push(B);
  for (let i = 0; i < c.es_n; i++) ideaNuevo(G, 'es', -99, -99, { B, ox: rnd(0, c.es_largo), oy: rnd(0, c.es_alto), ph: rnd(0, 6), spr: ES_SPR[0], caja: { hitW: 10, hitH: 8 }, margen: 300 });
}

export const IDEA_ESTORNINO = {
  id: 'estornino', n: 'Estorninos', corto: 'bandada que te arrincona',
  d: 'Una bandada a tu altura entra por un lado y te barre hacia el otro borde. Solo deja libre el rincón; espera un poco y se va hacia arriba. Huye al rincón o ábrete paso a tiros por su frente.',
  oleadas: 3, olas: ['desde la izquierda', 'desde la derecha', 'una y luego la otra'],
  D: ES_DEFAULTS,
  barras: [
    ['es_n', 'Pájaros por bandada', 4, 40, 1], ['es_v', 'Velocidad de avance', .3, 4, .1],
    ['es_rincon', 'Hueco libre junto al borde', 30, 200, 5, 'Tu nave mide unos 33 píxeles de ancho'], ['es_espera', 'Segundos que te tienen arrinconado', 0, 6, .25],
    ['es_alto', 'Altura de la bandada', 10, 160, 5, 'Desde un poco por debajo de tu nave hacia arriba'], ['es_largo', 'Largo de la bandada', 40, 400, 10]
  ],
  dibujos: ES_SPR,
  crear(G, w, c) {
    G.ola.bandadas = [];
    esBandada(G, c, w === 2 ? -1 : 1);
    if (w === 3) { G.ola.otra = true; G.ola.pend = 1; }
  },
  paso(G, c) {
    for (const B of G.ola.bandadas) {
      B.t++;
      if (B.fase === 'entra') {
        const meta = B.lado > 0 ? W - c.es_rincon : c.es_rincon;
        B.f += B.lado * c.es_v;
        if ((B.f - meta) * B.lado >= 0) { B.f = meta; B.fase = 'espera'; B.t = 0; }
      } else if (B.fase === 'espera' && B.t > ideaSeg(c.es_espera)) B.fase = 'sube';
    }
    if (G.ola.otra && G.ola.bandadas[0].fase === 'sube') { esBandada(G, c, -1); G.ola.otra = false; G.ola.pend = 0; }
  },
  mover(G, e, c) {
    const B = e.B;
    if (B.fase !== 'sube') {
      e.x = B.f - B.lado * e.ox + Math.sin(e.t / 9 + e.ph) * 4;
      e.y = PY + 8 - e.oy + Math.cos(e.t / 7 + e.ph) * 3; e.vy = 0;
    } else { e.vy -= .05; e.y += e.vy; e.x -= B.lado * 1.2; if (e.y < -20) e.dead = e.fuera = true; }
    e.spr = ES_SPR[((e.t + Math.round(e.ph * 10)) >> 3) & 1];
  }
};
