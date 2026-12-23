// IDEA: Ciempiés. Una cadena de segmentos recorre la pantalla en filas onduladas y, en cada borde, baja y da la
// vuelta. Todos los segmentos siguen el mismo camino; cada uno cae por separado, y la cadena se acelera al perderlos.
// El primero de cada trozo lleva cabeza. Si llega abajo, sale de la pantalla.
// Oleada 2: dos cadenas, una desde cada lado.
import { W, H, PY } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaPintar } from './comun.js';

export const CI_DEFAULTS = { ci_n: 12, ci_v: 2.2, ci_baja: 40, ci_onda: 16, ci_gap: 15, ci_acel: .04 };
const CI_CABEZA = spr(["..y...y..", "...y.y...", ".ggggggg.", "ggwkgkwgg", "ggggggggg", "gg.ggg.gg", ".ggggggg.", "..g...g..", ".g.....g."]);
const CI_CUERPO = spr(["...ddd...", ".ddgggdd.", "dggggggd.", "dgg...ggd", "dgg...ggd", "dgggggggd", ".ddgggdd.", "...ddd...", ".d.....d."]);
const CI_M = 24;   // margen a los lados

// Posición en el camino tras recorrer s píxeles (s < 0: aún bajando desde arriba)
function ciCamino(s, lado, y0, c) {
  const L = W - 2 * CI_M;
  if (s < 0) return [lado > 0 ? CI_M : W - CI_M, y0 + s];
  const r = Math.floor(s / (L + c.ci_baja)), u = s - r * (L + c.ci_baja), dir = r % 2 === 0 ? lado : -lado, y = y0 + r * c.ci_baja;
  if (u < L) { const xx = CI_M + u; return [dir > 0 ? xx : W - xx, y + c.ci_onda * Math.sin(Math.PI * u / L * 3)]; }
  return [dir > 0 ? W - CI_M : CI_M, y + (u - L)];
}

export const IDEA_CIEMPIES = {
  id: 'ciempies', n: 'Ciempiés', corto: 'cadena que baja fila a fila',
  d: 'Una cadena de segmentos recorre la pantalla en filas onduladas y baja en cada borde. Cada segmento cae por separado y la cadena va más deprisa cuantos menos le quedan. Si llega abajo, pasa junto a tu nave.',
  oleadas: 2, olas: ['una cadena', 'dos, una desde cada lado'],
  D: CI_DEFAULTS,
  barras: [
    ['ci_n', 'Segmentos', 4, 30, 1], ['ci_v', 'Velocidad', .5, 6, .1], ['ci_baja', 'Cuánto baja en cada borde', 15, 120, 5],
    ['ci_onda', 'Altura de las ondas', 0, 40, 1], ['ci_gap', 'Separación entre segmentos', 10, 30, 1],
    ['ci_acel', 'Aceleración por segmento perdido', 0, .2, .01, '0,04 = un 4 % más rápida']
  ],
  dibujos: [CI_CABEZA, CI_CUERPO],
  crear(G, w, c) {
    G.ola.cadenas = w === 1 ? [{ s: 0, lado: 1, y0: 40, v: c.ci_v }] : [{ s: 0, lado: 1, y0: 40, v: c.ci_v }, { s: -120, lado: -1, y0: 40 + c.ci_baja / 2, v: c.ci_v }];
    for (const C of G.ola.cadenas) {
      C.segs = [];
      for (let i = 0; i < c.ci_n; i++) C.segs.push(ideaNuevo(G, 'ci', -99, -99, { C, i, spr: CI_CUERPO, caja: { hitW: 12, hitH: 12 }, margen: 200 }));
    }
  },
  paso(G, c) {
    for (const C of G.ola.cadenas) {
      const vivos = C.segs.filter(e => !e.dead).length;
      C.v = c.ci_v * (1 + c.ci_acel * (C.segs.length - vivos));
      C.s += C.v;
    }
  },
  mover(G, e, c) {
    const C = e.C, s = C.s - e.i * c.ci_gap, [x, y] = ciCamino(s, C.lado, C.y0, c), [x2, y2] = ciCamino(s + 2, C.lado, C.y0, c);
    e.x = x; e.y = y; e.rot = Math.atan2(-(x2 - x), y2 - y);
    const delante = C.segs[e.i - 1];
    e.spr = !delante || delante.dead ? CI_CABEZA : CI_CUERPO;
    if (e.y > H + 20) e.dead = e.fuera = true;
  },
  dibujar(x, e) { if (e.y > -20) ideaPintar(x, e); }
};
