// IDEA: Zigzagueantes. Bajan una detrás de otra por el mismo camino en zigzag, con giros secos, y salen por abajo
// sin volver. Oleada 2: dos columnas que se cruzan. Oleada 3: zigzag más ancho y disparan en algunos giros.
import { W, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaApunta } from './comun.js';

export const ZZ_DEFAULTS = { zz_n: 8, zz_vy: 1.6, zz_amp: 90, zz_per: 1.6, zz_sep: 34, zz_tiro: .5, zz_vb: 3 };
const ZZ_SPR = spr(["..c...c..", "..cc.cc..", "...cbc...", "..bbwbb..", ".bb.w.bb.", "b...w...b", "....c...."]);
// Onda en triángulo, de −1 a 1: los giros son secos
const zzTri = s => { const f = s - Math.floor(s); return f < .5 ? 4 * f - 1 : 3 - 4 * f; };

export const IDEA_ZIGZAG = {
  id: 'zigzag', n: 'Zigzagueantes', corto: 'bajan en zigzag y salen por abajo',
  d: 'Bajan una detrás de otra por el mismo camino en zigzag, con giros secos, y salen por abajo sin volver. Un golpe basta.',
  oleadas: 3, olas: ['una columna', 'dos columnas cruzadas', 'zigzag ancho: disparan al girar'],
  D: ZZ_DEFAULTS,
  barras: [
    ['zz_n', 'Naves por columna', 3, 16, 1], ['zz_vy', 'Velocidad de bajada', .5, 4, .1],
    ['zz_amp', 'Anchura del zigzag', 20, 200, 5, 'Píxeles a cada lado del centro'], ['zz_per', 'Segundos por vaivén', .4, 4, .1],
    ['zz_sep', 'Separación entre naves', 18, 80, 2], ['zz_tiro', 'Oleada 3: probabilidad de disparar en un giro', 0, 1, .05],
    ['zz_vb', 'Oleada 3: velocidad de la bala', 1, 6, .25]
  ],
  dibujos: [ZZ_SPR],
  crear(G, w, c) {
    const amp = c.zz_amp * (w === 3 ? 1.4 : 1);
    const cols = w === 2 ? [[W * .3, 0], [W * .7, .5]] : [[clamp(rnd(amp + 20, W - amp - 20), 40, W - 40), 0]];
    for (const [cx, fase] of cols) for (let i = 0; i < c.zz_n; i++) {
      ideaNuevo(G, 'zz', cx, -20 - i * c.zz_sep, { cx, fase, amp, tira: w === 3, spr: ZZ_SPR, caja: { hitW: 12, hitH: 10 } });
    }
  },
  mover(G, e, c) {
    e.y += c.zz_vy;
    // la posición depende de la altura: todas pasan por el mismo camino
    const s = Math.max(0, e.y) / (c.zz_vy * c.zz_per * 60) + e.fase, x0 = e.x;
    e.x = clamp(e.cx + e.amp * zzTri(s), 12, W - 12);
    e.rot = clamp((x0 - e.x) * .25, -.7, .7);   // se inclina hacia donde va
    const tramo = Math.floor(2 * s);
    if (e.tramo !== undefined && tramo !== e.tramo && e.tira && e.y > 0 && e.y < 420 && Math.random() < c.zz_tiro) ideaApunta(G, e, c.zz_vb, { c: '#36d6ff' });
    e.tramo = tramo;
  }
};
