// IDEA: Ballena. Un bombardero enorme y lento con mucha vida cruza la pantalla de lado a lado varias veces, bajando
// un poco en cada pasada, y suelta alfombras de bombas (una fila de bombas seguidas que caen con gravedad).
import { W } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { ideaNuevo, ideaBala, ideaSeg } from './comun.js';

export const BA_DEFAULTS = { ba_vida: 40, ba_v: .5, ba_pasadas: 3, ba_alfombra: 6, ba_cada: 2.5, ba_caida: .05 };
const BA_SPR = spr([
  ".......BBBBBBBBB.......", "....BBBbbbbbbbbbBBB....", "..BBbbbbwbbbwbbbbbbBB..", ".BbbbbbbbbbbbbbbbbbbbB.", "BbbcbbcbbcbbcbbcbbcbbbB",
  "BbbbbbbbbbbbbbbbbbbbbbB", ".BBBkkkkkkkkkkkkkkkBBB.", "....kAk..kAk..kAk......", "....kAk..kAk..kAk......"
]);

export const IDEA_BALLENA = {
  id: 'ballena', n: 'Ballena', corto: 'bombardero enorme con mucha vida',
  d: 'Un bombardero enorme y lento cruza de lado a lado varias veces, bajando un poco en cada pasada, y suelta alfombras de bombas que caen con gravedad. Tiene mucha vida: la barra de encima te dice cuánta le queda.',
  oleadas: 1, olas: ['una ballena'],
  D: BA_DEFAULTS,
  barras: [
    ['ba_vida', 'Golpes que aguanta', 5, 150, 5], ['ba_v', 'Velocidad', .2, 2, .05], ['ba_pasadas', 'Pasadas antes de irse', 1, 6, 1],
    ['ba_alfombra', 'Bombas por alfombra', 1, 14, 1], ['ba_cada', 'Segundos entre alfombras', .5, 6, .25], ['ba_caida', 'Gravedad de las bombas', .01, .2, .005]
  ],
  dibujos: [BA_SPR],
  crear(G, w, c) { ideaNuevo(G, 'ba', -40, 80, { dir: 1, pasada: 1, hp: c.ba_vida, bombas: 0, prox: ideaSeg(1), spr: BA_SPR, caja: { hitW: 32, hitH: 13 }, margen: 90 }); },
  mover(G, e, c) {
    e.x += e.dir * c.ba_v;
    if ((e.dir > 0 && e.x > W + 40) || (e.dir < 0 && e.x < -40)) {
      if (e.pasada >= c.ba_pasadas) { e.dead = e.fuera = true; return; }
      e.pasada++; e.dir *= -1; e.y += 40;
    }
    if (--e.prox <= 0 && e.x > 0 && e.x < W) { e.prox = ideaSeg(c.ba_cada); e.bombas = c.ba_alfombra; }
    if (e.bombas > 0 && e.t % 9 === 0) { e.bombas--; ideaBala(G, e.x, e.y + 16, e.dir * c.ba_v * .5, .4, { ay: c.ba_caida, c: '#c9b7ff', r: 4 }); }
  }
};
