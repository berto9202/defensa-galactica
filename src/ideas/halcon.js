// IDEA: Halcones. Llegan en formación desde arriba, esperan y se lanzan uno a uno hacia abajo acelerando cada vez
// más, corrigiendo un poco hacia ti. Oleada 1: en V. Oleada 2: en línea, desde los extremos hacia el centro.
// Oleada 3: en rombo, de dos en dos.
import { W, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaSeg, ideaPintar } from './comun.js';

export const HA_DEFAULTS = { ha_n: 7, ha_espera: 1.2, ha_cad: .35, ha_acel: .12, ha_vmax: 11, ha_giro: .03 };
const HA_SPR = spr(["r.........r", "rr.......rr", ".rrw...wrr.", "..rrwwwrr..", "...rrwrr...", "....yry....", ".....y....."]);

// Huecos de la formación: [x, y, turno de lanzamiento]
function haFormacion(w, n) {
  const s = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    if (w === 1) s.push([W / 2 + k * 40, 160 - Math.abs(k) * 24, Math.abs(k) === 0 ? 0 : Math.abs(k) * 2 - (k < 0 ? 1 : 0)]);   // V: la punta primero
    else if (w === 2) s.push([W / 2 + k * 44, 120, (n - 1) / 2 - Math.abs(k)]);                                                     // línea: de fuera hacia dentro
    else { const a = Math.PI * 2 * i / n; s.push([W / 2 + Math.cos(a) * 110, 160 + Math.sin(a) * 70, Math.floor(i / 2)]); }        // rombo (anillo): de dos en dos
  }
  return s.map(([x, y, turno]) => [clamp(x, 20, W - 20), y, turno]);
}

export const IDEA_HALCON = {
  id: 'halcon', n: 'Halcones', corto: 'formación que se lanza acelerando',
  d: 'Llegan en formación desde arriba, esperan y se lanzan uno a uno hacia abajo acelerando cada vez más, corrigiendo un poco hacia ti. Al principio son fáciles de esquivar; al final, muy rápidos.',
  oleadas: 3, olas: ['en V, la punta primero', 'en línea, de fuera adentro', 'en anillo, de dos en dos'],
  D: HA_DEFAULTS,
  barras: [
    ['ha_n', 'Halcones', 3, 14, 1], ['ha_espera', 'Segundos en formación antes del primero', 0, 4, .1],
    ['ha_cad', 'Segundos entre lanzamientos', .1, 2, .05], ['ha_acel', 'Aceleración al lanzarse', .02, .5, .01],
    ['ha_vmax', 'Velocidad máxima', 3, 16, .5], ['ha_giro', 'Cuánto corrigen hacia ti', 0, .2, .005, '0 = bajan rectos']
  ],
  dibujos: [HA_SPR],
  crear(G, w, c) {
    for (const [sx, sy, turno] of haFormacion(w, c.ha_n)) {
      ideaNuevo(G, 'ha', sx + rnd(-30, 30), sy - 280, { sx, sy, sale: ideaSeg(1.6 + c.ha_espera + turno * c.ha_cad), lanzado: false, spr: HA_SPR, caja: { hitW: 14, hitH: 10 } });
    }
  },
  mover(G, e, c) {
    if (!e.lanzado) {
      e.x += (e.sx - e.x) * .06; e.y += (e.sy + Math.sin(e.t / 20) * 3 - e.y) * .06;
      if (G.ola.t >= e.sale) { e.lanzado = true; e.vx = 0; e.vy = .5; }
      return;
    }
    e.vy = Math.min(c.ha_vmax, e.vy + c.ha_acel);
    e.vx = (e.vx + clamp(G.P.x - e.x, -1, 1) * c.ha_giro * e.vy) * .97;
    e.x += e.vx; e.y += e.vy;
    e.rot = Math.atan2(-e.vx, e.vy);
  },
  dibujar(x, e) {
    if (e.lanzado) {   // estela del motor, más larga cuanto más rápido
      x.strokeStyle = '#ffd23f88'; x.lineWidth = 2; x.beginPath();
      for (const d of [-5, 5]) { x.moveTo(e.x + d, e.y - 10); x.lineTo(e.x + d - e.vx * 2, e.y - 10 - e.vy * 3); }
      x.stroke(); x.lineWidth = 1;
    }
    ideaPintar(x, e);
  }
};
