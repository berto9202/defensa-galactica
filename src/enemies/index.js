// Registro de enemigos. Para añadir uno nuevo: crea src/enemies/<nombre>.js con sus valores
// por defecto, su oleada y su movimiento, y añádelo aquí y a tools/build.mjs.
import { BAT_DEFAULTS, BAT_OPTIONS, BAT_VARIANT_NAMES, spawnBatWave, updateBat } from './murcielago.js';

export const ENEMIES = {
  murcielago: {
    defaults: BAT_DEFAULTS,
    options: BAT_OPTIONS,
    names: BAT_VARIANT_NAMES,
    waves: 3,
    spawnWave: spawnBatWave,
    update: updateBat,
    hitW: 18, hitH: 12      // caja de impacto de las balas del jugador (distancia al centro: 36×24 px)
    // el choque con la nave va píxel a píxel con su dibujo (src/core/collision.js)
  }
};

// ¿La bala b del jugador acierta al enemigo e? Caja centrada en el enemigo, medida de su ficha.
// La usan el juego y el laboratorio, para que un acierto sea igual en los dos.
export function shotHitsEnemy(b, e, box) {
  return Math.abs(b.x - e.x) < box.hitW && Math.abs(b.y - e.y) < box.hitH;
}
