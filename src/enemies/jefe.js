// ENEMIGO FINAL: el Núcleo. Ficha: notas/tasks/enemigo-jefe.md
//  · Un núcleo pequeño que sube y baja (y, más despacio, va de lado) rebotando en su zona, rodeado por orbes en dos
//    anillos que giran según la formación elegida. Los orbes que giran paran las balas y no se rompen.
//  · El anillo de fuera respira: su radio va y viene entre el de dentro y el de fuera (se abre y se cierra).
//  · Cuando se sueltan orbes, los demás se deslizan a su hueco nuevo en jtrans segundos (sin saltos).
//  · Escudo: dos capas (las violetas del dibujo) que aguantan jcapa aciertos cada una. Al romperse, el núcleo se
//    encoge (dibujo y caja de impacto). Hasta que no caen las dos, los aciertos no sueltan orbes.
//  · Con el escudo roto, al acertar al núcleo sale un rayo a los orbes más cercanos a la nave (jsuelta por golpe); al acabar el rayo se
//    sueltan y pasan a ser cazadores. Mientras dura el rayo, el núcleo no recibe más golpes.
//  · Cazador: sale lanzado hacia un punto al lado de la nave y luego la nave lo atrae (como un muelle: la fuerza
//    crece con la distancia, así que nunca se escapa). De arriba abajo mantiene su viaje: sube jsube px sobre la nave
//    y baja jbaja por debajo (aunque se salga de la pantalla). Muere de una bala.
//  · Sin orbes, el siguiente acierto mata al núcleo. El nivel acaba cuando el núcleo ha muerto y no queda ningún cazador.
//  · Tocar el núcleo, un orbe o un cazador mata. Al morir se empieza de cero (la regla de siempre).
import { W, PY, TAU, rnd } from '../core/base.js';
import { spr } from '../core/sprites.js';

// Valores cerrados en el laboratorio (las claves coinciden con los ids de sus barras)
export const JEFE_DEFAULTS = {
  jn: 24,               // número de orbes
  jr1: 50, jr2: 90,     // radio del anillo interior y del exterior (el de fuera respira entre los dos)
  jgiro: .35,           // velocidad de giro, en vueltas por segundo
  jacel: .03,           // aceleración del giro por cada orbe perdido (fracción: .03 = un 3 % más por orbe)
  jresp: 4,             // respiración: segundos que tarda el anillo de fuera en cerrarse y volver a abrirse (0 = no respira)
  jtrans: .6,           // segundos que tardan los orbes en deslizarse a su hueco nuevo al soltarse otros
  jvy: .5, jvx: .25,    // velocidad vertical y lateral del núcleo
  jymin: 40, jymax: 550,    // alturas mínima y máxima del núcleo (550 + 90: el anillo de fuera llega al borde de abajo)
  jcapa: 6,             // escudo: aciertos que aguanta cada una de sus dos capas
  jsuelta: 1,           // orbes que se sueltan por golpe
  jrayo: .2,            // duración del rayo, en segundos
  jlv: 7,               // cazador: velocidad de lanzamiento
  jldist: 70,           // cazador: distancia al lado de la nave a la que se lanza
  jgrav: .001,          // cazador: fuerza de la atracción (por píxel de distancia)
  jsube: 120,           // cazador: cuánto sube por encima de la nave
  jbaja: 120,           // cazador: cuánto baja por debajo de la nave (puede salirse de la pantalla)
  jvmax: 4              // cazador: velocidad máxima
};
// Opciones (el laboratorio las cambia): formación de los orbes
export const JEFE_OPTIONS = { forma: 'trenzados' };
export const JEFE_FORMAS = { contrarios: 'Contrarios', mismo: 'Mismo sentido', trenzados: 'Trenzados', flor: 'Flor' };
export const JEFE_NOMBRES = ['', 'El Núcleo'];
// Cajas de impacto de las balas (distancia al centro). Núcleo: una por capas de escudo que le quedan (0, 1, 2).
export const JEFE_CAJAS = { nucleo: [{ hitW: 10, hitH: 10 }, { hitW: 14, hitH: 14 }, { hitW: 18, hitH: 18 }], orbe: { hitW: 7, hitH: 7 } };
export const JEFE_PUNTOS = { orbe: 200, capa: 1000, nucleo: 5000 };

