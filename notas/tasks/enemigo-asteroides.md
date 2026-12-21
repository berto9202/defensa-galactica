# Enemigo: asteroides

**Estado:** en el juego (validado por Berto el 2026-12-21: se pasó el juego y está bien así; rama borrada)
**Rama:** enemigo-asteroides
**Fecha:** 2026-12-21

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** rocas que cruzan la pantalla en cualquier momento de cualquier nivel. Al romperlas se parten
  en trozos más pequeños y, a veces, sueltan una ficha.
- **No es una fase, es un elemento:** convive con los enemigos de la oleada. No hace falta romperlos para acabar
  la oleada: van en una lista aparte de los enemigos y la oleada acaba igual aunque queden rocas.
  Al morir se borran todas, igual que las balas enemigas. Esta misma pieza servirá después para el campo de asteroides.
- **Aspecto:** rocas de pixel art originales, grises y marrones, con cráteres oscuros. Tres tamaños:

  | Tamaño | Dibujo | Al primer golpe | Puntos |
  |---|---|---|---|
  | Grande | ~39×39 px | 2 medianos | 50 |
  | Mediano | ~24×24 px | 2 pequeños | 100 |
  | Pequeño | ~15×15 px | desaparece | 150 |

  Todos se rompen con un golpe. Hay dos formas distintas por tamaño para que no se vean todas iguales.
  **Giran sobre sí mismos** mientras se mueven, cada uno a su velocidad y en su sentido. Para que el giro siga
  pareciendo pixel art, se gira la rejilla de letras del dibujo (16 posiciones por vuelta) y no la imagen: los
  píxeles siguen siendo cuadrados y la colisión sigue la forma de cada posición.
- **Movimiento:**
  - Entran por cualquier punto de la **mitad superior**: el borde de arriba o los laterales hasta media pantalla.
  - Van en línea recta y a velocidad constante, en **cualquier dirección que baje**. Nunca van en horizontal ni hacia
    arriba: la dirección forma al menos el ángulo mínimo con la horizontal. Desde un lateral, siempre hacia dentro.
  - No chocan entre ellas.
  - **Al salir de la pantalla se borran**, sin soltar ficha ni nada.
  - Los trozos salen del punto donde se rompió la roca con dirección y velocidad nuevas al azar, con las mismas
    reglas que una roca que entra (ver "Cambios tras probar").
- **Disparo:** ninguno.
- **Qué mata y qué para:**
  - Tocar una roca con la nave mata (píxel a píxel, como los murciélagos).
  - Las balas del jugador se gastan contra las rocas: una roca delante de un murciélago le hace de escudo.
  - Las balas enemigas y los enemigos las atraviesan.
- **Aparición:** "cualquier momento, cualquier tamaño".
  - Cada nivel dice cuántas rocas salen por minuto (de media, al azar). Con 0, ninguna.
  - El tamaño se elige al azar con unos pesos (por ejemplo 30 % grande, 40 % mediano, 30 % pequeño).
  - No hay máximo de rocas en pantalla: lo limita la frecuencia. En las fases con otros enemigos serán raras; las
    fases donde abunden serán el campo de asteroides o los contenedores.
  Qué niveles llevan rocas y cuántas se decide en la entrega 3, con tus ajustes del laboratorio.
- **Fichas:** cada vez que una roca se parte, y cada vez que un pequeño desaparece, hay una probabilidad baja (para
  empezar, 0,05) de que salga una ficha desde ese punto. Cae igual que las demás y hay que cogerla.
  **Cambio necesario en las fichas:** ahora solo puede caer una a la vez. Pasarían a poder caer varias a la vez
  (las de las oleadas siguen igual).
- **Cómo se gana:** no hace falta romperlas. Son un obstáculo y una forma de ganar puntos y fichas.
- **Laboratorio:** fase nueva "Asteroides" en *Fases del juego*, con su tarjeta. Incluye la casilla "Con murciélagos
  de fondo" para ver las rocas mezcladas con una oleada, y el contador de fichas para ver cuántas sueltan.
