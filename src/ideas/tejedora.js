// IDEA: Tejedoras. Arañas que bajan colgadas de un hilo desde arriba, se balancean como un péndulo sobre ti y vuelven
// a subir. Si cortas el hilo con una bala, caen (y te pueden caer encima). Al cuerpo también se le puede dar.
// Oleada 1: de una en una, sobre ti. Oleada 2: más, de dos en dos.
import { W, PY, clamp, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaSeg, ideaPintar } from './comun.js';

export const TE_DEFAULTS = { te_n: 3, te_largo: 560, te_baja: 3, te_vaiven: .5, te_balanceo: 4, te_cada: 2.5, te_vida: 2 };
const TE_SPR = spr(["p..p.p..p", ".p.ppp.p.", "..pkkkp..", "ppkrkrkpp", "..pkkkp..", ".p.ppp.p.", "p.......p"]);
const TE_G = .4;   // gravedad del péndulo

export const IDEA_TEJEDORA = {
  id: 'tejedora', n: 'Tejedoras', corto: 'arañas que se balancean colgadas',
  d: 'Arañas que bajan colgadas de un hilo, se balancean como un péndulo sobre ti y vuelven a subir. Si cortas el hilo con una bala, caen (y te pueden caer encima). Al cuerpo también se le puede dar.',
  oleadas: 2, olas: ['de una en una, sobre ti', 'más, de dos en dos'],
  D: TE_DEFAULTS,
  barras: [
    ['te_n', 'Arañas (oleada 1)', 1, 10, 1, 'En la oleada 2, el doble'], ['te_largo', 'Largo del hilo', 200, 620, 10, 'Píxeles desde arriba. Tu nave está a 596'],
    ['te_baja', 'Velocidad al descolgarse', 1, 8, .25], ['te_vaiven', 'Amplitud del balanceo', .1, 1.2, .05, 'En radianes: 0,5 son unos 30 grados'],
    ['te_balanceo', 'Segundos balanceándose', 1, 10, .5], ['te_cada', 'Segundos entre arañas', .5, 6, .25], ['te_vida', 'Golpes que aguantan', 1, 6, 1]
  ],
  dibujos: [TE_SPR],
  crear(G, w, c) { G.ola.pend = c.te_n * w; G.ola.prox = ideaSeg(.4); },
  paso(G, c) {
    if (G.ola.pend > 0 && --G.ola.prox <= 0) {
      G.ola.prox = ideaSeg(c.te_cada);
      for (let k = 0; k < G.ola.w && G.ola.pend > 0; k++, G.ola.pend--) {
        const ax = clamp(G.P.x + rnd(-120, 120), 40, W - 40);
        ideaNuevo(G, 'te', ax, 0, { ax, L: 0, th: 0, om: 0, fase: 'baja', hp: c.te_vida, spr: TE_SPR, caja: { hitW: 13, hitH: 10 } });
      }
    }
    // tus balas cortan el hilo (no el cuerpo: eso es un golpe normal)
    for (const e of G.en) {
      if (e.fase === 'cae' || e.dead) continue;
      for (const b of G.pb) {
        if (b.dead || b.y > e.y - 14) continue;
        const f = clamp(b.y / Math.max(1, e.y), 0, 1), hx = e.ax + (e.x - e.ax) * f;
        if (Math.abs(b.x - hx) < 3) { b.dead = true; e.fase = 'cae'; e.vx = e.om * e.L * Math.cos(e.th); e.vy = 0; snd(900, .08, 'triangle', .03, -600); break; }
      }
    }
  },
  mover(G, e, c) {
    if (e.fase === 'cae') { e.vy += .25; e.x += e.vx; e.y += e.vy; return; }
    if (e.fase === 'baja') {
      e.L += c.te_baja;
      if (e.L >= c.te_largo) { e.L = c.te_largo; e.fase = 'vaiven'; e.cuenta = ideaSeg(c.te_balanceo); e.th = c.te_vaiven * (G.P.x < e.ax ? 1 : -1); e.om = 0; }
    } else if (e.fase === 'vaiven') { if (--e.cuenta <= 0) e.fase = 'sube'; }
    else { e.L -= c.te_baja * .7; e.om *= .97; e.th *= .97; if (e.L < 5) { e.dead = e.fuera = true; return; } }
    if (e.fase !== 'baja') { e.om += -TE_G / Math.max(30, e.L) * Math.sin(e.th); e.th += e.om; }
    e.x = e.ax + e.L * Math.sin(e.th); e.y = e.L * Math.cos(e.th); e.rot = -e.th;
  },
  dibujar(x, e) {
    if (e.fase !== 'cae') { x.strokeStyle = '#ffffff88'; x.beginPath(); x.moveTo(e.ax, 0); x.lineTo(e.x, e.y - 8); x.stroke(); }
    ideaPintar(x, e);
  }
};
