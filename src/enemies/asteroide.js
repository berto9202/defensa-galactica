// ELEMENTO: asteroides. No es una fase: cruzan la pantalla en cualquier nivel, mezclados con la oleada,
// y no hace falta romperlos para acabarla (van en G.ast, aparte de G.en). Ficha: notas/tasks/enemigo-asteroides.md
//  · Tres tamaños (0 grande, 1 mediano, 2 pequeño). Un golpe: el grande se parte en 2 medianos, el mediano
//    en 2 pequeños y el pequeño desaparece. Al partirse o desaparecer, a veces sueltan una ficha.
//  · Entran por la mitad superior (borde de arriba o laterales) y siempre bajan: su dirección forma al menos
//    el ángulo mínimo con la horizontal. Al salir de la pantalla se borran, sin soltar nada.
//  · Giran sobre sí mismos: se gira la rejilla de letras del dibujo (AST_PASOS posiciones por vuelta),
//    así los píxeles siguen cuadrados y la colisión sigue la forma de cada posición.
//  · Matan si tocan la nave. Paran las balas del jugador; las balas enemigas y los enemigos las atraviesan.
import { W, H, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';

// Valores cerrados en el laboratorio (las claves coinciden con los ids de sus barras)
export const AST_DEFAULTS = {
  arate: 6,     // rocas por minuto (de media, al azar). Cada nivel puede cambiarlo con `ast` en src/levels.js
  apg: 3,       // peso del tamaño grande al aparecer
  apm: 4,       // peso del mediano
  app: 3,       // peso del pequeño
  avmin: .8,    // velocidad mínima (píxeles por fotograma)
  avmax: 2,     // velocidad máxima
  aang: 20,     // ángulo mínimo con la horizontal, en grados (90 = solo en vertical)
  agiro: .5,    // giro máximo, en vueltas por segundo (cada roca gira a su velocidad, en un sentido u otro)
  aficha: .05   // probabilidad de soltar una ficha al partirse o desaparecer
};

export const AST_NOMBRES = ['grande', 'mediano', 'pequeño'];
export const AST_PUNTOS = [50, 100, 150];
// Caja de impacto de las balas del jugador por tamaño (distancia al centro), algo menor que el dibujo
export const AST_CAJAS = [{ hitW: 16, hitH: 16 }, { hitW: 10, hitH: 10 }, { hitW: 6, hitH: 6 }];
const AST_PASOS = 16;   // posiciones por vuelta

// Dibujos propios: dos formas por tamaño. a/A/l gris (claro, oscuro, brillo), n/N/q marrón, k cráter.
const AST_FORMAS = [
  [[
    "....aaaaa....",
    "..aalaaaaAa..",
    ".alaaaAAaaaa.",
    ".aaaaAkAaala.",
    "alaaaaAAaaaaa",
    "aaaAaaaaaaAaa",
    "aaAkAaaalaAAa",
    "aaaAaaaaaaaaa",
    "alaaaaaAAaaaa",
    ".aaaaaAkkAaa.",
    ".aAaaaaAAaaA.",
    "..aAaaaaaAA..",
    "....AAAAA...."
  ], [
    ".....nnnn....",
    "...nnqnnnN...",
    "..nqnnnNNnn..",
    ".nnnnnNkNnqn.",
    ".nqnnnnNNnnn.",
    "nnnnnnnnnnNnN",
    "nnNNnnqnnNkNn",
    "nNkNnnnnnnNnn",
    ".nNnnnnnnnnnN",
    ".nnnnqnnNNnn.",
    "..nnnnnNkkNN.",
    "...NnnnnNNN..",
    ".....NNNN...."
  ]],
  [[
    "..aaaa..",
    ".alaaAa.",
    "alaAAaaa",
    "aaAkAala",
    "aaaAAaaa",
    "alaaaaAa",
    ".aAaaaA.",
    "..AAAA.."
  ], [
    "..nnn...",
    ".nqnnNn.",
    "nqnnNNnn",
    "nnnNkNnn",
    "nNnnNnqn",
    "nnqnnnnN",
    ".nnnnNN.",
    "...NNN.."
  ]],
  [[
    ".aaa.",
    "alaAa",
    "aaAka",
    "aaaAa",
    ".AAA."
  ], [
    ".nn..",
    "nqnN.",
    "nnNkn",
    "nnnNn",
    ".NNn."
  ]]
];

// Gira una rejilla de letras el ángulo a (radianes) alrededor de su centro, sin cambiar su tamaño
// (vecino más cercano: los píxeles siguen siendo cuadrados). Las rocas caben en el círculo inscrito.
function astGirarFilas(filas, a) {
  const h = filas.length, w = filas[0].length, cx = (w - 1) / 2, cy = (h - 1) / 2, c = Math.cos(a), s = Math.sin(a);
  return filas.map((_, j) => [...filas[0]].map((_, i) => {
    const dx = i - cx, dy = j - cy, sx = Math.round(c * dx + s * dy + cx), sy = Math.round(-s * dx + c * dy + cy);
    return sx >= 0 && sy >= 0 && sx < w && sy < h ? filas[sy][sx] : '.';
  }).join(''));
}
// AST_SPR[tamaño][forma][posición]: todos los dibujos girados, hechos una vez al cargar
export const AST_SPR = AST_FORMAS.map(formas => formas.map(filas =>
  Array.from({ length: AST_PASOS }, (_, k) => spr(astGirarFilas(filas, k / AST_PASOS * Math.PI * 2)))));

const astRad = t => AST_SPR[t][0][0].width / 2;
const AST_GRADO = Math.PI / 180;

// Dirección (radianes, 0 = derecha, 90° = abajo) metida entre el ángulo mínimo y su simétrico: siempre baja
function astBaja(ang, cfg) {
  const m = cfg.aang * AST_GRADO;
  return Math.min(Math.PI - m, Math.max(m, ang));
}
function astPonVel(a, ang, v) { a.vx = Math.cos(ang) * v; a.vy = Math.sin(ang) * v; }

// Roca nueva de tamaño t en (x, y) con dirección ang y velocidad v.
// origen: 'suelta' o 'campo' (los trozos lo heredan) · pf: su probabilidad de soltar ficha (null = la de las sueltas)
function astRoca(G, cfg, t, x, y, ang, v, origen = 'suelta', pf = null) {
  const a = { k: 'ast', t, f: Math.random() < .5 ? 0 : 1, x, y, vx: 0, vy: 0, giro: 0, vgiro: rnd(-cfg.agiro, cfg.agiro) / 60, spr: null, origen, pf };
  astPonVel(a, astBaja(ang, cfg), v); astDibujo(a);
  G.ast.push(a);
  return a;
}
function astDibujo(a) {
  const k = Math.floor(((a.giro % 1) + 1) % 1 * AST_PASOS) % AST_PASOS;
  a.spr = AST_SPR[a.t][a.f][k];
}

// Tamaño al azar según los pesos [grande, mediano, pequeño] (por defecto, los de las rocas sueltas; si todos son 0, mediano)
export function astTamano(cfg, p = [cfg.apg, cfg.apm, cfg.app]) {
  const tot = p[0] + p[1] + p[2];
  if (tot <= 0) return 1;
  let r = Math.random() * tot;
  for (let t = 0; t < 3; t++) { if ((r -= p[t]) < 0) return t; }
  return 2;
}

// Aparece una roca (tamaño t, o al azar) por un punto al azar de la mitad superior: borde de arriba o laterales.
// Desde un lateral siempre va hacia dentro.
//  · Rocas sueltas (sin entrada): el punto se reparte por todo el borde y el ángulo mínimo es cfg.aang.
//  · Con entrada = { ang: grados, lat: proporción por los laterales, vmin, vmax, origen, pf } (los campos): entra por
//    un lateral con probabilidad lat y si no por arriba, con al menos ang grados y velocidad entre vmin y vmax.
//    Sus trozos ya no siguen esta entrada.
export function astAparecer(G, cfg, t = astTamano(cfg), entrada = null) {
  const vmin = entrada ? entrada.vmin : cfg.avmin, vmax = entrada ? entrada.vmax : cfg.avmax;
  const r = astRad(t), m = (entrada ? entrada.ang : cfg.aang) * AST_GRADO, v = rnd(vmin, Math.max(vmin, vmax));
  const origen = entrada ? entrada.origen : 'suelta', pf = entrada ? entrada.pf : null;
  const lado = entrada ? Math.random() < entrada.lat : Math.random() * (W + H) >= W;   // arriba mide W, los laterales H/2 cada uno
  if (!lado) return astRoca(G, cfg, t, rnd(0, W), -r, rnd(m, Math.PI - m), v, origen, pf);
  const izq = Math.random() < .5, y = rnd(0, H / 2);
  return astRoca(G, cfg, t, izq ? -r : W + r, y, izq ? rnd(m, Math.PI / 2) : rnd(Math.PI / 2, Math.PI - m), v, origen, pf);
}

// Un paso: quizá aparece una roca suelta (ritmo = rocas por minuto) y se mueven y giran todas.
// Las que salen de la pantalla se borran, sin soltar nada.
export function astPaso(G, cfg, ritmo) {
  if (ritmo > 0 && Math.random() < ritmo / 3600) astAparecer(G, cfg);
  for (const a of G.ast) {
    a.x += a.vx; a.y += a.vy; a.giro += a.vgiro; astDibujo(a);
    const r = astRad(a.t) + 2;
    if (a.y > H + r || a.x < -r - 2 || a.x > W + r + 2) a.fuera = true;
  }
  G.ast = G.ast.filter(a => !a.fuera && !a.dead);
}

// Rompe la roca a: si no es pequeña, se parte en dos del tamaño siguiente. Cada trozo sale con dirección y
// velocidad nuevas al azar, con las reglas de las rocas sueltas aunque la roca viniera de un campo (no hereda la de
// la roca: así no ganan velocidad, no se apartan siempre de la nave y no vuelven a caer en vertical).
// Devuelve { puntos, ficha } (ficha = true si debe soltar una ficha en a.x, a.y).
export function astRomper(G, a, cfg) {
  a.dead = true;
  if (a.t < 2) {
    const m = cfg.aang * AST_GRADO, off = astRad(a.t + 1) * .6;
    for (const lado of [-1, 1])   // nacen uno a cada lado del centro para no salir montados
      astRoca(G, cfg, a.t + 1, a.x + lado * off, a.y, rnd(m, Math.PI - m), rnd(cfg.avmin, Math.max(cfg.avmin, cfg.avmax)), a.origen, a.pf);
  }
  return { puntos: AST_PUNTOS[a.t], ficha: Math.random() < (a.pf ?? cfg.aficha) };
}

export function astDibujar(x, G) {
  for (const a of G.ast) x.drawImage(a.spr, Math.round(a.x - a.spr.width / 2), Math.round(a.y - a.spr.height / 2));
}
