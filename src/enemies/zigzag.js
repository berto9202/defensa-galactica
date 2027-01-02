// ENEMIGO: Zigzagueantes (notas/tasks/enemigo-zigzag.md). Una fila entra por arriba, rebota en la pared,
// cruza por donde está la nave, rodea la pantalla por fuera, vuelve a entrar por el lateral y cruza por otro punto.
// Ronda de eliminación: repiten el recorrido hasta que caen todos. Oleada 1: grupo de la izquierda · 2: el de la
// derecha · 3: los dos. Variantes: 1 lenta, con el centro libre · 2 cada grupo por su camino, la oleada 3 deja libre
// lo que dejan las dos primeras · 3 la más rápida, con una tercera pasada: el pico que asoma por abajo
// (en el juego) o el embudo, que entra por el lateral y cae por el centro (en pruebas en el laboratorio).
// Regla: siempre se puede esquivar sin eliminar a nadie, salvo quizá en la oleada 3 de la variante 3 (la mide probar.mjs).
import { W, PY } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { bomb, shotCounts } from '../core/enemyShots.js';
import { spriteHitsShip } from '../core/collision.js';
import { snd } from '../core/audio.js';
import { BAT_DEFAULTS } from './murcielago.js';

// zz1_, zz2_ y zz3_: valores de cada variante. a y b: x por donde cruzan la altura de la nave en la 1.ª y la 2.ª pasada.
// En las variantes 1 y 3 el grupo de la derecha es el espejo; en la 2 lleva sus propios valores (…d).
export const ZZ_DEFAULTS = {
  zz_prob: .002,    // probabilidad máxima de bomba por fotograma, justo encima del jugador (la de los murciélagos ÷ 8)
  zz_linea: 387,    // por debajo de esta altura no disparan
  zz1_n: 12, zz1_v: 3.8, zz1_sep: 65, zz1_y: 354, zz1_reb: 1, zz1_a: 70, zz1_b: 410,
  zz2_n: 12, zz2_v: 5.3, zz2_sep: 95, zz2_y: 354, zz2_reb: 2, zz2_a: 62, zz2_b: 330, zz2_rebd: 1, zz2_ad: 418, zz2_bd: 160,
  zz3_n: 12, zz3_v: 6.3, zz3_sep: 115, zz3_y: 354, zz3_reb: 1, zz3_a: 170, zz3_b: 405,
  zz3_pico: 1, zz3_picox: 275, zz3_picoy: 12, zz3_picot: 1, zz3_picod: 1,
  // tercera pasada (pico): 0 ninguna, 1 pico, 2 embudo · picox, picoy: por dónde asoma el pico y cuánto sube por encima del
  // centro de la nave · picot, picod: segundos de espera antes y después
  zz3_embx: 255, zz3_emby: 390   // embudo: por dónde cae y a qué altura entra por el lateral
};
// Lo que el laboratorio prueba y el juego aún no tiene. Al aprobarlo, pasa a ZZ_DEFAULTS y esto se vacía.
const ZZ_EN_PRUEBAS = { zz3_pico: 2 };
const ZZ_FILAS = ["..c...c..", "..cc.cc..", "...cbc...", "..bbwbb..", ".bb.w.bb.", "b...w...b", "....c...."];
const ZZ_SPR = [['c', 'b'], ['o', 'y'], ['m', 'p']].map(([c, b]) => spr(ZZ_FILAS.map(l => l.replace(/[cb]/g, k => k === 'c' ? c : b))));
const ZZ_COLOR = ['#36d6ff', '#ff9a3c', '#ff4fd8'];                       // sus explosiones, una por variante
export const ZZ_CAJA = { hitW: 12, hitH: 10 };                          // donde le dan tus balas (distancia al centro)
const ZZ_X0 = 65, ZZ_PARED = 20, ZZ_FONDO = PY + 74;   // entrada por arriba, distancia de la pared al rebotar y altura a la que ya no se ven
const ZZ_CURVA = 60;                                    // radio del giro del embudo
const ZZ_FUERA = 220;                                   // recorrido escondido entre una pasada y la siguiente

