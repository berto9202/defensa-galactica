// LABORATORIO DE IDEAS: registro de los enemigos de prueba, en el orden en que salen en el selector.
// Cada uno vive en src/ideas/<nombre>.js (ver comun.js). Cuando Berto elige uno para el juego, pasa a src/enemies/
// con la skill nuevo-enemigo y aquí se importa desde allí (los Zigzagueantes ya están en el juego).
import { IDEA_ZIGZAG } from '../enemies/zigzag.js';
import { IDEA_CRISTAL } from './cristal.js';
import { IDEA_ESTORNINO } from './estornino.js';
import { IDEA_HALCON } from './halcon.js';
import { IDEA_MINADOR } from './minador.js';
import { IDEA_CIEMPIES } from './ciempies.js';
import { IDEA_ACORAZADO } from './acorazado.js';
import { IDEA_PARACAIDISTA } from './paracaidista.js';
import { IDEA_PARPADEO } from './parpadeo.js';
import { IDEA_BALLENA } from './ballena.js';
import { IDEA_AMEBA } from './ameba.js';
import { IDEA_DESVIADOR } from './desviador.js';
import { IDEA_LANZA } from './lanza.js';
import { IDEA_MURO } from './muro.js';
import { IDEA_REFLEJO } from './reflejo.js';
import { IDEA_MEDUSA } from './medusa.js';
import { IDEA_TEJEDORA } from './tejedora.js';
import { IDEA_REMOLINO } from './remolino.js';
import { IDEA_NODRIZA } from './nodriza.js';
import { IDEA_FARO } from './faro.js';
import { IDEA_PELOTA } from './pelota.js';
import { IDEA_MOSQUITO } from './mosquito.js';

export const IDEAS = [
  IDEA_ZIGZAG, IDEA_CRISTAL, IDEA_ESTORNINO, IDEA_HALCON, IDEA_MINADOR, IDEA_CIEMPIES, IDEA_ACORAZADO, IDEA_PARACAIDISTA,
  IDEA_PARPADEO, IDEA_BALLENA, IDEA_AMEBA, IDEA_DESVIADOR, IDEA_LANZA, IDEA_MURO, IDEA_REFLEJO, IDEA_MEDUSA,
  IDEA_TEJEDORA, IDEA_REMOLINO, IDEA_NODRIZA, IDEA_FARO, IDEA_PELOTA, IDEA_MOSQUITO
];
