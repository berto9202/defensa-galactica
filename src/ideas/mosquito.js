// IDEA: Mosquitos. Un enjambre de bichos pequeños y nerviosos que zumban sobre ti cambiando de dirección sin parar.
// De vez en cuando uno pica: baja en línea recta hacia donde estabas y vuelve a subir. Al cabo de un rato se van.
// Oleada 1: pocos. Oleada 2: más. Oleada 3: muchos y más rápidos.
import { W, PY, TAU, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaSeg, ideaHacia, ideaPintar } from './comun.js';

export const MO_DEFAULTS = { mo_n: 12, mo_v: 3, mo_nervio: .6, mo_atrae: .02, mo_altura: 330, mo_pica: .003, mo_tiempo: 18 };
const MO_SPR = [spr(["w...w", ".wyw.", "..y..", ".k.k."], 2), spr(["..w..", "wwyww", "..y..", ".k.k."], 2)];

export const IDEA_MOSQUITO = {
  id: 'mosquito', n: 'Mosquitos', corto: 'enjambre nervioso que pica',
  d: 'Un enjambre de bichos pequeños y nerviosos zumba sobre ti cambiando de dirección sin parar. De vez en cuando uno pica: baja en línea recta hacia donde estabas y vuelve a subir. Al cabo de un rato se van.',
  oleadas: 3, olas: ['pocos', 'más', 'muchos y más rápidos'],
  D: MO_DEFAULTS,
  barras: [
    ['mo_n', 'Mosquitos (oleada 1)', 4, 40, 1, 'Oleada 2: ×1,5 · oleada 3: ×2'], ['mo_v', 'Velocidad', 1, 6, .1], ['mo_nervio', 'Nervio (cambios de dirección)', 0, 1.5, .05],
    ['mo_atrae', 'Cuánto se acercan a ti', 0, .1, .005], ['mo_altura', 'Altura a la que zumban', 100, 500, 10, 'Píxeles desde arriba'],
    ['mo_pica', 'Probabilidad de picar', 0, .02, .001, 'Por mosquito y fotograma'], ['mo_tiempo', 'Segundos hasta que se van', 5, 60, 1]
  ],
  dibujos: MO_SPR,
  crear(G, w, c) {
    const n = Math.round(c.mo_n * [1, 1.5, 2][w - 1]), vm = w === 3 ? 1.3 : 1;
    for (let i = 0; i < n; i++) ideaNuevo(G, 'mo', rnd(20, W - 20), rnd(-80, -10), { a: rnd(0, TAU), vm, pica: false, spr: MO_SPR[0], caja: { hitW: 7, hitH: 6 } });
  },
  mover(G, e, c) {
    const v = c.mo_v * e.vm;
    e.spr = MO_SPR[(e.t >> 1) & 1];
    if (G.ola.t > ideaSeg(c.mo_tiempo)) { e.vy -= .15; e.y += e.vy; e.x += e.vx; if (e.y < -30) e.dead = e.fuera = true; return; }
    if (e.pica) {
      e.x += e.vx; e.y += e.vy;
      if (e.y > PY + 10) { e.pica = false; e.vy = -v; }
      return;
    }
    if (Math.random() < c.mo_pica && e.y > 0) { e.pica = true; [e.vx, e.vy] = ideaHacia(e.x, e.y, G.P.x, PY + 20, v * 1.8); return; }
    e.a += rnd(-1, 1) * c.mo_nervio;
    const ax = Math.cos(e.a) * v + (G.P.x - e.x) * c.mo_atrae, ay = Math.sin(e.a) * v + (c.mo_altura - e.y) * c.mo_atrae;
    e.vx = e.vx * .8 + ax * .2; e.vy = e.vy * .8 + ay * .2;
    const s = Math.hypot(e.vx, e.vy); if (s > v) { e.vx *= v / s; e.vy *= v / s; }
    e.x = clamp(e.x + e.vx, 6, W - 6); e.y += e.vy;
  }
};
