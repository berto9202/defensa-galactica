// IDEA: Muro. Una pared de bloques ocupa todo el ancho y baja por la pantalla. Trae algún hueco ya abierto; puedes
// abrir el tuyo a tiros (cada bloque aguanta unos golpes) y meterte en él antes de que la pared llegue a tu altura.
// Oleada 2: tres paredes seguidas, con los huecos en sitios distintos y la última sin hueco.
import { W, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaPintar } from './comun.js';

export const MU_DEFAULTS = { mu_vy: .45, mu_vida: 2, mu_filas: 2, mu_huecos: 1, mu_sep: 220 };
const MU_FILAS = ["nnnnnNnnnnn", "qqnqqNqqnqq", "NNNNNNNNNNN", "nnNnnnnnNnn", "qqNqqnqqNqq"];
const MU_SPR = spr(MU_FILAS);
const MU_ROTO = spr(MU_FILAS.map((f, j) => j === 1 || j === 3 ? f.replace(/q/g, 'k') : f));
const MU_COLS = 15;   // bloques de 32 píxeles en 480

export const IDEA_MURO = {
  id: 'muro', n: 'Muro', corto: 'pared que baja: ábrete un hueco',
  d: 'Una pared de bloques ocupa todo el ancho y baja despacio. Trae algún hueco abierto, pero puedes abrir el tuyo a tiros y meterte en él antes de que llegue a tu altura.',
  oleadas: 2, olas: ['una pared', 'tres seguidas; la última, sin hueco'],
  D: MU_DEFAULTS,
  barras: [
    ['mu_vy', 'Velocidad de bajada', .15, 1.5, .05], ['mu_vida', 'Golpes por bloque', 1, 6, 1], ['mu_filas', 'Filas de bloques', 1, 4, 1],
    ['mu_huecos', 'Huecos ya abiertos', 0, 4, 1, 'Cada hueco es de un bloque'], ['mu_sep', 'Oleada 2: distancia entre paredes', 120, 400, 10]
  ],
  dibujos: [MU_SPR, MU_ROTO],
  crear(G, w, c) {
    const muros = w === 1 ? 1 : 3;
    for (let k = 0; k < muros; k++) {
      const huecos = new Set(), n = w === 2 && k === muros - 1 ? 0 : c.mu_huecos;
      while (huecos.size < n) huecos.add(Math.floor(rnd(0, MU_COLS)));
      for (let r = 0; r < c.mu_filas; r++) for (let i = 0; i < MU_COLS; i++) {
        if (!huecos.has(i)) ideaNuevo(G, 'mu', 16 + i * 32, -20 - k * c.mu_sep - r * 16, { hp: c.mu_vida, spr: MU_SPR, caja: { hitW: 16, hitH: 8 }, sinBarra: true });
      }
    }
  },
  mover(G, e, c) { e.y += c.mu_vy; e.spr = e.hp < e.hp0 ? MU_ROTO : MU_SPR; },
  dibujar(x, e) { if (e.y > -20) ideaPintar(x, e); }
};
