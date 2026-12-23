// IDEA: Desviadores. Generan un campo redondo que empuja tus balas hacia fuera, así que se curvan y no les llegan.
// El campo se apaga a ratos: ese es el momento de dispararles. Sueltan de vez en cuando una bala lenta hacia ti.
// Se van al cabo de un rato. Oleada 2: varios, con los campos solapados.
import { W, TAU, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaApunta, ideaSeg, ideaPintar } from './comun.js';

export const DE_DEFAULTS = { de_n: 3, de_radio: 90, de_fuerza: .35, de_ciclo: 3, de_apagado: .35, de_vida: 4, de_tiro: 2.5, de_tiempo: 30 };
const DE_SPR = spr(["...bbbbb...", "..bBBBBBb..", ".bBcccccBb.", "bBccwwwccBb", "bBcwwkwwcBb", "bBccwwwccBb", ".bBcccccBb.", "..bBBBBBb..", "...b.b.b..."]);
const deEncendido = (e, c) => (e.t % ideaSeg(c.de_ciclo)) / ideaSeg(c.de_ciclo) < 1 - c.de_apagado;

export const IDEA_DESVIADOR = {
  id: 'desviador', n: 'Desviadores', corto: 'un campo aparta tus balas',
  d: 'Generan un campo redondo que empuja tus balas hacia fuera: se curvan y no les llegan. El campo se apaga a ratos y entonces se les puede dar. Sueltan de vez en cuando una bala lenta hacia ti.',
  oleadas: 2, olas: ['uno en el centro', 'varios con los campos solapados'],
  D: DE_DEFAULTS,
  barras: [
    ['de_n', 'Oleada 2: desviadores', 2, 5, 1], ['de_radio', 'Radio del campo', 30, 180, 5], ['de_fuerza', 'Fuerza con que empuja tus balas', .05, 1.5, .05],
    ['de_ciclo', 'Segundos por ciclo del campo', 1, 8, .25], ['de_apagado', 'Parte del ciclo con el campo apagado', 0, .9, .05, '0,35 = apagado un 35 % del tiempo'],
    ['de_vida', 'Golpes que aguantan', 1, 12, 1], ['de_tiro', 'Segundos entre disparos', .5, 8, .25], ['de_tiempo', 'Segundos hasta que se van', 10, 60, 1]
  ],
  dibujos: [DE_SPR],
  crear(G, w, c) {
    const n = w === 1 ? 1 : c.de_n;
    for (let i = 0; i < n; i++) {
      const x0 = n === 1 ? W / 2 : 70 + (W - 140) * i / (n - 1);
      ideaNuevo(G, 'de', x0, -30, { x0, yy: 140 + (i % 2) * 90, cool: ideaSeg(rnd(1, c.de_tiro)), hp: c.de_vida, spr: DE_SPR, caja: { hitW: 15, hitH: 14 } });
    }
  },
  paso(G, c) {
    for (const e of G.en) {
      if (e.k !== 'de' || !deEncendido(e, c)) continue;
      for (const b of G.pb) {
        const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy);
        if (d > 1 && d < c.de_radio) { const f = c.de_fuerza * (1.4 - d / c.de_radio); b.vx += dx / d * f; b.vy += dy / d * f * .3; }
      }
    }
  },
  mover(G, e, c) {
    if (e.t > ideaSeg(c.de_tiempo)) { e.vy -= .04; e.y += e.vy; if (e.y < -40) e.dead = e.fuera = true; }
    else { e.y += (e.yy - e.y) * .03; e.x = e.x0 + Math.sin(e.t / 120) * 60; }
    if (--e.cool <= 0 && e.y > 20) { e.cool = ideaSeg(c.de_tiro); ideaApunta(G, e, 1.6, { c: '#7fb2ff', r: 4 }); }
  },
  dibujar(x, e, fl, G, c) {
    if (deEncendido(e, c)) {
      x.strokeStyle = '#36d6ff55'; x.lineWidth = 2; x.setLineDash([6, 6]); x.lineDashOffset = -fl;
      x.beginPath(); x.arc(e.x, e.y, c.de_radio - (fl % 20) * .4, 0, TAU); x.stroke(); x.setLineDash([]); x.lineWidth = 1;
      x.fillStyle = '#36d6ff10'; x.beginPath(); x.arc(e.x, e.y, c.de_radio, 0, TAU); x.fill();
    }
    ideaPintar(x, e);
  }
};
