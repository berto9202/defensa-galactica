// IDEA: Amebas. Gotas vivas que rebotan por la parte de arriba de la pantalla y se van acercando a ti de lado. Al
// morir se dividen en dos más pequeñas. Las más pequeñas no rebotan en la línea de abajo: bajan hasta tu altura.
// Al cabo de un rato, las que queden se dejan caer y se van. Oleada 2: dos grandes y una mediana.
import { W, H, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaMuere, ideaSeg, ideaPintar } from './comun.js';
import { snd } from '../core/audio.js';

export const AM_DEFAULTS = { am_v: 1.4, am_vida: 3, am_atrae: .02, am_suelo: 430, am_tiempo: 40 };
const AM_SPR = {
  3: [spr(["....ggggg....", "..ggdgggggg..", ".gggggwwgggg.", "gggdggwwggdgg", "ggggggggggggg", "gggggdgggggg.", ".gggggggdggg.", "..ggggggggg..", "....gg.ggg..."]),
    spr(["...ggggggg...", ".ggdggggggg..", "gggggwwgggggg", "ggdgggwwggdgg", "ggggggggggggg", ".ggggdggggggg", "..ggggggdgg..", "...gggggggg..", "....g..gg...."])],
  2: [spr(["..ggggg..", ".ggdgwwg.", "gggggwwgg", "gdgggggdg", ".ggggggg.", "..gg.gg.."]), spr([".gggggg..", "gggdgwwg.", "gggggwwgg", ".gdggggdg", "..gggggg.", "...g.gg.."])],
  1: [spr([".ggg.", "ggwgg", "gdggg", ".ggg."]), spr(["..gg.", "gggwg", "ggdgg", ".gg.."])]
};
const AM_CAJA = { 3: { hitW: 18, hitH: 14 }, 2: { hitW: 13, hitH: 9 }, 1: { hitW: 8, hitH: 7 } };

function amNueva(G, c, tam, x, y, vx, vy) {
  return ideaNuevo(G, 'am', x, y, { tam, vx, vy, hp: Math.max(1, Math.round(c.am_vida * tam / 3)), ph: rnd(0, 20), spr: AM_SPR[tam][0], caja: AM_CAJA[tam], sinBarra: true });
}

export const IDEA_AMEBA = {
  id: 'ameba', n: 'Amebas', corto: 'rebotan y se dividen al morir',
  d: 'Gotas vivas que rebotan por la parte de arriba y se van acercando a ti de lado. Al morir se dividen en dos más pequeñas; las más pequeñas bajan hasta tu altura. Al cabo de un rato, las que quedan se van.',
  oleadas: 2, olas: ['una grande', 'dos grandes y una mediana'],
  D: AM_DEFAULTS,
  barras: [
    ['am_v', 'Velocidad', .5, 4, .1, 'Las pequeñas, algo más rápidas'], ['am_vida', 'Golpes de la grande', 1, 10, 1, 'Las mediana y pequeña, en proporción'],
    ['am_atrae', 'Cuánto se acercan a ti de lado', 0, .1, .005], ['am_suelo', 'Línea en la que rebotan', 250, 560, 10, 'Píxeles desde arriba. Las pequeñas bajan hasta tu altura'],
    ['am_tiempo', 'Segundos hasta que se van', 10, 90, 5]
  ],
  dibujos: [...AM_SPR[3], ...AM_SPR[2], ...AM_SPR[1]],
  crear(G, w, c) {
    amNueva(G, c, 3, W * .3, -20, c.am_v, c.am_v);
    if (w === 2) { amNueva(G, c, 3, W * .7, -60, -c.am_v, c.am_v); amNueva(G, c, 2, W * .5, -120, c.am_v, c.am_v); }
  },
  mover(G, e, c) {
    e.spr = AM_SPR[e.tam][((e.t + e.ph) >> 4) & 1];
    if (G.ola.t > ideaSeg(c.am_tiempo)) { e.vy += .08; e.x += e.vx; e.y += e.vy; return; }   // se dejan caer y se van
    const v = c.am_v * (1 + (3 - e.tam) * .25), suelo = e.tam === 1 ? H - 30 : c.am_suelo;
    e.vx += clamp(G.P.x - e.x, -1, 1) * c.am_atrae;
    const s = Math.hypot(e.vx, e.vy) || 1; e.vx *= v / s; e.vy *= v / s;
    e.x += e.vx; e.y += e.vy;
    if (e.x < 15 || e.x > W - 15) { e.vx = -e.vx; e.x = clamp(e.x, 15, W - 15); }
    if (e.y > suelo) { e.vy = -Math.abs(e.vy); e.y = suelo; }
    if (e.y < 30 && e.vy < 0 && e.t > 60) { e.vy = Math.abs(e.vy); }
  },
  golpe(G, e, b, c) {
    b.dead = true; e.fl = 6;
    if (--e.hp > 0) { snd(400, .06, 'sine', .03, -100); return; }
    ideaMuere(G, e, '#5df28a', 12);
    if (e.tam > 1) for (const s of [-1, 1]) amNueva(G, c, e.tam - 1, e.x + s * 8, e.y, s * c.am_v, -c.am_v);
  },
  dibujar(x, e) { ideaPintar(x, e); }
};
