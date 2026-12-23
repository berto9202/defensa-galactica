// IDEA: Parpadeantes. Desaparecen y aparecen en otro sitio. Al aparecer se ven a medias (aviso) y no se les puede
// dar; luego se materializan, te disparan una ráfaga y vuelven a desaparecer. Solo se les da mientras se ven del todo.
// Tras varias apariciones se van. Oleada 2: más a la vez y se dejan ver menos tiempo.
import { W, PY, TAU, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaApunta, ideaSeg, ideaPintar } from './comun.js';

export const PP_DEFAULTS = { pp_n: 3, pp_veces: 5, pp_aviso: .8, pp_visible: 1.6, pp_rafaga: 3, pp_vb: 3.2, pp_vida: 2 };
const PP_SPR = spr(["....m....", "...mpm...", "..mpwpm..", ".mpwkwpm.", "mpwkmkwpm", ".mpwkwpm.", "..mpwpm..", "...mpm...", "....m...."]);

function ppOcultar(e) { e.fase = 'oculto'; e.oculto = true; e.cuenta = ideaSeg(rnd(.5, 1.5)); }

export const IDEA_PARPADEO = {
  id: 'parpadeo', n: 'Parpadeantes', corto: 'aparecen, disparan y se esfuman',
  d: 'Aparecen en un sitio (primero se ven a medias y no se les puede dar), te disparan una ráfaga y desaparecen para salir en otro. Solo se les da mientras se ven del todo.',
  oleadas: 2, olas: ['tres a la vez', 'más, y se dejan ver menos'],
  D: PP_DEFAULTS,
  barras: [
    ['pp_n', 'A la vez (oleada 1)', 1, 6, 1, 'En la oleada 2, dos más'], ['pp_veces', 'Apariciones antes de irse', 1, 12, 1],
    ['pp_aviso', 'Segundos de aviso al aparecer', .2, 2, .1], ['pp_visible', 'Segundos que se dejan ver', .5, 4, .1, 'En la oleada 2, un 30 % menos'],
    ['pp_rafaga', 'Balas por ráfaga', 1, 8, 1], ['pp_vb', 'Velocidad de las balas', 1, 6, .1], ['pp_vida', 'Golpes que aguantan', 1, 6, 1]
  ],
  dibujos: [PP_SPR],
  crear(G, w, c) {
    const n = c.pp_n + (w === 2 ? 2 : 0);
    for (let i = 0; i < n; i++) { const e = ideaNuevo(G, 'pp', -50, -50, { veces: c.pp_veces, hp: c.pp_vida, spr: PP_SPR, caja: { hitW: 13, hitH: 13 } }); ppOcultar(e); e.cuenta = ideaSeg(.3 + i * .5); }
  },
  mover(G, e, c) {
    if (--e.cuenta > 0) {
      if (e.fase === 'visible') { const k = ideaSeg(c.pp_visible * (G.ola.w === 2 ? .7 : 1)) - e.cuenta; if (k % 8 === 0 && k / 8 >= 1 && k / 8 <= c.pp_rafaga) ideaApunta(G, e, c.pp_vb, { c: '#ff4fd8' }); }
      return;
    }
    if (e.fase === 'oculto') {
      if (e.veces <= 0) { e.dead = e.fuera = true; return; }
      e.fase = 'aviso'; e.oculto = false; e.intocable = true; e.cuenta = ideaSeg(c.pp_aviso);
      e.x = rnd(30, W - 30); e.y = rnd(60, 360); if (Math.abs(e.x - G.P.x) < 50 && e.y > PY - 200) e.y = rnd(60, 200);
      snd(1800, .1, 'sine', .02, -1200);
    } else if (e.fase === 'aviso') { e.fase = 'visible'; e.intocable = false; e.cuenta = ideaSeg(c.pp_visible * (G.ola.w === 2 ? .7 : 1)); }
    else { e.veces--; ppOcultar(e); snd(600, .1, 'sine', .02, 900); }
  },
  dibujar(x, e, fl, G, c) {
    if (e.fase === 'aviso') {
      const f = e.cuenta / ideaSeg(c.pp_aviso);
      e.alpha = (fl >> 2) % 2 ? .25 : .55; ideaPintar(x, e); e.alpha = null;
      x.strokeStyle = '#ff4fd8aa'; x.beginPath(); x.arc(e.x, e.y, 14 + 30 * f, 0, TAU); x.stroke();
    } else ideaPintar(x, e);
  }
};
