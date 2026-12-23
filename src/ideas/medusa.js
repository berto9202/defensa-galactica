// IDEA: Medusas. Bajan despacio a impulsos, como nadando. En cada impulso se encogen, dan un empujón hacia abajo y
// sueltan un anillo de balas lentas (girado un poco cada vez). Salen por abajo.
// Oleada 2: más medusas, escalonadas.
import { W, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaAnillo, ideaSeg, ideaPintar } from './comun.js';

export const ME_DEFAULTS = { me_n: 4, me_vy: .3, me_pulso: 2.2, me_balas: 10, me_vb: 1.4, me_vida: 3 };
const ME_SPR = [
  spr(["...mmmmm...", "..mmwwwmm..", ".mmwmmmwmm.", "mmmmmmmmmmm", "mpmpmpmpmpm", ".p.p.p.p.p.", ".p.p.p.p.p.", "p.p.p.p.p.p", ".p.p.p.p.p."]),
  spr(["...........", "...mmmmm...", "..mmwwwmm..", ".mmmmmmmmm.", ".mpmpmpmpm.", "..p.p.p.p..", "..p.p.p.p..", "..p.p.p.p..", "...p.p.p..."])
];

export const IDEA_MEDUSA = {
  id: 'medusa', n: 'Medusas', corto: 'a cada impulso, un anillo de balas',
  d: 'Bajan despacio a impulsos, como nadando. En cada impulso se encogen, dan un empujón hacia abajo y sueltan un anillo de balas lentas, girado un poco cada vez. Salen por abajo.',
  oleadas: 2, olas: ['cuatro en fila', 'más, escalonadas'],
  D: ME_DEFAULTS,
  barras: [
    ['me_n', 'Medusas (oleada 1)', 1, 8, 1, 'En la oleada 2, dos más'], ['me_vy', 'Velocidad de bajada', .05, 1.5, .05],
    ['me_pulso', 'Segundos entre impulsos', .8, 5, .1], ['me_balas', 'Balas por anillo', 3, 24, 1],
    ['me_vb', 'Velocidad de las balas', .5, 4, .1], ['me_vida', 'Golpes que aguantan', 1, 10, 1]
  ],
  dibujos: ME_SPR,
  crear(G, w, c) {
    const n = c.me_n + (w === 2 ? 2 : 0);
    for (let i = 0; i < n; i++) {
      const x0 = n === 1 ? W / 2 : 40 + (W - 80) * i / (n - 1);
      ideaNuevo(G, 'me', x0, -20 - (w === 2 ? (i % 3) * 70 : 0), { x0, off: Math.round(i * ideaSeg(c.me_pulso) / n), giro: rnd(0, 6), ph: rnd(0, 6), hp: c.me_vida, spr: ME_SPR[0], caja: { hitW: 15, hitH: 13 } });
    }
  },
  mover(G, e, c) {
    const pt = (e.t + e.off) % ideaSeg(c.me_pulso);
    if (pt === 0 && e.y > 10) { e.vy = c.me_vy + 1.6; e.giro += .3; ideaAnillo(G, e.x, e.y + 6, c.me_balas, c.me_vb, e.giro, { c: '#ff4fd8' }); }
    e.vy += (c.me_vy - e.vy) * .03; e.y += Math.max(e.vy, .1);
    e.x = e.x0 + Math.sin(e.t / 60 + e.ph) * 12;
    e.spr = ME_SPR[pt < 20 ? 1 : 0];
  },
  dibujar(x, e) { ideaPintar(x, e); }
};