- **Barras del laboratorio** (tarjeta "Asteroides", prefijo `AST_`):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Rocas por minuto | 4 | 0 – 40 |
  | Peso grande / mediano / pequeño | 3 / 4 / 3 | 0 – 10 cada uno |
  | Velocidad mínima / máxima | 0,8 / 2 | 0,3 – 5 |
  | Ángulo mínimo con la horizontal (grados) | 20 | 5 – 90 (90 = solo en vertical) |
  | Giro máximo (vueltas por segundo) | 0,5 | 0 – 2 |
  | Probabilidad de ficha | 0,05 | 0 – 0,5 |

  Botones "Soltar grande", "Soltar mediano" y "Soltar pequeño" para probar sin esperar.
- **Riesgos:**
  - Romper una grande justo encima de la nave puede lanzar un trozo contra ti. Es parte del riesgo.
  - Una roca que entra por un lateral con poca inclinación cruza toda la pantalla: si tapa demasiado, se sube el
    ángulo mínimo.
  - Que salgan demasiadas fichas: la probabilidad empieza baja y la ajustas tú.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - Una grande se parte en 2 medianas y una mediana en 2 pequeñas; la pequeña desaparece.
  - Con probabilidad de ficha 1 sale una ficha en cada rotura; con 0, ninguna. Pueden caer dos fichas a la vez.
  - Las rocas no impiden acabar la oleada.
  - Todas entran por la mitad superior y todas (trozos incluidos) bajan con al menos el ángulo mínimo.
  - Al salir de la pantalla se borran sin soltar ficha.
  - El giro no cambia de tamaño las rocas, y la colisión sigue a la posición girada.
  - Tocar una roca mata; las balas enemigas y los murciélagos las atraviesan.
  - La fase "Asteroides" solo enseña su tarjeta y copia sus valores.
  Si las rocas se ven bien y si el ritmo es divertido lo decides tú en el laboratorio.
- **Aprobada:** ☑ 2026-12-21 (con los cambios de Berto: un golpe, giran, entran por la mitad superior y siempre bajan, sin máximo)