// Recorrido del grupo de la izquierda: una lista de pasadas, cada una con sus puntos [x, y]
function zzRuta(reb, a, b, y2, tercera) {
  const xs = [ZZ_X0]; let dir = 1, ancho = 0;
  for (let i = 0; i < reb; i++) { const p = dir > 0 ? W - ZZ_PARED : ZZ_PARED; ancho += Math.abs(p - xs[i]); xs.push(p); dir = -dir; }
  ancho += Math.abs(a - xs[reb]);
  const k = ancho / (PY + 20), una = [[ZZ_X0, -20]];    // k: cuánto van de lado por cada píxel que bajan
  for (let i = 1; i <= reb; i++) una.push([xs[i], una[i - 1][1] + Math.abs(xs[i] - xs[i - 1]) / k]);
  una.push([a + Math.sign(a - xs[reb]) * (ZZ_FONDO - PY) * k, ZZ_FONDO]);
  const lado = dir < 0 ? -15 : W + 15;                  // vuelven a entrar por el lado hacia el que se iban
  const r = [una, [[lado, y2], [b + (b - lado) / (PY - y2) * (ZZ_FONDO - PY), ZZ_FONDO]]];
  if (tercera) r.push(tercera);
  return r;
}
// Terceras pasadas. Pico: asoma por abajo y se esconde. Embudo: cruza desde el lateral, gira y cae recto.
const zzPico = (x, alto) => [[x - 45, ZZ_FONDO], [x, PY - alto], [x + 45, ZZ_FONDO]];
function zzEmbudo(x, y) {
  const r = [[-15, y]];
  for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 * i / 12; r.push([x - ZZ_CURVA + ZZ_CURVA * Math.sin(a), y + ZZ_CURVA - ZZ_CURVA * Math.cos(a)]); }
  r.push([x, ZZ_FONDO]); return r;
}
const zzLargo = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };

// Recorrido del grupo g (0 izquierda, 1 derecha) de la variante v
function zzRutaDe(c, v, g) {
  const k = n => c[`zz${v}_${n}`], t = v === 3 ? k('pico') : 0;
  const tercera = t === 1 ? zzPico(k('picox'), k('picoy')) : t === 2 ? zzEmbudo(k('embx'), k('emby')) : null;
  const r = g && v === 2 ? zzRuta(k('rebd'), W - k('ad'), W - k('bd'), k('y'), null) : zzRuta(k('reb'), k('a'), k('b'), k('y'), tercera);
  const pasadas = g ? r.map(p => p.map(([x, y]) => [W - x, y])) : r;
  // tramo escondido después de cada pasada; antes y después de la tercera, más largo: da tiempo a cambiar de sitio
  const px = n => !tercera ? 0 : k(n) * 60 * k('v'), fuera = [ZZ_FUERA, ZZ_FUERA + px('picot'), ZZ_FUERA + px('picod')];
  return { pasadas, fuera, largo: pasadas.reduce((l, p, i) => l + zzLargo(p) + fuera[i], 0) };
}
// Punto a s píxeles del principio del recorrido, o null si va por fuera de la pantalla
function zzPunto(ruta, s) {
  for (const [n, p] of ruta.pasadas.entries()) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = Math.hypot(x1 - x0, y1 - y0);
      if (s < l) return [x0 + (x1 - x0) * s / l, y0 + (y1 - y0) * s / l];
      s -= l;
    }
    if ((s -= ruta.fuera[n]) < 0) return null;
  }
  return null;
}
const zzGrupos = w => w === 3 ? [0, 1] : [w - 1];

