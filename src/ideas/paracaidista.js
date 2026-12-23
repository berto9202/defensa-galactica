// IDEA: Paracaidistas. Cápsulas que bajan despacio colgadas de un paracaídas. Si llegan al suelo, parpadean un
// momento y estallan en una onda de fuego a ras de suelo: hay que alejarse. Una vez en el suelo ya no se les puede
// dar (tus balas salen por encima). Oleada 2: caen justo sobre ti y más seguidas.
import { W, H, TAU, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaSeg, ideaPintar } from './comun.js';

export const PA_DEFAULTS = { pa_n: 8, pa_cada: 1.2, pa_vy: .7, pa_onda: 110, pa_vonda: 4, pa_aviso: 1 };
const PA_SPR = spr([".aAAAa.", "aAoooAa", "AowwwoA", "AowwwoA", "aAoooAa", ".aAAAa.", "..A.A.."]);
const PA_SUELO = H - 16;

export const IDEA_PARACAIDISTA = {
  id: 'paracaidista', n: 'Paracaidistas', corto: 'si tocan el suelo, onda de fuego',
  d: 'Cápsulas que bajan despacio con paracaídas. Si llegan al suelo parpadean y estallan en una onda de fuego a ras de suelo: aléjate. En el suelo ya no se les puede dar.',
  oleadas: 2, olas: ['caen en cualquier sitio', 'caen sobre ti, más seguidas'],
  D: PA_DEFAULTS,
  barras: [
    ['pa_n', 'Cápsulas', 2, 20, 1], ['pa_cada', 'Segundos entre cápsulas', .3, 4, .1, 'En la oleada 2, algo menos'],
    ['pa_vy', 'Velocidad de bajada', .2, 2, .05], ['pa_onda', 'Alcance de la onda', 30, 250, 5, 'Píxeles a cada lado'],
    ['pa_vonda', 'Velocidad de la onda', 1, 10, .5], ['pa_aviso', 'Segundos de aviso en el suelo', 0, 3, .1]
  ],
  dibujos: [PA_SPR],
  crear(G, w, c) { G.ola.pend = c.pa_n; G.ola.prox = 0; },
  paso(G, c) {
    if (G.ola.pend > 0 && --G.ola.prox <= 0) {
      const sobreTi = G.ola.w === 2;
      G.ola.prox = ideaSeg(c.pa_cada * (sobreTi ? .7 : 1)); G.ola.pend--;
      const x = sobreTi ? clamp(G.P.x + rnd(-30, 30), 30, W - 30) : rnd(30, W - 30);
      ideaNuevo(G, 'pa', x, -30, { x0: x, fase: 'cae', ph: rnd(0, TAU), spr: PA_SPR, caja: { hitW: 11, hitH: 11 } });
    }
  },
  mover(G, e, c) {
    if (e.fase === 'cae') {
      e.y += c.pa_vy; e.x = e.x0 + Math.sin(e.t / 40 + e.ph) * 12;
      if (e.y >= PA_SUELO) { e.y = PA_SUELO; e.fase = 'aviso'; e.cuenta = ideaSeg(c.pa_aviso); e.intocable = true; }
    } else if (e.fase === 'aviso') {
      if (--e.cuenta <= 0) { e.fase = 'onda'; e.r = 0; e.spr = null; snd(90, .5, 'sawtooth', .05, -40); }
    } else if ((e.r += c.pa_vonda) >= c.pa_onda) e.dead = e.fuera = true;
  },
  choca(G, e) { return e.fase === 'onda' && Math.abs(G.P.x - e.x) < e.r + 8; },
  dibujar(x, e, fl, G, c) {
    if (e.fase === 'cae') {   // paracaídas: cúpula y cuerdas
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(e.x, e.y - 22, 14, Math.PI, 0); x.fill();
      x.fillStyle = '#ff5a4e'; x.fillRect(e.x - 1, e.y - 36, 2, 14);
      x.strokeStyle = '#ffffff99'; x.beginPath(); x.moveTo(e.x - 14, e.y - 22); x.lineTo(e.x - 6, e.y - 9); x.moveTo(e.x + 14, e.y - 22); x.lineTo(e.x + 6, e.y - 9); x.stroke();
      ideaPintar(x, e);
    } else if (e.fase === 'aviso') { if ((fl >> 2) % 2) ideaPintar(x, e); x.strokeStyle = '#ff5a4e66'; x.strokeRect(e.x - c.pa_onda, e.y - 4, c.pa_onda * 2, 12); }
    else {
      x.globalAlpha = 1 - e.r / c.pa_onda * .6;
      x.fillStyle = fl % 4 < 2 ? '#ff9a3c' : '#ffd23f'; x.beginPath(); x.ellipse(e.x, H - 8, e.r, 12, 0, Math.PI, 0); x.fill();
      x.globalAlpha = 1;
    }
  }
};