## Checklist
- [x] Fichas: pueden caer varias a la vez (`F.drops`, `fichaSoltar`); las de oleada, sin cambios: pruebas de fichas en verde
- [x] `src/enemies/asteroide.js` con `AST_DEFAULTS`, registrado en `src/enemies/index.js` como elemento (`ELEMENTS`)
- [x] Fase "Asteroides" y tarjeta en el laboratorio; las barras arrancan con los `AST_DEFAULTS`
- [x] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba (menos "no impiden acabar la
      oleada", que se prueba en la entrega 3, cuando entren en el juego)
- [x] Berto pega los ajustes y pasan a `AST_DEFAULTS` (solo cambia `arate`: 4 → 6)
- [x] En todos los niveles con `AST_DEFAULTS.arate`; cada nivel puede cambiarlo con `ast` en `src/levels.js`
      (Berto: "los asteroides son algo que pasa constantemente", pero quiere poder quitarlos en un nivel)
- [x] El bot limpia todas las oleadas con rocas; las rocas no impiden acabar la oleada
- [x] `node tools/probar.mjs --capturas` en verde al final (captura `juego-asteroides.png` mirada)

## Cambios tras probar
- 2026-12-21 — Berto: los trozos ganaban siempre velocidad y, si la roca venía en vertical, se apartaban siempre de
  la nave. Ahora **cada trozo sale con dirección y velocidad nuevas al azar**, con las mismas reglas que una roca
  que entra (baja con al menos el ángulo mínimo, velocidad entre la mínima y la máxima). Se quita la barra
  "Empujón lateral de los trozos" (`aemp`). Prueba nueva: los trozos no aceleran y pueden ir hacia cualquier lado.
  ```
  ✔ asteroides: entran por la mitad superior y siempre bajan, se parten (grande → 2 medianos → 2 pequeños → nada) con trozos de dirección y velocidad nuevas, sueltan fichas (varias a la vez), al salir se borran sin ficha, las balas enemigas los atraviesan, giran sin cambiar de tamaño y matan
  ✔ Todo correcto
  ```

## Ajustes de Berto
2026-12-21:
```
Ajustes del laboratorio (Asteroides): {"fase":"asteroides","acon":true,"arate":6,"apg":3,"apm":4,"app":3,"avmin":0.8,"avmax":2,"aang":20,"agiro":0.5,"aficha":0.05,"tipo":3,"oleada":3,"patron":"abajo","salida":"abajo"}
```
Solo cambia `arate` (4 → 6). `tipo`, `oleada`, `patron` y `salida` son de los murciélagos de fondo y no tocan el juego.

## Pruebas
Entrega 2 (laboratorio), 2026-12-21:
```
  ✔ fichas: caen al limpiar oleada (siempre tras la 3), se pierden si llegan al fondo, cogerlas no para el juego y el botón FICHAS abre el menú en pausa
  ✔ escenario "asteroides": aparecen enemigos (máx 4) y todo se mueve con números válidos
  ✔ asteroides: entran por la mitad superior y siempre bajan, se parten (grande → 2 medianos → 2 pequeños → nada), sueltan fichas (varias a la vez), al salir se borran sin ficha, las balas enemigas los atraviesan, giran sin cambiar de tamaño y matan
  ✔ fase "asteroides": solo se ven sus tarjetas (cAst) y los comunes plegados
  ✔ fase "asteroides": copiar lleva sus valores y no los de otras fases
✔ Todo correcto
```
Capturas miradas: `lab-asteroides.png` (grande gris, mediana marrón y pequeña gris, nítidas) y las 16 posiciones de
giro de cada roca: siguen enteras, sin huecos; en diagonal el borde sale algo más dentado y la pequeña (5×5) cambia
bastante de forma al girar. Si se ven bien girando lo decide Berto.

Entrega 3 (juego), 2026-12-21:
```
  ✔ asteroides en el juego: salen con las rocas por minuto de los defaults (o las del nivel; con 0, ninguna), una bala los rompe y suma, no impiden acabar la oleada, matan y se borran al morir (40/min → 35 en un minuto)
  ✔ nivel 1 (murcielago v1), oleada 1: el bot la limpia en 9.2 s · máx 12 balas enemigas · 17 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 2: el bot la limpia en 8.7 s · máx 5 balas enemigas · 12 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 3: el bot la limpia en 61.7 s · máx 12 balas enemigas · 88 bombas, 0 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 1: el bot la limpia en 8.8 s · máx 2 balas enemigas · 3 bombas, 0 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 2: el bot la limpia en 8.3 s · máx 6 balas enemigas · 6 bombas, 1 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 3: el bot la limpia en 48.6 s · máx 15 balas enemigas · 79 bombas, 27 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 1: el bot la limpia en 9.4 s · máx 7 balas enemigas · 11 bombas, 1 dirigidas · cogió 1 ficha
  ✔ nivel 3 (murcielago v3), oleada 2: el bot la limpia en 8.0 s · máx 4 balas enemigas · 8 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 3: el bot la limpia en 19.1 s · máx 16 balas enemigas · 49 bombas, 11 dirigidas
  ✔ al acabar la última oleada sale la pantalla de victoria
  ✔ Todo correcto
```
Notas de la entrega 3:
- Las rocas siguen en pantalla al pasar de oleada; al morir se borran.
- Al morir por una roca, la escena congelada la señala como "UN ASTEROIDE".
- El menú del juego avisa de los asteroides en una línea.
- Ganchos de prueba nuevos: `__dg.rocas(n)` (fija las rocas por minuto; las pruebas de colisión y fichas van sin
  rocas para no depender del azar) y `__dg.asteroides.aparecer`.
- El bot es invulnerable y apunta a los murciélagos, así que las rocas solo le estorban al absorber balas.
  Si se nota el ritmo y la dificultad lo decide Berto jugando.

## Fuera de alcance
- Campo de asteroides (spec aparte, después de cerrar las rocas).
- Que las rocas suelten otras mejoras además de fichas.
- Que las rocas paren las balas enemigas o choquen con los enemigos (Berto: no).

## Siguiente paso
Ninguno. Lo siguiente es el campo de asteroides (spec aparte).
