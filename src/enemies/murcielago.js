// ENEMIGO: murciélagos verdes (niveles 1, 2 y 3 del juego).
// Recorrido: cruzan rápido por arriba, desaparecen y salen desde abajo bajo el vértice de una Λ
// pegada al borde; la Λ se va abriendo hasta su medida. Oleada 1 desde la derecha, 2 en espejo, 3 las dos.
// Variantes: 1 solo bombas · 2 bombas + balas dirigidas · 3 como la 2 y además la Λ se desplaza en ola.
import { W, H, PY, TAU } from '../core/base.js';
import { spr } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { bomb, aimShot, shotCounts } from '../core/enemyShots.js';

// Valores cerrados en el laboratorio (las claves coinciden con los ids de sus barras)
export const BAT_DEFAULTS = {
  // hilera y recorrido
  bn: 12,      // murciélagos en la hilera
  bsp: 70,     // separación entre ellos (píxeles de recorrido)
  bv: 3.5,     // velocidad
  bxs: 2.25,   // multiplicador de velocidad en la travesía de arriba
  by: 30,      // altura de la travesía y del vértice
  bd: .95,     // profundidad de la Λ (fracción de la pantalla)
  bo: 110,     // apertura de la pata de fuera
  ba: 110,     // apertura de la pata de dentro
  bk: 0,       // vueltas antes de irse (0 = no se van)
  bopn: 3,     // vueltas hasta que la Λ se abre del todo
  // bombas (todas las variantes)
  tfm: .016,   // probabilidad máxima por fotograma, justo encima del jugador
  trng: 120,   // distancia horizontal D: a D la probabilidad es la mitad, a 2D un cuarto…
  treach: 80,  // alcance lateral de la bomba
  tdrag: .94,  // frenado lateral
  bcd: 40,     // pausa mínima entre bombas de cada murciélago
  ecap: 12,    // máximo de bombas en pantalla
  // balas dirigidas (variantes 2 y 3)
  bline: 300,  // por debajo de esta altura no apuntan
  brng: 200, bfar: .1,          // más probables cuanto más cerca en horizontal
  acap: 5, acd: 90,             // máximo en pantalla y pausa por murciélago
  bas: 3, bacc: .85,            // velocidad media y puntería
  bf0: 0, bf1: .004, bf2: .02,  // frecuencia cruzando, bajando y subiendo
  // ola (variante 3)
  bwa: 320, bwp: 3              // desplazamiento de la Λ y duración en vueltas
};

// Opciones de comportamiento (el laboratorio las cambia; el juego usa estas)
export const BAT_OPTIONS = { variant: 1, mode: 'abajo', exit: 'abajo', open: true, eyes: true };
export const BAT_VARIANT_NAMES = ['', 'Murciélagos', 'Murciélagos que apuntan', 'Murciélagos que apuntan y se desplazan'];

// Dos fotogramas de aleteo; los ojos cambian de color según la variante (rojo, azul, rosa)
const BAT_ROWS = [
  ["d...........d", "gd.........dg", ".ggg.g.g.ggg.", "..ggggggggg..", "...grgggrg...", "....ggggg....", ".....g.g....."],
  ["....g...g....", "...ggggggg...", ".gggrgggrggg.", "dgggggggggggd", "dg..ggggg..gd", "d....ggg....d", "......g......"]
];
const BAT_EYES = ['r', 'r', 'B', 'm'];
const BAT_SPRITES = {};
for (const c of ['r', 'B', 'm']) BAT_SPRITES[c] = BAT_ROWS.map(rows => spr(rows.map(l => l.replace(/r/g, c))));

