// IDEA: Minador. Una nave cruza la pantalla soltando minas. Cada mina baja, se para, parpadea cada vez más deprisa
// y estalla en un anillo de balas. Las minas se pueden destruir antes de que estallen (sin anillo).
// Oleada 2: dos minadores a distintas alturas, en sentidos contrarios.
import { W, TAU, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { explode } from '../core/world.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaAnillo, ideaSeg } from './comun.js';

export const MI_DEFAULTS = { mi_v: 1.5, mi_cada: .8, mi_mecha: 3, mi_balas: 8, mi_vb: 2, mi_vida: 6 };
const MI_NAVE = spr(["...AAAAAAAAA...", ".AAaaaaaaaaaAA.", "AaaoaaoaaoaaaaA", "AaaaaaaaaaaaaaA", ".AAAAkkkkkAAAA.", "......kok......"]);
const MI_FILAS = ["..r.r..", ".rkkkr.", "rkkrkkr", ".krrrk.", "rkkrkkr", ".rkkkr.", "..r.r.."];
const MI_MINA = [spr(MI_FILAS), spr(MI_FILAS.map(f => f.replace(/k/g, 'y')))];

export const IDEA_MINADOR = {
  id: 'minador', n: 'Minador', corto: 'siembra minas que estallan en anillo',
  d: 'Una nave cruza soltando minas. Cada mina baja, se para y parpadea cada vez más deprisa hasta estallar en un anillo de balas. Destrúyelas antes o apártate del anillo.',
  oleadas: 2, olas: ['un minador', 'dos, en sentidos contrarios'],
  D: MI_DEFAULTS,
  barras: [
    ['mi_v', 'Velocidad del minador', .5, 4, .1], ['mi_cada', 'Segundos entre minas', .3, 3, .1],
    ['mi_mecha', 'Segundos hasta que estalla la mina', 1, 6, .25, 'Desde que se para'], ['mi_balas', 'Balas del anillo', 3, 20, 1],
    ['mi_vb', 'Velocidad de las balas', .5, 5, .25], ['mi_vida', 'Golpes que aguanta el minador', 1, 20, 1]
  ],
  dibujos: [MI_NAVE, ...MI_MINA],
  crear(G, w, c) {
    const pasadas = w === 1 ? [[-40, 100, 1]] : [[-40, 90, 1], [W + 40, 170, -1]];
    for (const [x, y, dir] of pasadas) ideaNuevo(G, 'mi', x, y, { dir, hp: c.mi_vida, spr: MI_NAVE, caja: { hitW: 22, hitH: 9 }, margen: 70 });
  },
  mover(G, e, c) {
    if (e.k === 'mi') {
      e.x += e.dir * c.mi_v;
      if (e.t % ideaSeg(c.mi_cada) === 0 && e.x > 20 && e.x < W - 20) {
        ideaNuevo(G, 'mina', e.x, e.y + 12, { vy: 1.2, para: rnd(260, 460), mecha: ideaSeg(c.mi_mecha), spr: MI_MINA[0], caja: { hitW: 9, hitH: 9 } });
      }
      return;
    }
    if (e.y < e.para) { e.y += e.vy; e.vy = Math.max(.3, e.vy * .995); return; }
    e.mecha--;
    e.spr = MI_MINA[(e.t >> (e.mecha < 60 ? 2 : 4)) & 1];   // parpadea más deprisa al final
    if (e.mecha <= 0) {
      ideaAnillo(G, e.x, e.y, c.mi_balas, c.mi_vb, rnd(0, TAU), { c: '#ff9a3c' });
      explode(G, e.x, e.y, '#ff9a3c', 10); snd(200, .2, 'sawtooth', .03, -100); e.dead = true;
    }
  }
};