// Zonas fijas donde la nave nunca choca con ellos: tramos [desde, hasta] del centro de la nave
export function zzHuecos(c, v, w) {
  const libre = new Uint8Array(W).fill(1), P = { x: 0 }, s0 = ZZ_SPR[v - 1];
  for (const g of zzGrupos(w)) {
    const ruta = zzRutaDe(c, v, g);
    for (let s = 0; s < ruta.largo; s++) {
      const q = zzPunto(ruta, s); if (!q || Math.abs(q[1] - PY) > 40) continue;
      for (let x = Math.max(18, Math.floor(q[0]) - 40); x <= Math.min(W - 18, q[0] + 40); x++) if (libre[x]) { P.x = x; if (spriteHitsShip(P, s0, q[0], q[1])) libre[x] = 0; }
    }
  }
  const zonas = [];
  for (let x = 18; x <= W - 18; x++) if (libre[x]) { if (x > 18 && libre[x - 1]) zonas[zonas.length - 1][1] = x; else zonas.push([x, x]); }
  return zonas;
}

const zzBarras = (v, sim) => [
  [`zz${v}_n`, 'Naves por grupo', 3, 16, 1], [`zz${v}_v`, 'Velocidad', 1, 8, .1, 'Los murciélagos van a 3,5'],
  [`zz${v}_sep`, 'Separación entre naves', 25, 160, 5],
  [`zz${v}_reb`, sim ? 'Rebotes de la 1.ª pasada' : 'Grupo de la izquierda: rebotes de la 1.ª pasada', 1, 3, 1],
  [`zz${v}_a`, sim ? '1.ª pasada: por dónde cruza' : 'Grupo de la izquierda: 1.ª pasada, por dónde cruza', 20, 460, 1, 'A la altura de la nave: 0 es el borde izquierdo y 480 el derecho' + (sim ? '. El otro grupo va en espejo' : '')],
  [`zz${v}_b`, sim ? '2.ª pasada: por dónde cruza' : 'Grupo de la izquierda: 2.ª pasada, por dónde cruza', 20, 460, 1],
  ...(sim ? [] : [[`zz${v}_rebd`, 'Grupo de la derecha: rebotes de la 1.ª pasada', 1, 3, 1],
    [`zz${v}_ad`, 'Grupo de la derecha: 1.ª pasada, por dónde cruza', 20, 460, 1], [`zz${v}_bd`, 'Grupo de la derecha: 2.ª pasada, por dónde cruza', 20, 460, 1]]),
  [`zz${v}_y`, '2.ª pasada: altura a la que entran por el lateral', 100, 480, 1]
].map(b => [...b.slice(0, 5), b[5], v]);

// Una nave del grupo g; ventaja: píxeles de recorrido que ya lleva hechos (negativa: aún no ha salido)
const zzNave = (v, g, ventaja) => ({ k: 'zz', g, s: ventaja, x: W / 2, y: -30, vx: 0, vy: 0, hp: 1, t: 0, fl: 0, cdb: 0, oculto: true, spr: ZZ_SPR[v - 1], color: ZZ_COLOR[v - 1], caja: ZZ_CAJA });
function zzOleada(G, w, c, v, retraso) {
  for (const g of zzGrupos(w)) for (let i = 0; i < c[`zz${v}_n`]; i++) G.en.push(zzNave(v, g, -i * c[`zz${v}_sep`] - retraso));
}
// Mueve una nave por la ruta de su grupo y decide si suelta una bomba. Escondida, espera por encima de la pantalla.
function zzMover(G, e, c, v, ruta) {
  e.s += c[`zz${v}_v`];
  // la vuelta nunca es más corta que la fila: así la cabeza no se mete entre los últimos
  const vuelta = Math.max(ruta.largo, c[`zz${v}_n`] * c[`zz${v}_sep`]);
  if (e.s >= vuelta) e.s -= vuelta;
  const q = e.s < 0 ? null : zzPunto(ruta, e.s);
  e.oculto = !q;
  [e.x, e.y] = q || [W / 2, -30];
  // bombas: las mismas que los murciélagos de la variante 1
  const B = BAT_DEFAULTS;
  if (e.cdb > 0) e.cdb--;
  else if (q && e.y > 0 && e.y < c.zz_linea && shotCounts(G).bombs < B.ecap && Math.random() < c.zz_prob * Math.pow(.5, Math.abs(G.P.x - e.x) / B.trng)) { bomb(G, e, B); e.cdb = B.bcd; }
}