// Dibujos propios. Núcleo: dos fotogramas (el centro late) por cada número de capas que le quedan (0, 1, 2):
// la capa de fuera es la 'p' y la de dentro la 'm'. Orbes: cian (giran), amarillo (el rayo los carga),
// magenta (cazadores).
const JEFE_NUCLEO_FILAS = [
  ".....pppp.....", "...pppppppp...", "..ppmmmmmmpp..", ".ppmmmmmmmmpp.", ".pmmmwwwwmmmp.", "ppmmwwccwwmmpp", "ppmmwccccwmmpp",
  "ppmmwccccwmmpp", "ppmmwwccwwmmpp", ".pmmmwwwwmmmp.", ".ppmmmmmmmmpp.", "..ppmmmmmmpp..", "...pppppppp...", ".....pppp....."
];
const jefeNucleoSpr = filas => [spr(filas), spr(filas.map(f => f.replace(/c/g, 'x').replace(/w/g, 'c').replace(/x/g, 'w')))];
const JEFE_NUCLEO = [jefeNucleoSpr(JEFE_NUCLEO_FILAS.map(f => f.replace(/[pm]/g, '.'))),
  jefeNucleoSpr(JEFE_NUCLEO_FILAS.map(f => f.replace(/p/g, '.'))), jefeNucleoSpr(JEFE_NUCLEO_FILAS)];
const jefeOrbeSpr = c => spr([".ccc.", "cwwcc", "cwccc", "ccccc", ".ccc."].map(f => f.replace(/c/g, c)));
const JEFE_ORBE = { gira: jefeOrbeSpr('c'), carga: jefeOrbeSpr('y'), caza: jefeOrbeSpr('m') };

// Combate nuevo: núcleo arriba en el centro, orbes repartidos en dos anillos (la mitad en cada uno)
export function jefeNuevo(cfg, forma = JEFE_OPTIONS.forma) {
  const n = Math.max(1, Math.round(cfg.jn)), orbes = [];
  for (let i = 0; i < n; i++) orbes.push({ anillo: i < Math.ceil(n / 2) ? 0 : 1, x: 0, y: 0, carga: false });
  const J = { x: W / 2, y: cfg.jymin, sx: Math.random() < .5 ? -1 : 1, sy: 1, a: 0, n0: n, forma, orbes, cazadores: [], rayo: null, vivo: true, golpes: 0, capas: 2, capaG: 0, fl: 0, t: 0 };
  jefeColocar(J, cfg, true);
  return J;
}

// Radio más grande al que puede llegar un orbe (para no salirse por los lados)
const jefeRadioMax = cfg => Math.max(cfg.jr1, cfg.jr2);

// Radio del anillo de fuera ahora mismo: respira entre el de dentro (cerrado) y el de fuera (abierto)
export const jefeRadioFuera = (J, cfg) => cfg.jresp > 0 ? cfg.jr1 + (cfg.jr2 - cfg.jr1) * (.5 - .5 * Math.cos(TAU * J.t / (cfg.jresp * 60))) : cfg.jr2;

// Hueco de cada orbe: f = fracción de vuelta en su anillo y p = fase de la trenza (vecinos en fase opuesta).
// Cuando cambia (se han soltado orbes), el orbe se desliza del sitio viejo al nuevo en jtrans segundos.
function jefeHuecos(J, cfg, deGolpe) {
  const f = J.forma, dos = f === 'contrarios' || f === 'mismo';
  for (const k of dos ? [0, 1] : [null]) {
    const os = J.orbes.filter(o => k === null || o.anillo === k), n = os.length;
    os.forEach((o, i) => {
      const gf = dos ? (i + k * .5) / n : i / n, gp = Math.PI * i;
      if (deGolpe || o.f === undefined) { o.f = o.f0 = o.gf = gf; o.p = o.p0 = o.gp = gp; o.k = 1; return; }
      if (gf !== o.gf || gp !== o.gp) { o.f0 = o.f; o.p0 = o.p; o.gf = gf; o.gp = gp; o.k = 0; }
      if (o.k < 1) {
        o.k = cfg.jtrans > 0 ? Math.min(1, o.k + 1 / (cfg.jtrans * 60)) : 1;
        const e = o.k * o.k * (3 - 2 * o.k);   // empieza y acaba suave
        o.f = o.f0 + (o.gf - o.f0) * e; o.p = o.p0 + (o.gp - o.p0) * e;
      }
    });
  }
}

// Coloca los orbes que giran según la formación. Cada anillo se reparte por igual entre los orbes que le quedan.
function jefeColocar(J, cfg, deGolpe = false) {
  jefeHuecos(J, cfg, deGolpe);
  const a = J.a, r1 = cfg.jr1, r2 = jefeRadioFuera(J, cfg), mid = (r1 + r2) / 2, amp = (r2 - r1) / 2, f = J.forma;
  for (const o of J.orbes) {
    let th, r;
    if (f === 'contrarios' || f === 'mismo') {
      const giro = o.anillo === 0 ? a : f === 'contrarios' ? -a : a * .6;
      th = TAU * (giro + o.f); r = o.anillo === 0 ? r1 : r2;
    } else {
      th = TAU * (a + o.f);
      r = f === 'trenzados' ? mid + amp * Math.sin(TAU * a * 2 + o.p)    // vecinos en fase opuesta: se cruzan
        : mid + amp * Math.cos(4 * (th - TAU * a * .5));                // flor de 4 pétalos que gira más despacio
    }
    o.x = J.x + Math.cos(th) * r; o.y = J.y + Math.sin(th) * r;
  }
}

