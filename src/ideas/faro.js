// IDEA: Faros. Torres que bajan hasta arriba de la pantalla, se colocan sobre ti, cargan (una línea fina de aviso
// que ya no se mueve) y lanzan un rayo vertical hasta el suelo. Tras varios rayos se van.
// Oleada 2: varias torres con los rayos escalonados.
import { W, H, clamp } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaSeg, ideaPintar } from './comun.js';

export const FA_DEFAULTS = { fa_n: 3, fa_sigue: 1.5, fa_carga: 1.2, fa_rayo: .8, fa_pausa: 1.5, fa_ancho: 14, fa_veces: 4, fa_vida: 5 };
const FA_SPR = spr(["..AAAAA..", ".AaaaaaA.", "AaawwwaaA", "AawyyywaA", "AaawwwaaA", ".AaaaaaA.", "..AaaaA..", "..AayaA..", "...AyA...", "....y...."]);

export const IDEA_FARO = {
  id: 'faro', n: 'Faros', corto: 'cargan y lanzan un rayo vertical',
  d: 'Torres que se colocan sobre ti, cargan (una línea fina de aviso que ya no se mueve) y lanzan un rayo vertical hasta el suelo. Apártate de la línea. Tras varios rayos se van.',
  oleadas: 2, olas: ['una torre', 'varias, escalonadas'],
  D: FA_DEFAULTS,
  barras: [
    ['fa_n', 'Oleada 2: torres', 2, 5, 1], ['fa_sigue', 'Velocidad al colocarse sobre ti', 0, 5, .1, '0 = no se mueven'],
    ['fa_carga', 'Segundos de aviso', .2, 3, .1], ['fa_rayo', 'Segundos de rayo', .2, 3, .1], ['fa_pausa', 'Segundos entre rayos', .2, 5, .1],
    ['fa_ancho', 'Ancho del rayo', 4, 60, 2], ['fa_veces', 'Rayos antes de irse', 1, 10, 1], ['fa_vida', 'Golpes que aguantan', 1, 15, 1]
  ],
  dibujos: [FA_SPR],
  crear(G, w, c) {
    const n = w === 1 ? 1 : c.fa_n;
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? W / 2 : 60 + (W - 120) * i / (n - 1);
      ideaNuevo(G, 'fa', x, -30, { fase: 'pausa', cuenta: ideaSeg(1 + i * (c.fa_carga + c.fa_rayo) * .7), veces: c.fa_veces, hp: c.fa_vida, spr: FA_SPR, caja: { hitW: 13, hitH: 15 } });
    }
  },
  mover(G, e, c) {
    if (e.fase === 'vete') { e.vy -= .05; e.y += e.vy; if (e.y < -40) e.dead = e.fuera = true; return; }
    e.y += (50 - e.y) * .06;
    if (e.fase === 'pausa') e.x = clamp(e.x + clamp(G.P.x - e.x, -c.fa_sigue, c.fa_sigue), 15, W - 15);
    if (--e.cuenta > 0) return;
    if (e.fase === 'pausa') { e.fase = 'carga'; e.cuenta = ideaSeg(c.fa_carga); }
    else if (e.fase === 'carga') { e.fase = 'rayo'; e.cuenta = ideaSeg(c.fa_rayo); snd(70, c.fa_rayo, 'sawtooth', .05); }
    else { e.fase = --e.veces > 0 ? 'pausa' : 'vete'; e.cuenta = ideaSeg(c.fa_pausa); }
  },
  choca(G, e, c) { return e.fase === 'rayo' && Math.abs(G.P.x - e.x) < c.fa_ancho / 2 + 12; },
  dibujar(x, e, fl, G, c) {
    if (e.fase === 'carga') { x.fillStyle = (fl >> 1) % 2 ? '#ff5a4e99' : '#ffd23f66'; x.fillRect(e.x - 1, e.y + 15, 2, H); }
    if (e.fase === 'rayo') {
      const a = c.fa_ancho;
      x.fillStyle = '#ffd23f88'; x.fillRect(e.x - a / 2 - 3, e.y + 12, a + 6, H);
      x.fillStyle = fl % 4 < 2 ? '#ffffff' : '#fff6a8'; x.fillRect(e.x - a / 2, e.y + 12, a, H);
    }
    ideaPintar(x, e);
  }
};
