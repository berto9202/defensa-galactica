// IDEA: Acorazados. Naves blindadas con un escudo que siempre gira para mirarte, pero con retraso. Las balas que
// llegan por el lado del escudo rebotan; hay que moverse rápido para pillarlas de lado o aprovechar la curva de la
// bala lenta. Disparan desde el escudo hacia ti. Se van al cabo de un rato.
// Oleada 2: más acorazados y que giran más deprisa.
import { W, PY, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { explode } from '../core/world.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaBala, ideaDanar, ideaPintar, ideaSeg, ideaAng } from './comun.js';

export const AC_DEFAULTS = { ac_n: 3, ac_vida: 3, ac_arco: 120, ac_gira: 70, ac_tiro: 1.8, ac_vb: 2.5, ac_tiempo: 25 };
const AC_SPR = spr(["..AAAAAAA..", ".AaaaaaaaA.", "AaabbbbbaaA", "AabBwwwBbaA", "AabwrrrwbaA", "AabBwwwBbaA", "AaabbbbbaaA", ".AaaaaaaaA.", "..AAAAAAA.."]);

export const IDEA_ACORAZADO = {
  id: 'acorazado', n: 'Acorazados', corto: 'escudo que gira para mirarte',
  d: 'Llevan un escudo que siempre gira hacia ti, pero con retraso. Por el lado del escudo tus balas rebotan: muévete deprisa para pillarlos de lado o usa la curva de la bala lenta. Disparan desde el escudo.',
  oleadas: 2, olas: ['tres acorazados', 'más, y giran más deprisa'],
  D: AC_DEFAULTS,
  barras: [
    ['ac_n', 'Acorazados (oleada 1)', 1, 6, 1, 'En la oleada 2, dos más'], ['ac_vida', 'Golpes que aguantan', 1, 10, 1],
    ['ac_arco', 'Ancho del escudo', 30, 300, 10, 'Grados que cubre'], ['ac_gira', 'Velocidad de giro del escudo', 10, 360, 10, 'Grados por segundo'],
    ['ac_tiro', 'Segundos entre disparos', .5, 5, .1], ['ac_vb', 'Velocidad de la bala', 1, 6, .25], ['ac_tiempo', 'Segundos hasta que se van', 8, 60, 1]
  ],
  dibujos: [AC_SPR],
  crear(G, w, c) {
    const n = c.ac_n + (w === 2 ? 2 : 0);
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? W / 2 : 50 + (W - 100) * i / (n - 1);
      ideaNuevo(G, 'ac', x, -30, { yy: 110 + (i % 2) * 80, dx: i % 2 ? 1 : -1, ang: Math.PI / 2, gira: w === 2 ? 1.5 : 1, cool: ideaSeg(rnd(.5, c.ac_tiro)), hp: c.ac_vida, spr: AC_SPR, caja: { hitW: 16, hitH: 14 } });
    }
  },
  mover(G, e, c) {
    if (e.t > ideaSeg(c.ac_tiempo)) { e.vy -= .05; e.y += e.vy; if (e.y < -40) e.dead = e.fuera = true; }
    else { e.y += (e.yy - e.y) * .03; e.x += e.dx * .8; if (e.x < 40 || e.x > W - 40) { e.dx *= -1; e.x = clamp(e.x, 40, W - 40); } }
    const meta = Math.atan2(PY - e.y, G.P.x - e.x), g = c.ac_gira * e.gira * Math.PI / 180 / 60;
    e.ang += clamp(ideaAng(meta, e.ang), -g, g);
    if (--e.cool <= 0 && e.y > 20) {
      e.cool = ideaSeg(c.ac_tiro);
      ideaBala(G, e.x + Math.cos(e.ang) * 20, e.y + Math.sin(e.ang) * 20, Math.cos(e.ang) * c.ac_vb, Math.sin(e.ang) * c.ac_vb, { c: '#36d6ff' });
    }
  },
  golpe(G, e, b, c) {
    // ¿de dónde viene la bala? Si llega por el lado que tapa el escudo, rebota
    const viene = Math.atan2(-b.vy, -b.vx);
    if (Math.abs(ideaAng(viene, e.ang)) < c.ac_arco * Math.PI / 360) { b.dead = true; explode(G, b.x, b.y, '#36d6ff', 4); snd(1600, .04, 'square', .02); return; }
    b.dead = true; ideaDanar(G, e, '#7fb2ff');
  },
  dibujar(x, e, fl, G, c) {
    ideaPintar(x, e);
    const a = c.ac_arco * Math.PI / 360;
    x.strokeStyle = '#36d6ff'; x.lineWidth = 4; x.beginPath(); x.arc(e.x, e.y, 20, e.ang - a, e.ang + a); x.stroke();
    x.strokeStyle = '#ffffff88'; x.lineWidth = 1; x.beginPath(); x.arc(e.x, e.y, 22, e.ang - a, e.ang + a); x.stroke();
  }
};