// Posición en el recorrido de la oleada que entra por la derecha (la de la izquierda es su espejo).
// Tramos de la Λ: 0 baja fuera, 1 sube fuera, 2 baja dentro, 3 sube dentro.
// Devuelve [x, y, fase (0 cruzando, 1 bajando, 2 subiendo), se ha ido]
export function batPos(s, cfg, o) {
  const y0 = cfg.by, pk = 40, dy = cfg.bd * H, lo = Math.hypot(cfg.bo, dy), li = Math.hypot(cfg.ba, dy), cyc = 2 * lo + 2 * li, B = o.mode === 'abajo';
  const L0 = (B ? W + 80 : W + 40 - pk) / cfg.bxs;
  if (s < L0) return [W + 40 - s * cfg.bxs, y0, 0, 0];
  const off = B ? 2 * lo + li : 0, u = off + s - L0, E = o.exit === 'fuera' ? 0 : 2 * lo, X = E + cyc * (cfg.bk - (E > off ? 1 : 0));
  const pw = o.variant === 3 ? pk + cfg.bwa * (.5 - .5 * Math.cos(TAU * (s - L0) / (cfg.bwp * cyc))) : pk;
  const k = o.open ? Math.min(1, Math.max(0, s - L0) / (cfg.bopn * cyc)) : 1;
  if (cfg.bk > 0 && u >= X) {
    const d = u - X, ox = (E ? cfg.ba / li : -cfg.bo / lo) * k, x0 = pw + ox * d, y = y0 + dy / (E ? li : lo) * d;
    return [x0, y, 1, (y > H + 40 || x0 < -40) ? 1 : 0];
  }
  const c = u % cyc; let t, side, ph;
  if (c < lo) { t = c / lo; side = -1; ph = 1; }
  else if (c < 2 * lo) { t = 1 - (c - lo) / lo; side = -1; ph = 2; }
  else if (c < 2 * lo + li) { t = (c - 2 * lo) / li; side = 1; ph = 1; }
  else { t = 1 - (c - 2 * lo - li) / li; side = 1; ph = 2; }
  return [pw + side * (side < 0 ? cfg.bo : cfg.ba) * k * t, y0 + dy * t, ph, 0];
}

// Oleada 1: desde la derecha · 2: en espejo · 3: las dos. delay retrasa la entrada (en píxeles de recorrido)
export function spawnBatWave(G, wave, cfg, delay = 0) {
  for (const m of wave === 3 ? [0, 1] : [wave === 2 ? 1 : 0])
    for (let i = 0; i < cfg.bn; i++)
      G.en.push({ k: 'bat', m, i, s: -i * cfg.bsp - delay, x: -99, y: -99, vx: 0, vy: 0, hp: 1, ph: 0, cd: 0, cdb: 0 });
  snd(220, .3, 'triangle', .04, 200);
}

// Mueve un murciélago y decide si dispara
export function updateBat(G, e, cfg, o) {
  const P = G.P, px0 = e.x, py0 = e.y;
  e.s += cfg.bv;
  const r = batPos(e.s, cfg, o);
  e.x = e.m ? W - r[0] : r[0]; e.y = r[1]; e.ph = r[2];
  if (r[3]) e.dead = true;
  e.vx = e.x - px0; e.vy = e.y - py0;
  e.spr = BAT_SPRITES[o.eyes ? BAT_EYES[o.variant] : 'r'][((G.fl >> 3) + e.i) % 2];

  const vis = e.x > 10 && e.x < W - 10 && e.y > 0, n = shotCounts(G);
  // bombas: probabilidad = máxima × 0,5^(distancia horizontal ÷ D)
  if (e.cdb > 0) e.cdb--;
  else if (vis && e.y < PY - 30 && n.bombs < cfg.ecap && Math.random() < cfg.tfm * Math.pow(.5, Math.abs(P.x - e.x) / cfg.trng)) { bomb(G, e, cfg); e.cdb = cfg.bcd; }
  // balas dirigidas: solo por encima de la línea de puntería
  if (o.variant > 1) {
    if (e.cd > 0) e.cd--;
    else if (vis && e.y <= cfg.bline && n.other < cfg.acap && Math.random() < [cfg.bf0, cfg.bf1, cfg.bf2][e.ph] * Math.max(cfg.bfar, 1 - Math.abs(P.x - e.x) / cfg.brng)) { aimShot(G, e, cfg); e.cd = cfg.acd; }
  }
}
