// IDEA: Nodriza. Una nave grande patrulla arriba y suelta drones por la panza. Cada dron vuela a velocidad fija y
// gira poco a poco hacia ti; si no lo derribas, se apaga al cabo de unos segundos. Si destruyes la nodriza, caen
// todos sus drones. Se va al cabo de un rato.
import { W, PY, clamp } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { explode } from '../core/world.js';
import { ideaNuevo, ideaDanar, ideaMuere, ideaSeg, ideaAng, ideaPintar } from './comun.js';

export const NO_DEFAULTS = { no_vida: 25, no_cada: 1.5, no_max: 6, no_v: 2.2, no_giro: .05, no_dron: 6, no_tiempo: 40 };
const NO_SPR = spr(["......BBBBBBB......", "...BBBbbbbbbbBBB...", ".BBbbcbbbbbbbcbbBB.", "BbbbbbbwwwwwbbbbbbB", "BbbbbbbbbbbbbbbbbbB", ".BBBBkkkkkkkkkBBBB.", "....kk.kkkkk.kk...."]);
const NO_DRON = spr(["o...o", "ooyoo", ".oyo.", "..o.."]);

export const IDEA_NODRIZA = {
  id: 'nodriza', n: 'Nodriza', corto: 'suelta drones que te persiguen',
  d: 'Una nave grande patrulla arriba y suelta drones. Cada dron gira poco a poco hacia ti a velocidad fija y se apaga al cabo de unos segundos. Si destruyes la nodriza, caen todos sus drones.',
  oleadas: 1, olas: ['una nodriza'],
  D: NO_DEFAULTS,
  barras: [
    ['no_vida', 'Golpes que aguanta la nodriza', 5, 80, 1], ['no_cada', 'Segundos entre drones', .3, 5, .1], ['no_max', 'Drones a la vez como mucho', 1, 15, 1],
    ['no_v', 'Velocidad de los drones', .5, 6, .1], ['no_giro', 'Cuánto giran los drones hacia ti', .005, .2, .005, 'Poco: describen curvas amplias y se pueden esquivar'],
    ['no_dron', 'Segundos que vive un dron', 1, 15, .5], ['no_tiempo', 'Segundos hasta que se va la nodriza', 10, 90, 5]
  ],
  dibujos: [NO_SPR, NO_DRON],
  crear(G, w, c) { ideaNuevo(G, 'no', W / 2, -40, { hp: c.no_vida, prox: ideaSeg(1.5), spr: NO_SPR, caja: { hitW: 27, hitH: 10 } }); },
  mover(G, e, c) {
    if (e.k === 'dron') {
      e.ang += clamp(ideaAng(Math.atan2(PY - e.y, G.P.x - e.x), e.ang), -c.no_giro, c.no_giro);
      e.x += Math.cos(e.ang) * c.no_v; e.y += Math.sin(e.ang) * c.no_v; e.rot = e.ang - Math.PI / 2;
      if (e.t > ideaSeg(c.no_dron)) { explode(G, e.x, e.y, '#a39d8f', 5); e.dead = true; }
      return;
    }
    if (e.t > ideaSeg(c.no_tiempo)) { e.vy -= .04; e.y += e.vy; if (e.y < -50) e.dead = e.fuera = true; return; }
    e.y += (70 - e.y) * .03; e.x = W / 2 + Math.sin(e.t / 200) * 150;
    if (--e.prox <= 0 && G.en.filter(d => d.k === 'dron').length < c.no_max) {
      e.prox = ideaSeg(c.no_cada);
      ideaNuevo(G, 'dron', e.x, e.y + 16, { ang: Math.PI / 2, madre: e, spr: NO_DRON, caja: { hitW: 8, hitH: 7 } });
    }
  },
  golpe(G, e, b) {
    b.dead = true; ideaDanar(G, e, e.k === 'no' ? '#7fb2ff' : '#ff9a3c');
    if (e.k === 'no' && e.dead) for (const d of G.en) if (d.madre === e) ideaMuere(G, d, '#ff9a3c', 8);   // caen sus drones
  },
  dibujar(x, e) { ideaPintar(x, e); }
};