// Caja de impacto del núcleo: encoge con cada capa rota
export const jefeCajaNucleo = J => JEFE_CAJAS.nucleo[J.capas];

// Acierto al núcleo (bala o botón del laboratorio). Devuelve 'escudo' (la capa aguanta), 'capa' (se rompe una capa),
// 'rayo', 'muere' o null (si no cuenta: durante el rayo).
export function jefeDarle(J, cfg, P) {
  if (!J.vivo || J.rayo) return null;
  J.golpes++; J.fl = 8;
  if (J.capas > 0) {
    if (++J.capaG < Math.max(1, Math.round(cfg.jcapa))) return 'escudo';
    J.capas--; J.capaG = 0; return 'capa';
  }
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
      jefeColocar(J, cfg);   // los que quedan empiezan a deslizarse a su hueco nuevo
    }
  }
  // cazadores: la nave los atrae como un muelle. De arriba abajo, además, se mantiene su viaje: si se le queda
  // corto se le empuja y si se pasa se le frena (poco a poco, para no estropear el lanzamiento).
  const g = cfg.jgrav, cy = jefeCentroCaza(cfg), A = (cfg.jsube + cfg.jbaja) / 2;
  for (const c of J.cazadores) {
    c.vx += (P.x - c.x) * g; c.vy += (cy - c.y) * g;
    const e = c.vy * c.vy + g * (c.y - cy) ** 2, et = g * A * A;
    if (Math.abs(c.vy) > .2) c.vy *= 1 + (Math.sqrt(et / Math.max(e, 1e-6)) - 1) * .03;
    else if (e < et * .5) c.vy += (c.vy < 0 ? -1 : 1) * .05;   // casi parado de arriba abajo: se le empuja hacia donde ya iba
    // tope de velocidad: primero se recorta lo lateral, para no comerse el viaje de arriba abajo
    if (Math.abs(c.vy) > cfg.jvmax) c.vy = Math.sign(c.vy) * cfg.jvmax;
    const vxMax = Math.sqrt(Math.max(0, cfg.jvmax ** 2 - c.vy ** 2));
    if (Math.abs(c.vx) > vxMax) c.vx = Math.sign(c.vx) * vxMax;
    c.x += c.vx; c.y += c.vy;
  }
}

// Altura alrededor de la que suben y bajan los cazadores
export const jefeCentroCaza = cfg => PY + (cfg.jbaja - cfg.jsube) / 2;

// Balas del jugador contra el jefe. Los orbes que giran las paran; el núcleo recibe el golpe; los cazadores mueren.
// golpe(b, e, caja) es la función de acierto común (shotHitsEnemy). Devuelve lo que ha pasado, para puntos y sonidos.
export function jefeBalas(J, cfg, G, golpe) {
  const r = { paradas: 0, nucleo: null, cazadores: [] };
  for (const b of G.pb) {
    if (b.dead) continue;
    if (J.vivo && J.orbes.some(o => golpe(b, o, JEFE_CAJAS.orbe))) { b.dead = true; r.paradas++; continue; }
    if (J.vivo && golpe(b, J, jefeCajaNucleo(J))) { b.dead = true; r.nucleo = jefeDarle(J, cfg, G.P) || r.nucleo; continue; }
    const c = J.cazadores.find(c => !c.dead && golpe(b, c, JEFE_CAJAS.orbe));
    if (c) { b.dead = c.dead = true; r.cazadores.push(c); }
  }
  J.cazadores = J.cazadores.filter(c => !c.dead);
  return r;
}

// ¿Algo del jefe toca la nave? Devuelve el objeto (con x, y, spr) o null. choca(spr, x, y) = spriteHitsShip
export function jefeChoca(J, choca) {
  const todo = [...(J.vivo ? [{ x: J.x, y: J.y, spr: JEFE_NUCLEO[J.capas][0], que: 'EL NÚCLEO' }] : []),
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
    pinta(JEFE_NUCLEO[J.capas][(fl >> 4) % 2], J.x, J.y, J.fl > 0 && J.fl % 2);
    for (const o of J.orbes) pinta(o.carga ? JEFE_ORBE.carga : JEFE_ORBE.gira, o.x, o.y, false);
  }
  for (const c of J.cazadores) pinta(JEFE_ORBE.caza, c.x, c.y, (fl >> 2) % 2);
}
