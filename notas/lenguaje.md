# Lenguaje común

Las palabras de Berto para hablar del juego. Se carga en cada sesión (lo importa `CLAUDE.md`): úsalas en specs, tarjetas,
notas, textos y comentarios nuevos. Si Berto define otra, añádela aquí.

- **Variante**: enemigos con el mismo dibujo (sprite) y distinto comportamiento. El murciélago tiene 3 variantes.
- **Oleada**: cada una de las tandas de una misma variante. En los murciélagos: los que entran por un lado son una, los
  del otro lado son otra y los dos juntos, otra.
- **Oleada simétrica**: el esquema de tres oleadas "por un lado, por el otro y los dos a la vez".
- **Fase**: el conjunto de oleadas de una misma variante, o un campo, o un boss. Es todo cambio a algo nuevo; normalmente
  al superarla cae una ficha segura. Una fase puede ser simétrica o tener solo 1 o 2 oleadas.
- **Campo de …**: fase sin enemigos que se supera aguantando (hoy, los de asteroides).
- **Boss**: fase de un solo enemigo fuerte (hoy, el Núcleo).
- **Ronda de eliminación**: los enemigos no se van hasta que el jugador los elimina. Es la regla general en el juego y en
  el laboratorio; la única excepción son los campos.

## Equivalencias con el código
- **Fase** es lo que el código y la pantalla del juego llaman *nivel*: cada entrada de `LEVELS` (`src/levels.js`).
- **Variante** es `variant` en `src/levels.js`; **oleada** es `wave` / `waves` y, en `src/ideas/`, `oleadas` y `olas`.
- En el laboratorio inicial, *fase* es cada opción del selector (también las pruebas de disparo, que no son fases del juego).
- En algunos enemigos `e.fase` es el momento de su movimiento (entra, apunta…): es interno, no se usa al hablar.
