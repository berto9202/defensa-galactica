// ENEMIGO FINAL: el Núcleo. Ficha: notas/tasks/enemigo-jefe.md
//  · Un núcleo pequeño que sube y baja (y, más despacio, va de lado) rebotando en su zona, rodeado por orbes en dos
//    anillos que giran según la formación elegida. Los orbes que giran paran las balas y no se rompen.
//  · Al acertar al núcleo sale un rayo a los orbes más cercanos a la nave (jsuelta por golpe); al acabar el rayo se
//    sueltan y pasan a ser cazadores. Mientras dura el rayo, el núcleo no recibe más golpes.
//  · Cazador: sale lanzado hacia un punto al lado de la nave y luego la nave lo atrae (como un muelle: la fuerza
//    crece con la distancia, así que nunca se escapa) hacia un punto un poco por encima de ella. Muere de una bala.
//  · Sin orbes, el siguiente acierto mata al núcleo. El nivel acaba cuando el núcleo ha muerto y no queda ningún cazador.
//  · Tocar el núcleo, un orbe o un cazador mata. Al morir se empieza de cero (la regla de siempre).
import { W, PY, TAU, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';

// Valores cerrados en el laboratorio (las claves coinciden con los ids de sus barras)
export const JEFE_DEFAULTS = {
  jn: 12,               // número de orbes
  jr1: 55, jr2: 100,    // radio del anillo interior y del exterior
  jgiro: .3,            // velocidad de giro, en vueltas por segundo
  jacel: .03,           // aceleración del giro por cada orbe perdido (fracción: .03 = un 3 % más por orbe)
  jvy: .5, jvx: .25,    // velocidad vertical y lateral del núcleo
  jymin: 100, jymax: 490,   // alturas mínima y máxima del núcleo (la nave está a PY = 596)
  jsuelta: 2,           // orbes que se sueltan por golpe
  jrayo: .5,            // duración del rayo, en segundos
  jlv: 3,               // cazador: velocidad de lanzamiento
  jldist: 70,           // cazador: distancia al lado de la nave a la que se lanza
  jgrav: .0015,         // cazador: fuerza de la atracción (por píxel de distancia)
  jalt: 110,            // cazador: altura del punto que atrae, por encima de la nave
  jvmax: 4              // cazador: velocidad máxima
};
// Opciones (el laboratorio las cambia): formación de los orbes
export const JEFE_OPTIONS = { forma: 'contrarios' };
export const JEFE_FORMAS = { contrarios: 'Contrarios', mismo: 'Mismo sentido', trenzados: 'Trenzados', flor: 'Flor' };
export const JEFE_NOMBRES = ['', 'El Núcleo'];
// Cajas de impacto de las balas (distancia al centro)
export const JEFE_CAJAS = { nucleo: { hitW: 18, hitH: 18 }, orbe: { hitW: 7, hitH: 7 } };
export const JEFE_PUNTOS = { orbe: 200, nucleo: 5000 };

// Dibujos propios. Núcleo: dos fotogramas (el centro late). Orbes: cian (giran), amarillo (el rayo los carga),
// magenta (cazadores).
const JEFE_NUCLEO_FILAS = [
  ".....pppp.....", "...pppppppp...", "..ppmmmmmmpp..", ".ppmmmmmmmmpp.", ".pmmmwwwwmmmp.", "ppmmwwccwwmmpp", "ppmmwccccwmmpp",
  "ppmmwccccwmmpp", "ppmmwwccwwmmpp", ".pmmmwwwwmmmp.", ".ppmmmmmmmmpp.", "..ppmmmmmmpp..", "...pppppppp...", ".....pppp....."
];
const JEFE_NUCLEO = [spr(JEFE_NUCLEO_FILAS), spr(JEFE_NUCLEO_FILAS.map(f => f.replace(/c/g, 'x').replace(/w/g, 'c').replace(/x/g, 'w')))];
const jefeOrbeSpr = c => spr([".ccc.", "cwwcc", "cwccc", "ccccc", ".ccc."].map(f => f.replace(/c/g, c)));
const JEFE_ORBE = { gira: jefeOrbeSpr('c'), carga: jefeOrbeSpr('y'), caza: jefeOrbeSpr('m') };

// Combate nuevo: núcleo arriba en el centro, orbes repartidos en dos anillos (la mitad en cada uno)
export function jefeNuevo(cfg, forma = JEFE_OPTIONS.forma) {
  const n = Math.max(1, Math.round(cfg.jn)), orbes = [];
  for (let i = 0; i < n; i++) orbes.push({ anillo: i < Math.ceil(n / 2) ? 0 : 1, x: 0, y: 0, carga: false });
  const J = { x: W / 2, y: cfg.jymin, sx: Math.random() < .5 ? -1 : 1, sy: 1, a: 0, n0: n, forma, orbes, cazadores: [], rayo: null, vivo: true, golpes: 0, fl: 0, t: 0 };
  jefeColocar(J, cfg);
  return J;
}

// Radio más grande al que puede llegar un orbe (para no salirse por los lados)
const jefeRadioMax = cfg => Math.max(cfg.jr1, cfg.jr2);

// Coloca los orbes que giran según la formación. Cada anillo se reparte por igual entre los orbes que le quedan.
function jefeColocar(J, cfg) {
  const a = J.a, r1 = cfg.jr1, r2 = cfg.jr2, mid = (r1 + r2) / 2, amp = (r2 - r1) / 2, f = J.forma;
  if (f === 'contrarios' || f === 'mismo') {
    for (const k of [0, 1]) {
      const os = J.orbes.filter(o => o.anillo === k), n = os.length;
      os.forEach((o, i) => {
        const giro = k === 0 ? a : f === 'contrarios' ? -a : a * .6;
        const th = TAU * (giro + (i + k * .5) / n), r = k === 0 ? r1 : r2;
        o.x = J.x + Math.cos(th) * r; o.y = J.y + Math.sin(th) * r;
      });
    }
  } else {
    const n = J.orbes.length;
    J.orbes.forEach((o, i) => {
      const th = TAU * (a + i / n);
      const r = f === 'trenzados' ? mid + amp * Math.sin(TAU * a * 2 + Math.PI * i)    // vecinos en fase opuesta: se cruzan
        : mid + amp * Math.cos(4 * (th - TAU * a * .5));                              // flor de 4 pétalos que gira más despacio
      o.x = J.x + Math.cos(th) * r; o.y = J.y + Math.sin(th) * r;
    });
  }
}

// Acierto al núcleo (bala o botón del laboratorio). Devuelve 'rayo', 'muere' o null (si no cuenta: durante el rayo).
export function jefeDarle(J, cfg, P) {
  if (!J.vivo || J.rayo) return null;
  J.golpes++; J.fl = 8;
  if (!J.orbes.length) { J.vivo = false; return 'muere'; }
  const cerca = [...J.orbes].sort((p, q) => Math.hypot(p.x - P.x, p.y - PY) - Math.hypot(q.x - P.x, q.y - PY));
  const objetivos = cerca.slice(0, Math.max(1, Math.round(cfg.jsuelta)));
  for (const o of objetivos) o.carga = true;
  J.rayo = { t: Math.round(cfg.jrayo * 60), orbes: objetivos };
  return 'rayo';
}

// Suelta un orbe: sale lanzado hacia un punto al lado de la nave
function jefeSoltar(J, cfg, o, P) {
  const lado = o.x < P.x ? -1 : 1, tx = P.x + lado * cfg.jldist, ty = PY;
  const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1;
  J.cazadores.push({ x: o.x, y: o.y, vx: dx / d * cfg.jlv, vy: dy / d * cfg.jlv, spr: JEFE_ORBE.caza });
}

// Un paso: mueve el núcleo, gira los orbes, avanza el rayo y mueve los cazadores
export function jefePaso(J, cfg, P) {
  J.t++; if (J.fl > 0) J.fl--;
  if (J.vivo) {
    const m = jefeRadioMax(cfg) + 10, x0 = Math.min(m, W / 2), x1 = Math.max(W - m, W / 2);
    J.x += J.sx * cfg.jvx; J.y += J.sy * cfg.jvy;
    if (J.x < x0) { J.x = x0; J.sx = 1; } if (J.x > x1) { J.x = x1; J.sx = -1; }
    if (J.y < cfg.jymin) { J.y = cfg.jymin; J.sy = 1; } if (J.y > cfg.jymax) { J.y = cfg.jymax; J.sy = -1; }
    J.a += cfg.jgiro * (1 + cfg.jacel * (J.n0 - J.orbes.length)) / 60;
    jefeColocar(J, cfg);
    if (J.rayo && --J.rayo.t <= 0) {
      for (const o of J.rayo.orbes) jefeSoltar(J, cfg, o, P);
      J.orbes = J.orbes.filter(o => !o.carga); J.rayo = null;
      jefeColocar(J, cfg);
    }
  }
  // cazadores: la nave los atrae hacia un punto jalt por encima de ella
  const cx = P.x, cy = PY - cfg.jalt;
  for (const c of J.cazadores) {
    c.vx += (cx - c.x) * cfg.jgrav; c.vy += (cy - c.y) * cfg.jgrav;
    const v = Math.hypot(c.vx, c.vy); if (v > cfg.jvmax) { c.vx *= cfg.jvmax / v; c.vy *= cfg.jvmax / v; }
    c.x += c.vx; c.y += c.vy;
  }
}

// Balas del jugador contra el jefe. Los orbes que giran las paran; el núcleo recibe el golpe; los cazadores mueren.
// golpe(b, e, caja) es la función de acierto común (shotHitsEnemy). Devuelve lo que ha pasado, para puntos y sonidos.
export function jefeBalas(J, cfg, G, golpe) {
  const r = { paradas: 0, nucleo: null, cazadores: [] };
  for (const b of G.pb) {
    if (b.dead) continue;
    if (J.vivo && J.orbes.some(o => golpe(b, o, JEFE_CAJAS.orbe))) { b.dead = true; r.paradas++; continue; }
    if (J.vivo && golpe(b, J, JEFE_CAJAS.nucleo)) { b.dead = true; r.nucleo = jefeDarle(J, cfg, G.P) || r.nucleo; continue; }
    const c = J.cazadores.find(c => !c.dead && golpe(b, c, JEFE_CAJAS.orbe));
    if (c) { b.dead = c.dead = true; r.cazadores.push(c); }
  }
  J.cazadores = J.cazadores.filter(c => !c.dead);
  return r;
}

// ¿Algo del jefe toca la nave? Devuelve el objeto (con x, y, spr) o null. choca(spr, x, y) = spriteHitsShip
export function jefeChoca(J, choca) {
  const todo = [...(J.vivo ? [{ x: J.x, y: J.y, spr: JEFE_NUCLEO[0], que: 'EL NÚCLEO' }] : []),
    ...(J.vivo ? J.orbes.map(o => ({ x: o.x, y: o.y, spr: JEFE_ORBE.gira, que: 'UN ORBE' })) : []),
    ...J.cazadores.map(c => ({ x: c.x, y: c.y, spr: JEFE_ORBE.caza, que: 'UN ORBE CAZADOR' }))];
  return todo.find(o => choca(o.spr, o.x, o.y)) || null;
}

export const jefeAcabado = J => !J.vivo && !J.cazadores.length;

export function jefeDibujar(x, J, fl) {
  const pinta = (s, px, py, luz) => {
    const X = Math.round(px - s.width / 2), Y = Math.round(py - s.height / 2);
    x.drawImage(s, X, Y);
    if (luz) { x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(s, X, Y); x.restore(); }
  };
  if (J.vivo) {
    // rayo: línea quebrada que parpadea del núcleo a cada orbe que se va a soltar
    if (J.rayo && (fl >> 1) % 2) {
      x.save(); x.strokeStyle = fl % 4 < 2 ? '#fff6a8' : '#ffd23f'; x.lineWidth = 2; x.beginPath();
      for (const o of J.rayo.orbes) {
        x.moveTo(J.x, J.y);
        for (let k = 1; k < 6; k++) { const f = k / 6; x.lineTo(J.x + (o.x - J.x) * f + rnd(-6, 6), J.y + (o.y - J.y) * f + rnd(-6, 6)); }
        x.lineTo(o.x, o.y);
      }
      x.stroke(); x.restore();
    }
    pinta(JEFE_NUCLEO[(fl >> 4) % 2], J.x, J.y, J.fl > 0 && J.fl % 2);
    for (const o of J.orbes) pinta(o.carga ? JEFE_ORBE.carga : JEFE_ORBE.gira, o.x, o.y, false);
  }
  for (const c of J.cazadores) pinta(JEFE_ORBE.caza, c.x, c.y, (fl >> 2) % 2);
}
