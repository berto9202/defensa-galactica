// ENEMIGO: campo de asteroides. Fase sin enemigos: una lluvia de rocas que caen desde arriba durante un tiempo.
// Ficha: notas/tasks/enemigo-campo-asteroides.md
//  · Tres variantes: 1 Grava (predominan las pequeñas), 2 Pedregal (medianas), 3 Rocas gigantes (grandes).
//  · Una sola oleada: dura CAMPO_DEFAULTS.cdur segundos a densidad constante. Después dejan de entrar rocas y el
//    campo acaba cuando no queda ninguna en pantalla. En el juego no se ve cuánto falta.
//  · Las rocas son las de src/enemies/asteroide.js. Entran despacio (cvmin–cvmax), casi en vertical (ángulo cang) y
//    unas pocas por los laterales (clat); al romperse, sus trozos siguen las reglas de las rocas sueltas (ángulo y
//    velocidades). Ficha aparte (cficha).
//  · Al morir se empieza de cero (la regla de siempre: se repite la oleada, y aquí la oleada es el campo entero).
import { astAparecer, astTamano } from './asteroide.js';

// Valores cerrados en el laboratorio (las claves coinciden con los ids de sus barras)
export const CAMPO_DEFAULTS = {
  cdur: 60,                     // duración del campo, en segundos
  crate1: 200, crate2: 200, crate3: 200,   // rocas por minuto de Grava, Pedregal y Rocas gigantes
  cg1: 1, cm1: 2, cp1: 10,      // Grava: pesos grande / mediano / pequeño
  cg2: 1, cm2: 7, cp2: 3,       // Pedregal
  cg3: 6, cm3: 3, cp3: 1,       // Rocas gigantes
  clat: .1,                     // proporción de rocas que entran por los laterales
  cang: 65,                     // ángulo mínimo de entrada con la horizontal, en grados
  cvmin: .5, cvmax: .7,         // velocidad de las rocas que entran: lenta, es la nave la que entra en el campo
                                // (los trozos, al partirse, usan las velocidades de las rocas sueltas)
  cficha: .02                   // probabilidad de soltar ficha (la roca y sus trozos)
};

export const CAMPO_NOMBRES = ['', 'Grava', 'Pedregal', 'Rocas gigantes'];

// Estado de un campo: v variante · t fotogramas desde que empezó
export function campoNuevo(v) { return { v, t: 0 }; }

// Hace entrar una roca del campo v (tamaño según sus pesos)
export function campoAparecer(G, cfg, v) {
  const t = astTamano(cfg, [cfg['cg' + v], cfg['cm' + v], cfg['cp' + v]]);
  return astAparecer(G, cfg, t, { ang: cfg.cang, lat: cfg.clat, vmin: cfg.cvmin, vmax: cfg.cvmax, origen: 'campo', pf: cfg.cficha });
}

// Un paso del campo C: mientras dura, entran rocas a su ritmo. (Mover las rocas lo hace astPaso.)
export function campoPaso(G, cfg, C) {
  C.t++;
  if (C.t <= cfg.cdur * 60 && Math.random() < cfg['crate' + C.v] / 3600) campoAparecer(G, cfg, C.v);
}

// ¿Ha acabado? Cuando ha pasado su tiempo y ya no queda ninguna roca en pantalla
export const campoAcabado = (G, cfg, C) => C.t > cfg.cdur * 60 && !G.ast.length;