// En el juego (src/enemies/index.js). delay retrasa la entrada (en píxeles de recorrido)
export const ZZ_NOMBRES = ['', 'Zigzagueantes', 'Zigzagueantes que se cruzan', 'Zigzagueantes que asoman'];
export function spawnZigzag(G, w, c, delay, o) {
  zzOleada(G, w, c, o.variant, delay);
  G.zzRutas = [0, 1].map(g => zzRutaDe(c, o.variant, g));
  snd(330, .3, 'triangle', .04, -150);
}
export function updateZigzag(G, e, c, o) { zzMover(G, e, c, o.variant, G.zzRutas[e.g]); }

// En su laboratorio y en la lluvia de ideas (cómo es una ficha: src/ideas/comun.js)
export const IDEA_ZIGZAG = {
  id: 'zigzag', n: 'Zigzagueantes', corto: 'rebotan en la pared y cruzan varias veces por tu zona',
  d: 'Bajan en fila, rebotan en la pared y cruzan por tu zona. Rodean la pantalla por fuera, entran por el lateral y vuelven a cruzar por otro punto. No se van hasta que los eliminas: aprende dónde colocarte.',
  oleadas: 3, olas: ['grupo de la izquierda', 'grupo de la derecha', 'los dos a la vez'],
  variantes: ['lenta: el centro queda libre', 'cada oleada enseña un hueco', 'la más rápida: también caen por el centro'],
  D: { ...ZZ_DEFAULTS, ...ZZ_EN_PRUEBAS },
  barras: [
    ...zzBarras(1, true), ...zzBarras(2, false), ...zzBarras(3, true),
    ['zz3_pico', '3.ª pasada: 0 ninguna, 1 pico, 2 embudo', 0, 2, 1, 'Embudo: entran por el lateral y caen por el centro. Pico: el de ahora en el juego', 3],
    ['zz3_emby', 'Embudo: altura a la que entran por el lateral', 100, 500, 1, '320 es media pantalla; cuanto más abajo, menos tiempo para verlos venir', 3],
    ['zz3_embx', 'Embudo: por dónde caen', 100, 380, 1, 'El grupo de la izquierda; el otro va en espejo. 240 es el centro', 3],
    ['zz3_picox', 'Pico: por dónde asoma', 20, 460, 1, undefined, 3], ['zz3_picoy', 'Pico: cuánto sube', -10, 60, 1, 'Píxeles por encima del centro de la nave', 3],
    ['zz3_picot', '3.ª pasada: espera antes', 0, 6, .1, 'Segundos de más entre la 2.ª pasada y la 3.ª, para cambiar de sitio', 3],
    ['zz3_picod', '3.ª pasada: espera después', 0, 6, .1, 'Segundos de más antes de volver a entrar por arriba', 3],
    ['zz_prob', 'Todas las variantes: probabilidad de bomba', 0, .02, .001, 'Justo encima de ti; baja con la distancia. Los murciélagos: 0,016'],
    ['zz_linea', 'Todas las variantes: hasta qué altura disparan', 100, 560, 1]
  ],
  dibujos: ZZ_SPR,
  huecos: zzHuecos,
  crear(G, w, c) { zzOleada(G, w, c, G.ola.v, 0); for (const e of G.en) e.hp0 = e.hp; },
  paso(G, c) { G.ola.rutas = [0, 1].map(g => zzRutaDe(c, G.ola.v, g)); },   // cada paso: las barras cambian la ruta en marcha
  mover(G, e, c) { zzMover(G, e, c, G.ola.v, G.ola.rutas[e.g]); }
};
