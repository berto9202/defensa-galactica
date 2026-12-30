# Lenguaje común

Las palabras de Berto para hablar del juego. Se carga en cada sesión (lo importa `CLAUDE.md`): úsalas en specs, tarjetas,
notas, textos y comentarios nuevos. Si Berto define otra, añádela aquí.

- **Variante**: enemigos con el mismo dibujo (sprite) y distinto comportamiento. El murciélago tiene 3 variantes.
- **Oleada**: cada una de las tandas de una misma variante. En los murciélagos: los que entran por un lado son una, los
  del otro lado son otra y los dos juntos, otra.
- **Oleada simétrica**: el esquema de tres oleadas "por un lado, por el otro y los dos a la vez".
- **Nivel**: el conjunto de oleadas de una misma variante, o un campo, o un boss. Es todo cambio a algo nuevo; normalmente
  al superarlo cae una ficha segura. Un nivel puede ser simétrico o tener solo 1 o 2 oleadas.
- **Campo de …**: nivel sin enemigos que se supera aguantando (hoy, los de asteroides).
- **Boss**: nivel de un solo enemigo fuerte (hoy, el Núcleo).
- **Fase**: cada etapa del comportamiento de un mismo enemigo. Por ejemplo, un boss con 2 fases, o los tramos del recorrido
  de los murciélagos (cruzar, bajar, subir). No es un nivel.
- **Ronda de eliminación**: los enemigos no se van hasta que el jugador los elimina. Es la regla general en el juego y en
  el laboratorio; la única excepción son los campos.

## Equivalencias con el código
- **Nivel** es cada entrada de `LEVELS` (`src/levels.js`) y lo que la pantalla del juego llama "NIVEL".
- **Variante** es `variant` en `src/levels.js`; **oleada** es `wave` / `waves` y, en `src/ideas/`, `oleadas` y `olas`.
- **Fase** es `e.fase` en los enemigos de `src/ideas/` y `e.ph` en los murciélagos.
- Excepción: en el laboratorio inicial, "fase" es cada opción de su selector (nombre de antes de este vocabulario).
