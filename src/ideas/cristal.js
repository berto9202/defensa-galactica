// IDEA: Cristales espejo. Rocas de cristal que bajan despacio. Tus balas les hacen daño pero rebotan hacia abajo,
// hacia ti (cuidado al dispararles de cerca). Llevan encima un contador con los golpes que les quedan.
import { W, FONT, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { ideaNuevo, ideaBala, ideaMuere, ideaPintar } from './comun.js';

export const CR_DEFAULTS = { cr_vida: 12, cr_vy: .35, cr_vb: 4, cr_abre: 25, cr_n2: 3 };
const CR_FILAS = ["....wcc....", "...wcccc...", "..wccbccc..", ".wccbbbccc.", "wccbbwbbccc", "cccbwwwbccc", "ccbbbwbbbcc", ".ccbbbbbcc.", "..cccbccc..", "...ccccc...", "....ccc...."];
const CR_SPR = spr(CR_FILAS);
const CR_ROTO = spr(CR_FILAS.map((f, j) => j % 3 === 1 ? f.replace(/b/g, 'k') : f));   // con grietas: le queda menos de la mitad

export const IDEA_CRISTAL = {
  id: 'cristal', n: 'Cristales espejo', corto: 'les dañas, pero tu bala rebota',
  d: 'Rocas de cristal que bajan despacio con un contador de golpes. Cada bala les quita uno, pero rebota hacia abajo, hacia ti: cuanto más cerca disparas, menos tiempo tienes para esquivarla.',
  oleadas: 2, olas: ['un cristal grande', 'varios a distintas alturas'],
  D: CR_DEFAULTS,
  barras: [
    ['cr_vida', 'Golpes que aguanta', 2, 40, 1, 'En la oleada 2, la mitad cada uno'], ['cr_vy', 'Velocidad de bajada', .1, 1.5, .05],
    ['cr_vb', 'Velocidad de la bala rebotada', 1, 8, .25], ['cr_abre', 'Dispersión del rebote', 0, 60, 5, 'Grados a cada lado de la vertical'],
    ['cr_n2', 'Oleada 2: cristales', 2, 6, 1]
  ],
  dibujos: [CR_SPR, CR_ROTO],
  crear(G, w, c) {
    const n = w === 1 ? 1 : c.cr_n2, vida = w === 1 ? c.cr_vida : Math.ceil(c.cr_vida / 2);
    for (let i = 0; i < n; i++) {
      const x0 = n === 1 ? W / 2 : 60 + (W - 120) * i / (n - 1);
      ideaNuevo(G, 'cr', x0, -30 - (i % 2) * 120, { x0, hp: vida, fase: rnd(0, 6), spr: CR_SPR, caja: { hitW: 16, hitH: 16 }, sinBarra: true });
    }
  },
  mover(G, e, c) {
    e.y += c.cr_vy; e.x = e.x0 + Math.sin(e.t / 70 + e.fase) * 20;
    e.spr = e.hp * 2 <= e.hp0 ? CR_ROTO : CR_SPR;
  },
  golpe(G, e, b, c) {
    b.dead = true; e.fl = 6;
    const a = (Math.random() * 2 - 1) * c.cr_abre * Math.PI / 180;
    ideaBala(G, b.x, e.y + 18, Math.sin(a) * c.cr_vb, Math.cos(a) * c.cr_vb, { c: '#ffd23f', rebote: true });   // tu bala vuelve
    snd(1400, .05, 'triangle', .03);
    if (--e.hp <= 0) ideaMuere(G, e, '#36d6ff', 30);
  },
  dibujar(x, e) {
    ideaPintar(x, e);
    x.font = '9px ' + FONT; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(String(e.hp), e.x, e.y - 22); x.textAlign = 'left';
  }
};
