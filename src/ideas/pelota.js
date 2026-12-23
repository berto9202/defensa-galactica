// IDEA: Pelotas. Rebotan por las cuatro paredes, también por la de abajo (pasan por tu altura), y van más deprisa
// en cada rebote. Tras unos cuantos rebotes dejan de rebotar y se van por donde les toque.
// Oleada 1: dos pelotas. Oleada 2: más.
import { W, H, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaPintar } from './comun.js';

export const PE_DEFAULTS = { pe_n: 4, pe_v: 2.5, pe_acel: 1.06, pe_vmax: 7, pe_rebotes: 8, pe_vida: 3 };
const PE_SPR = spr(["..rrwrr..", ".rrrwrrr.", "rrrrwrrrr", "wwwwwwwww", "rrrrwrrrr", "rrrrwrrrr", "wwwwwwwww", ".rrrwrrr.", "..rrwrr.."]);
const PE_R = 13;

export const IDEA_PELOTA = {
  id: 'pelota', n: 'Pelotas', corto: 'rebotan por toda la pantalla',
  d: 'Rebotan por las cuatro paredes, también por la de abajo (así que pasan por tu altura), y van más deprisa en cada rebote. Tras unos cuantos rebotes se van.',
  oleadas: 2, olas: ['dos pelotas', 'más pelotas'],
  D: PE_DEFAULTS,
  barras: [
    ['pe_n', 'Oleada 2: pelotas', 2, 8, 1], ['pe_v', 'Velocidad al entrar', 1, 6, .1], ['pe_acel', 'Aceleración en cada rebote', 1, 1.3, .01, '1,06 = un 6 % más rápida'],
    ['pe_vmax', 'Velocidad máxima', 2, 12, .5], ['pe_rebotes', 'Rebotes antes de irse', 1, 20, 1], ['pe_vida', 'Golpes que aguantan', 1, 10, 1]
  ],
  dibujos: [PE_SPR],
  crear(G, w, c) {
    const n = w === 1 ? 2 : c.pe_n;
    for (let i = 0; i < n; i++) {
      const a = rnd(.5, 1.1) * (i % 2 ? 1 : -1) + Math.PI / 2;
      ideaNuevo(G, 'pe', rnd(60, W - 60), -20 - i * 50, { vx: Math.cos(a) * c.pe_v, vy: Math.sin(a) * c.pe_v, reb: 0, hp: c.pe_vida, spr: PE_SPR, caja: { hitW: 13, hitH: 13 } });
    }
  },
  mover(G, e, c) {
    e.x += e.vx; e.y += e.vy; e.rot = (e.rot || 0) + e.vx * .03;
    if (e.reb >= c.pe_rebotes) { if (e.y < -40) e.dead = e.fuera = true; return; }   // ya no rebota: se va
    let reboto = false;
    if (e.x < PE_R || e.x > W - PE_R) { e.vx = -e.vx; e.x = clamp(e.x, PE_R, W - PE_R); reboto = true; }
    if (e.y > H - PE_R) { e.vy = -Math.abs(e.vy); reboto = true; }
    if (e.y < PE_R && e.vy < 0) { e.vy = Math.abs(e.vy); reboto = true; }
    if (reboto) {
      e.reb++; const v = Math.hypot(e.vx, e.vy), k = Math.min(c.pe_vmax, v * c.pe_acel) / v;
      e.vx *= k; e.vy *= k; snd(300 + e.reb * 40, .05, 'square', .02);
    }
  },
  dibujar(x, e) { ideaPintar(x, e); }
};
