// Registro de enemigos. Para añadir uno nuevo: crea src/enemies/<nombre>.js con sus valores
// por defecto, su oleada y su movimiento, y añádelo aquí (el build sigue los imports solo).
// Una oleada acaba cuando no quedan enemigos, salvo que el enemigo traiga su propia regla (el campo).
import { BAT_DEFAULTS, BAT_OPTIONS, BAT_VARIANT_NAMES, spawnBatWave, updateBat } from './murcielago.js';
import { ZZ_DEFAULTS, ZZ_NOMBRES, ZZ_CAJA, spawnZigzag, updateZigzag } from './zigzag.js';
import { AST_DEFAULTS, AST_CAJAS, AST_PUNTOS } from './asteroide.js';
import { CAMPO_DEFAULTS, CAMPO_NOMBRES, campoNuevo, campoPaso, campoAcabado } from './campo.js';
import { JEFE_DEFAULTS, JEFE_OPTIONS, JEFE_NOMBRES, JEFE_CAJAS, JEFE_PUNTOS, jefeNuevo, jefePaso, jefeBalas, jefeChoca, jefeAcabado, jefeDibujar } from './jefe.js';

export const ENEMIES = {
  murcielago: {
    defaults: BAT_DEFAULTS,
    options: BAT_OPTIONS,
    names: BAT_VARIANT_NAMES,
    waves: 3,
    spawnWave: spawnBatWave,
    update: updateBat,
    muerte: 'UN MURCIÉLAGO',   // lo que se lee cuando te mata
    hitW: 18, hitH: 12      // caja de impacto de las balas del jugador (distancia al centro: 36×24 px)
    // el choque con la nave va píxel a píxel con su dibujo (src/core/collision.js)
  },
  zigzag: {
    defaults: ZZ_DEFAULTS,
    options: {},
    names: ZZ_NOMBRES,
    waves: 3,
    spawnWave: spawnZigzag,
    update: updateZigzag,
    muerte: 'UN ZIGZAGUEANTE',
    ...ZZ_CAJA
  },
  // Campo de asteroides: sin enemigos; una oleada que dura un tiempo y acaba cuando no quedan rocas.
  // No tiene spawnWave ni update: lo mueven campo.nuevo / campo.paso / campo.acabado.
  campo: {
    defaults: CAMPO_DEFAULTS,
    options: {},
    names: CAMPO_NOMBRES,
    waves: 1,
    campo: { nuevo: campoNuevo, paso: campoPaso, acabado: campoAcabado }
  },
  // Jefe final (el Núcleo): una oleada que acaba cuando el núcleo ha muerto y no queda ningún orbe cazador.
  // Sus balas, choques y dibujo los lleva el propio módulo (jefe.*); cajas: las de sus partes.
  jefe: {
    defaults: JEFE_DEFAULTS,
    options: JEFE_OPTIONS,
    names: JEFE_NOMBRES,
    waves: 1,
    cajas: JEFE_CAJAS,
    puntos: JEFE_PUNTOS,
    jefe: { nuevo: jefeNuevo, paso: jefePaso, balas: jefeBalas, choca: jefeChoca, acabado: jefeAcabado, dibujar: jefeDibujar }
  }
};

// Elementos: cosas que cruzan la pantalla en cualquier nivel, sin formar oleadas ni contar para acabarlas.
// Cada nivel de src/levels.js dice cuántos salen. cajas: caja de impacto de las balas por tamaño.
export const ELEMENTS = {
  asteroide: { defaults: AST_DEFAULTS, cajas: AST_CAJAS, puntos: AST_PUNTOS }
};

// ¿La bala b del jugador acierta al enemigo e? Caja centrada en el enemigo, medida de su ficha.
// La usan el juego y el laboratorio, para que un acierto sea igual en los dos.
export function shotHitsEnemy(b, e, box) {
  return Math.abs(b.x - e.x) < box.hitW && Math.abs(b.y - e.y) < box.hitH;
}
