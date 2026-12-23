// IDEA: Lanzas. Se asoman por arriba y te apuntan con una línea que te sigue; poco antes de salir, la línea se queda
// fija y embisten en línea recta a mucha velocidad, hasta salir de la pantalla. Mientras apuntan se les puede dar.
// Oleada 1: de una en una. Oleada 2: de dos en dos, desde los lados. Oleada 3: tres a la vez.
import { W, H, PY, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaSeg, ideaPintar, ideaHacia } from './comun.js';

export const LA_DEFAULTS = { la_n: 6, la_apunta: 1, la_fija: .25, la_v: 9, la_cada: 1.2 };
const LA_SPR = spr(["..w..", ".wrw.", ".wrw.", "wwrww", ".wrw.", ".wrw.", ".wrw.", "..r..", "..y.."]);

export const IDEA_LANZA = {
  id: 'lanza', n: 'Lanzas', corto: 'te apuntan con una línea y embisten',
  d: 'Se asoman por arriba y te apuntan con una línea que te sigue. Poco antes de salir la línea se queda fija: apártate de ella, porque embisten en línea recta a mucha velocidad. Mientras apuntan se les puede dar.',
  oleadas: 3, olas: ['de una en una', 'de dos en dos, desde los lados', 'tres a la vez'],
  D: LA_DEFAULTS,
  barras: [
    ['la_n', 'Lanzas por oleada', 2, 20, 1], ['la_apunta', 'Segundos apuntando', .3, 3, .1], ['la_fija', 'Segundos con la línea fija antes de salir', 0, 1.5, .05],
    ['la_v', 'Velocidad de la embestida', 3, 18, .5], ['la_cada', 'Segundos entre lanzas', .3, 4, .1]
  ],
  dibujos: [LA_SPR],
  crear(G, w, c) { G.ola.pend = c.la_n; G.ola.prox = ideaSeg(.5); },
  paso(G, c) {
    if (G.ola.pend <= 0 || --G.ola.prox > 0) return;
    const w = G.ola.w, xs = w === 1 ? [rnd(40, W - 40)] : w === 2 ? [rnd(25, 90), rnd(W - 90, W - 25)] : [W * .2, W * .5, W * .8];
    for (const x of xs) if (G.ola.pend-- > 0) ideaNuevo(G, 'la', x, -30, { fase: 'entra', tx: G.P.x, ty: PY, spr: LA_SPR, caja: { hitW: 8, hitH: 13 } });
    G.ola.prox = ideaSeg(c.la_cada * (w === 3 ? 2 : 1));
  },
  mover(G, e, c) {
    if (e.fase === 'entra') { e.y += (45 - e.y) * .12; if (e.t > 20) { e.fase = 'apunta'; e.cuenta = ideaSeg(c.la_apunta); } }
    else if (e.fase === 'apunta') {
      if (e.cuenta > ideaSeg(c.la_fija)) { e.tx = G.P.x; e.ty = PY; }   // al final deja de seguirte
      if (--e.cuenta <= 0) { e.fase = 'sale'; [e.vx, e.vy] = ideaHacia(e.x, e.y, e.tx, e.ty, c.la_v); snd(300, .25, 'sawtooth', .03, 500); }
    } else { e.x += e.vx; e.y += e.vy; if (e.y < -40) e.dead = e.fuera = true; }
    if (e.fase !== 'entra') e.rot = Math.atan2(-(e.tx - e.x), e.ty - e.y);
  },
  dibujar(x, e, fl, G, c) {
    if (e.fase === 'apunta') {
      const fija = e.cuenta <= ideaSeg(c.la_fija), dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy) || 1, L = H * 1.5;
      if (!fija || (fl >> 1) % 2) {
        x.strokeStyle = fija ? '#ff5a4ecc' : '#ff5a4e55'; x.lineWidth = fija ? 2 : 1; x.setLineDash(fija ? [] : [4, 6]);
        x.beginPath(); x.moveTo(e.x, e.y); x.lineTo(e.x + dx / d * L, e.y + dy / d * L); x.stroke(); x.setLineDash([]); x.lineWidth = 1;
      }
    }
    ideaPintar(x, e);
  }
};
