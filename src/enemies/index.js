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
    hitW: 18, hitH: 12      // caja de impacto de las balas del jugador
    // el choque con la nave va píxel a píxel con su dibujo (src/core/collision.js)
  }
};
