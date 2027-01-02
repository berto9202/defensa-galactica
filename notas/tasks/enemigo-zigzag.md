# Enemigo: Zigzagueantes

**Estado:** en el juego con el embudo en la variante 3; falta la revisión final de Berto
**Rama:** enemigo-zigzag
**Fecha:** 2026-12-30
**Trello:** https://trello.com/c/G4ZZAUuZ

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** una fila rebota en la pared, cruza por donde está tu nave, rodea la pantalla por fuera y vuelve a
  cruzar en sentido contrario. Lo difícil no es acertarles, sino saber dónde colocarte.
- **Aspecto:** el dibujo que ya tienen. Cada variante, con un color distinto para reconocerla (como los ojos de los
  murciélagos).

![Recorridos de las tres variantes](../img/zigzag-recorridos.svg)

### Recorrido (el de la captura de Berto; medidas tomadas sobre ella)
1. **Primera pasada:** entran por arriba a la izquierda (x 65), bajan en diagonal, rebotan en la pared derecha a media altura
   (y 315), cruzan la zona de la nave hacia la izquierda y salen por abajo.
2. **Por fuera:** rodean la pantalla sin que se les vea.
3. **Segunda pasada:** vuelven a entrar por la pared izquierda, algo por debajo de la mitad (y 354), y bajan en diagonal hacia
   la derecha, cruzando otra vez la zona de la nave por otro punto. Salen por abajo.
4. Entran de nuevo por arriba y repiten. El grupo de la derecha hace lo mismo en espejo.

### Lo común a las tres variantes
- **Ronda de eliminación:** repiten el recorrido hasta que caen todos. Un golpe basta para cada uno.
- **Todos los de un grupo siguen el mismo camino**, así que las zonas de peligro de abajo se pueden aprender.
- **Tres oleadas:** 1, el grupo de la izquierda; 2, el de la derecha; 3, los dos a la vez.
- **Disparo:** las bombas de los murciélagos de la variante 1, solo por encima de la línea discontinua (y < 387) y con una
  probabilidad mucho menor (un octavo de la suya).

### Variantes
| | 1 | 2 | 3 |
|---|---|---|---|
| Velocidad (px por paso; los murciélagos van a 3,5) | 3,8 | 5,3 | 6,3 |
| Separación en la fila (px) | 65 | 95 | 115 |
| Naves por grupo | 12 | 12 | 12 |
| Rebotes en la primera pasada | 1 | 2 en la oleada 1; 1 en la 2 | 1 |
| Pasadas por la zona de la nave | 2 | 2 | 3: la tercera es el pico |
| Oleadas | simétricas | **no** simétricas | simétricas |
| Libre siempre en la oleada 3 | el centro, ancho (x 123–356) | un hueco (x 205–291) y una rendija de 11 px (364–375) | nada: hay que moverse a tiempo |

- **Variante 1:** las dos pasadas cruzan cerca de los lados, así que el centro queda siempre libre.
- **Variante 2:** la oleada 1 deja un hueco y la 2 deja otro. El de la oleada 3 es **la parte en que coinciden los dos**: quien
  los haya memorizado sabe dónde ponerse.
- **Variante 3:** cruza por los puntos de la captura, movidos unos 20 px o menos para tapar también las esquinas. El **pico** es una tercera
  pasada: asoman un momento por abajo, donde no les puedes dar, y se esconden. Quita la zona segura del centro. En el
  laboratorio se puede apagar para comparar.

### Siempre hay un hueco
- **Regla:** en todas las oleadas de las variantes 1 y 2, y en las dos primeras de la 3, la nave puede esquivar sin eliminar
  a nadie. En la última oleada de la 3 está permitido que no.
- **Cómo se comprueba:** `tools/probar.mjs` calcula en cada paso a qué sitios puede llegar la nave sin chocar, contando
  su velocidad real, con ningún enemigo eliminado y con distintos desfases entre los dos grupos. Si en algún momento no
  queda ninguno, la prueba falla. Mide los choques con los enemigos; las bombas son al azar y van aparte.
- **Medido en el laboratorio con los dibujos reales y 7 desfases:** se cumple en todas las oleadas, también en la última de la 3.
  En el peor momento de esa quedan 99 px alcanzables (175 antes de los ajustes de Berto), repartidos por la pantalla y cambiando de sitio.
- **Con holgura:** todas las oleadas se pueden esquivar con al menos 15 px de sobra a cada lado de la nave, también la última de la
  3. Lo comprueba la prueba desde el 2026-12-30.
- **Pegarse a la pared no vale:** con los primeros cruces de esta ficha, las esquinas quedaban libres siempre en la oleada 3 de las
  tres variantes. Por eso se han movido un poco los cruces. La prueba también lo vigila.
- **En el laboratorio**, una casilla "Enseñar los huecos" pinta abajo las zonas libres. Así, al mover una barra se ve si has
  cerrado el hueco.

### Laboratorio
En `/lab/enemigo-zigzag`, con un selector de variante encima de las oleadas. Barras, propias de cada variante: naves,
velocidad, separación, rebotes, punto por donde cruza cada pasada, altura a la que vuelven a entrar por el lateral y, en la
3, el pico (sí o no, sitio y altura). Comunes:
probabilidad de bomba y altura hasta la que disparan.

El comportamiento nuevo sustituye al de ahora, también en la lluvia de ideas, porque las dos páginas usan el mismo módulo.

### Sitio en el juego (confirmado por Berto en Trello, 2026-12-30)
Cada variante, después de los murciélagos de su mismo número: Murciélagos 1 → **Zigzagueantes 1** → Grava → Murciélagos 2 →
**Zigzagueantes 2** → Pedregal → Murciélagos 3 → **Zigzagueantes 3** → Rocas gigantes → el Núcleo. Serían 10 niveles.

### Riesgos
- Quedarse quieto en una zona libre puede hacer fácil la variante 1. Es la idea ("fácil"), y las bombas obligan a moverse.
- **Hay rocas sueltas, como en los demás niveles** (Berto, 2026-12-30). Una roca puede tapar el hueco un momento; se puede
  romper de un disparo. La prueba del hueco no las cuenta.

- **Aprobada:** ☑ 2026-12-30 (Berto movió la tarjeta en Trello)

## Checklist
- [x] `src/ideas/zigzag.js` con las 3 variantes y sus `ZZ_DEFAULTS`
- [x] Laboratorio propio con selector de variante y "Enseñar los huecos"; las barras arrancan con los `*_DEFAULTS`
- [x] Prueba del hueco en `tools/probar.mjs` (y que falla si se cierra a propósito)
- [x] `node tools/probar.mjs` en verde, con su laboratorio incluido
- [x] Berto pega los ajustes y pasan a `ZZ_DEFAULTS`
- [x] Módulo pasado a `src/enemies/` y añadido a `src/levels.js`; el bot limpia todas sus oleadas
- [x] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
2026-12-30, por el chat. Los cruces, rebotes y el pico se quedan como estaban; cambian naves, velocidad, separación y bombas.
```
{"enemigo":"zigzag","variante":3,"oleada":1,"zz1_n":12,"zz1_v":3.8,"zz1_sep":65,"zz1_reb":1,"zz1_a":70,"zz1_b":410,"zz1_y":354,"zz2_n":12,"zz2_v":5.3,"zz2_sep":95,"zz2_reb":2,"zz2_a":62,"zz2_b":330,"zz2_rebd":1,"zz2_ad":418,"zz2_bd":160,"zz2_y":354,"zz3_n":12,"zz3_v":6.3,"zz3_sep":115,"zz3_reb":1,"zz3_a":170,"zz3_b":405,"zz3_y":354,"zz3_pico":1,"zz3_picox":275,"zz3_picoy":12,"zz_prob":0.002,"zz_linea":387,"disparo":{"lentos":"Los tres","rapidos":"Los tres"}}
```
Ojo: los copió con el disparo al máximo (3 lentos + 3 rápidos). En el juego, la variante 1 llega en el nivel 2, con mucho menos.

## Comentario de Berto (Trello, 2026-12-30)
- **"La 3 no deja ningún hueco y no da la posibilidad de moverse":** tenía razón. La prueba solo miraba si un jugador perfecto podía
  pasar; sobraban 12 px a cada lado de la nave (en las variantes 1 y 2, 40 o más). Arreglado con su idea: 2,5 s de espera entre
  la segunda pasada y el pico, y 1 s después del pico. Ahora sobran 30, los mismos que sin pico. La espera de antes sola no
  basta: la fila siguiente llega cuando aún asoman los últimos. Las dos esperas son barras.
- **Cuarta variante (lo está pensando):** la 3 sería "la simétrica de la 2" y la de ahora pasaría a ser la 4. Se puede ver ya en la
  variante 2, con el grupo de la derecha a 2 rebotes y su 2.ª pasada en 150: deja libre 188–291, en el centro. Sin hacer
  hasta que lo decida.

## Ajustes finales de Berto (Trello, 2026-12-30)
Iguales que los del chat, con las esperas del pico en 1 s antes (`zz3_picot`) y 1 s después (`zz3_picod`). "Vamos a dejarlo así
de momento que me gusta": **se quedan en tres variantes**. Con 1 s sobran 18 px a cada lado de la nave, y la prueba pide 15.

## Variante 3: cambiar el pico (Berto, Trello, 2027-01-02)
"Es raro no caer, por lo menos una vez, en los picos. Da la sensación de ser injusto." Pide opciones en las que pasen por el centro
y se puedan esquivar, con los enemigos saliendo rápido de los laterales y bajando por el centro, quizá en espiral.

**Por qué es injusto:** el pico asoma y te da en 0,05 s. Solo se esquiva de memoria. La prueba de los huecos no lo veía, porque
mide si hay sitio y no si te da tiempo a verlos venir.

![Opciones para la tercera pasada](../img/zigzag-3-opciones.svg)

Las dos primeras pasadas no cambian. Simulado con los dibujos y choques reales y los ajustes de Berto (velocidad 6,3, 12 naves):

| | Ahora | A. Espiral | B. Embudo | C. Pico del revés | D. Embudo + picos |
|---|---|---|---|---|---|
| Se les ve venir | 0,05 s | 3,8 s | 1,7 s | 1,3 s | 1,7 s el que cae; 0,05 s el pico |
| Sobra a cada lado de la nave (oleada 3) | 18 px | 30 px | 30 px | 30 px | 30 px |
| Golpes por minuto a quien no se sabe el camino (oleada 1) | 10,8 | 0 | 0 | 0 | 1,9 |
| Sitio fijo libre en la oleada 3 | ninguno | ninguno | ninguno | ninguno | ninguno |
| Duración de la vuelta | 8,7 s | 12,2 s | 10,2 s | 11,0 s | 10,5 s |

"Quien no se sabe el camino" es un jugador simulado que reacciona en 0,2 s y supone que cada enemigo sigue recto: sirve para
comparar opciones, no para medir la dificultad real.

- **A. Espiral (recomendada):** entran por el lateral, dan vuelta y media cerrándose y caen por el centro. Es la idea de Berto, la que
  más avisa y la única en la que están un buen rato a tiro. A cambio, la vuelta es la más larga.
- **B. Embudo:** cruzan rápido desde los lados, giran y caen en columna. La más rápida y seca.
- **C. Pico del revés:** el mismo pico, pero desde arriba: bajan en diagonal hasta tu altura y vuelven a subir. Queda en medio.
- **D. Embudo + picos:** la mitad cae por el centro y la otra mitad asoma en el mismo sitio y a la vez. Conserva los picos, y la columna
  avisa de dónde salen. Sigue siendo la menos justa.

- **Opción elegida:** ☑ **B, el embudo, entrando más abajo** (Berto, por el chat, 2027-01-02): "saliendo de una posición más baja,
  menos de media pantalla. Eso dará menos tiempo pero es lo que quiero."

### Embudo bajo, en el laboratorio
- Entran por el lateral a la altura 390 (media pantalla es 320), cruzan, giran y caen por x 255; el otro grupo, en espejo, por 225.
- Se les ve venir 1,1 s antes de que puedan darte (con el pico, 0,05 s). Las esperas de 1 s antes y después se quedan.
- **El juego sigue con el pico.** Los valores en pruebas están en `ZZ_EN_PRUEBAS` (`src/enemies/zigzag.js`), que solo usan su
  laboratorio y la lluvia de ideas. Al aprobarlo pasan a `ZZ_DEFAULTS`, y se cambia el nombre "que asoman".
- Barras nuevas: altura a la que entran y por dónde caen. "3.ª pasada" elige entre ninguna, pico y embudo.

Simulado según la altura de entrada (en todas sobran 30 px a cada lado de la nave en la oleada 3):

| Altura | 330 | 360 | **390** | 420 | 450 |
|---|---|---|---|---|---|
| Se les ve venir | 1,27 s | 1,18 s | **1,10 s** | 1,03 s | 0,95 s |

**Regla nueva:** ningún enemigo puede darte sin llevar antes al menos 0,7 s a la vista; la comprueba `tools/probar.mjs`. La
propuesta era 1 s, pero la variante 2, que a Berto le gusta, da 0,78 s: se ha bajado para no tocarla.

### Ajustes de Berto para el embudo (chat, 2027-01-02) → en el juego
Tarjeta en *Lab aprobado*. Solo cambia la altura de entrada: **500** (tope de la barra), en vez de 390. Lo demás, igual.
```
{"enemigo":"zigzag","variante":3,"oleada":2,"zz1_n":12,"zz1_v":3.8,"zz1_sep":65,"zz1_reb":1,"zz1_a":70,"zz1_b":410,"zz1_y":354,"zz2_n":12,"zz2_v":5.3,"zz2_sep":95,"zz2_reb":2,"zz2_a":62,"zz2_b":330,"zz2_rebd":1,"zz2_ad":418,"zz2_bd":160,"zz2_y":354,"zz3_n":12,"zz3_v":6.3,"zz3_sep":115,"zz3_reb":1,"zz3_a":170,"zz3_b":405,"zz3_y":354,"zz3_pico":2,"zz3_emby":500,"zz3_embx":255,"zz3_picox":275,"zz3_picoy":12,"zz3_picot":1,"zz3_picod":1,"zz_prob":0.002,"zz_linea":387,"disparo":{"lentos":"Nada","rapidos":"Central"}}
```
- Se les ve venir 0,82 s antes de que puedan darte (con 390, 1,10 s).
- `ZZ_EN_PRUEBAS` ya no existe: el juego y el laboratorio vuelven a usar los mismos `ZZ_DEFAULTS`. El pico se queda como
  opción del laboratorio, para comparar.
- Nombre en pantalla, elegido por Claude: "Zigzagueantes en embudo" (antes, "que asoman").

## Pruebas
2026-12-30, `node tools/probar.mjs --capturas` (extracto):
```
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 13 s, V1 O2 13 s, V1 O3 41 s, V2 O1 14 s, V2 O2 9 s, V2 O3 14 s, V3 O1 125 s, V3 O2 125 s, V3 O3 98 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 351 px, fijas 18–18 y 112–356 · O2 mín 352 px, fijas 123–367 y 461–462 · O3 mín 258 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 339 px, fijas 116–291 y 364–462 · O2 mín 386 px, fijas 18–106 y 205–375 · O3 mín 280 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 316 px, fijas 18–121 y 208–233 y 316–352 · O2 mín 316 px, fijas 127–163 y 246–271 y 358–462 · O3 mín 175 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```
- Capturas miradas: la portada del laboratorio con el selector de variantes y la oleada 3 de la variante 3 (los dos grupos en
  espejo y el aviso "SIN ZONA FIJA LIBRE").
- El bot tarda 2 minutos en la variante 3 con el disparo inicial: apunta a donde están, no a donde van. No mide la dificultad
  para una persona; eso lo dice Berto.

2026-12-30, con los ajustes de Berto, `node tools/probar.mjs --capturas` (extracto):
```
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 6 s, V1 O2 14 s, V1 O3 26 s, V2 O1 29 s, V2 O2 11 s, V2 O3 35 s, V3 O1 98 s, V3 O2 23 s, V3 O3 34 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 363 px, fijas 18–18 y 112–356 · O2 mín 363 px, fijas 123–367 y 461–462 · O3 mín 281 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 337 px, fijas 116–291 y 364–462 · O2 mín 327 px, fijas 18–106 y 205–375 · O3 mín 219 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 268 px, fijas 18–121 y 208–233 y 316–352 · O2 mín 268 px, fijas 127–163 y 246–271 y 358–462 · O3 mín 99 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```

2026-12-30, con las esperas del pico (con las esperas a 0, falla la prueba de los 20 px en la O3 de la variante 3):
```
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 6 s, V1 O2 14 s, V1 O3 26 s, V2 O1 29 s, V2 O2 11 s, V2 O3 35 s, V3 O1 56 s, V3 O2 79 s, V3 O3 55 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 363 px, fijas 18–18 y 112–356 · O2 mín 363 px, fijas 123–367 y 461–462 · O3 mín 281 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: se puede esquivar con 20 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 337 px, fijas 116–291 y 364–462 · O2 mín 327 px, fijas 18–106 y 205–375 · O3 mín 219 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: se puede esquivar con 20 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 326 px, fijas 18–121 y 208–233 y 316–352 · O2 mín 326 px, fijas 127–163 y 246–271 y 358–462 · O3 mín 207 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: se puede esquivar con 20 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```
- El bot apunta por delante si lleva 20 s sin acertar; sin eso no acababa la variante 3 en 150 s.

2026-12-30, con los ajustes finales:
```
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 6 s, V1 O2 14 s, V1 O3 26 s, V2 O1 29 s, V2 O2 11 s, V2 O3 35 s, V3 O1 40 s, V3 O2 29 s, V3 O3 59 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 363 px, fijas 18–18 y 112–356 · O2 mín 363 px, fijas 123–367 y 461–462 · O3 mín 281 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 337 px, fijas 116–291 y 364–462 · O2 mín 327 px, fijas 18–106 y 205–375 · O3 mín 219 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 326 px, fijas 18–121 y 208–233 y 316–352 · O2 mín 326 px, fijas 127–163 y 246–271 y 358–462 · O3 mín 207 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```

2026-12-30, en el juego (laboratorio aprobado: Berto movió la tarjeta), `node tools/probar.mjs --capturas` (extracto):
```
  ✔ zigzagueantes en el juego: izquierda, derecha y los dos, un dibujo por variante, no se van en 1 minuto sin disparar, escondidos ni chocan ni reciben balas, y al matarte se dice quién ha sido
  ✔ nivel 2 (zigzag v1), oleada 1: el bot la limpia en 16.4 s · máx 0 balas enemigas · 0 bombas, 0 dirigidas
  ✔ nivel 2 (zigzag v1), oleada 2: el bot la limpia en 16.0 s · máx 2 balas enemigas · 4 bombas, 0 dirigidas
  ✔ nivel 2 (zigzag v1), oleada 3: el bot la limpia en 27.9 s · máx 3 balas enemigas · 4 bombas, 0 dirigidas
  ✔ nivel 5 (zigzag v2), oleada 1: el bot la limpia en 14.7 s · máx 2 balas enemigas · 3 bombas, 0 dirigidas · cogió 1 ficha
  ✔ nivel 5 (zigzag v2), oleada 2: el bot la limpia en 34.1 s · máx 1 balas enemigas · 1 bombas, 0 dirigidas
  ✔ nivel 5 (zigzag v2), oleada 3: el bot la limpia en 39.8 s · máx 3 balas enemigas · 11 bombas, 0 dirigidas · cogió 1 ficha
  ✔ nivel 8 (zigzag v3), oleada 1: el bot la limpia en 49.8 s · máx 2 balas enemigas · 3 bombas, 0 dirigidas · cogió 1 ficha
  ✔ nivel 8 (zigzag v3), oleada 2: el bot la limpia en 68.9 s · máx 3 balas enemigas · 7 bombas, 0 dirigidas
  ✔ nivel 8 (zigzag v3), oleada 3: el bot la limpia en 86.0 s · máx 1 balas enemigas · 3 bombas, 0 dirigidas · cogió 1 ficha
  ✔ al acabar la última oleada sale la pantalla de victoria
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 6 s, V1 O2 14 s, V1 O3 26 s, V2 O1 29 s, V2 O2 11 s, V2 O3 35 s, V3 O1 40 s, V3 O2 29 s, V3 O3 59 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 363 px, fijas 18–18 y 112–356 · O2 mín 363 px, fijas 123–367 y 461–462 · O3 mín 281 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 337 px, fijas 116–291 y 364–462 · O2 mín 327 px, fijas 18–106 y 205–375 · O3 mín 219 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 326 px, fijas 18–121 y 208–233 y 316–352 · O2 mín 326 px, fijas 127–163 y 246–271 y 358–462 · O3 mín 207 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```
- El módulo es ahora `src/enemies/zigzag.js`; el juego y el laboratorio usan el mismo movimiento.
- Al matarte, el juego decía siempre "UN MURCIÉLAGO". Ahora cada enemigo trae su texto (`muerte`).
- Nombres en pantalla, elegidos por Claude: "Zigzagueantes", "… que se cruzan" y "… que asoman".
- Textos del menú acortados para que quepa el de los Zigzagueantes sin tapar las vidas y el récord.

2027-01-02, con el embudo en el laboratorio, `node tools/probar.mjs --capturas` (extracto):
```
  ✔ zigzagueantes en el juego: izquierda, derecha y los dos, un dibujo por variante, no se van en 1 minuto sin disparar, escondidos ni chocan ni reciben balas, y al matarte se dice quién ha sido
  ✔ nivel 8 (zigzag v3), oleada 1: el bot la limpia en 32.3 s · máx 3 balas enemigas · 5 bombas, 0 dirigidas
  ✔ nivel 8 (zigzag v3), oleada 2: el bot la limpia en 84.8 s · máx 1 balas enemigas · 2 bombas, 0 dirigidas
  ✔ nivel 8 (zigzag v3), oleada 3: el bot la limpia en 110.8 s · máx 2 balas enemigas · 10 bombas, 0 dirigidas
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (V1 O1 6 s, V1 O2 14 s, V1 O3 26 s, V2 O1 29 s, V2 O2 11 s, V2 O3 35 s, V3 O1 18 s, V3 O2 10 s, V3 O3 27 s)
  ✔ enemigo-zigzag variante 1: se puede esquivar sin eliminar a nadie (O1 mín 363 px, fijas 18–18 y 112–356 · O2 mín 363 px, fijas 123–367 y 461–462 · O3 mín 281 px, fijas 123–356)
  ✔ enemigo-zigzag variante 1: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 1: a todos se les ve venir al menos 0,7 s antes de que puedan darte (O1 1.88 s, O2 1.88 s, O3 1.88 s)
  ✔ enemigo-zigzag variante 1: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 1: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 2: se puede esquivar sin eliminar a nadie (O1 mín 337 px, fijas 116–291 y 364–462 · O2 mín 327 px, fijas 18–106 y 205–375 · O3 mín 219 px, fijas 205–291 y 364–375)
  ✔ enemigo-zigzag variante 2: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 2: a todos se les ve venir al menos 0,7 s antes de que puedan darte (O1 0.78 s, O2 1.13 s, O3 0.78 s)
  ✔ enemigo-zigzag variante 2: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag variante 2: todas sus oleadas dejan una zona fija libre de 20 px o más
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 326 px, fijas 18–121 y 208–225 y 285–352 · O2 mín 326 px, fijas 127–195 y 255–271 y 358–462 · O3 mín 207 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 3: a todos se les ve venir al menos 0,7 s antes de que puedan darte (O1 1.10 s, O2 1.10 s, O3 1.10 s)
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de verlos venir falla con el pico (0.05 s)
  ✔ enemigo-zigzag: la prueba de los huecos falla si se tapa toda la pantalla
  ✔ enemigo-zigzag: sin errores en la consola
✔ Todo correcto
```
- Captura mirada: oleada 3 de la variante 3, los dos grupos entran por los lados y caen juntos por el centro.
- Si es justo y divertido lo decide Berto en el laboratorio.

2027-01-02, con el embudo en el juego, `node tools/probar.mjs --capturas` (extracto):
```
  ✔ zigzagueantes en el juego: izquierda, derecha y los dos, un dibujo por variante, no se van en 1 minuto sin disparar, escondidos ni chocan ni reciben balas, la variante 3 cae en embudo y no asoma por abajo, y al matarte se dice quién ha sido
  ✔ nivel 8 (zigzag v3), oleada 1: el bot la limpia en 19.3 s · máx 2 balas enemigas · 2 bombas, 0 dirigidas
  ✔ nivel 8 (zigzag v3), oleada 2: el bot la limpia en 46.0 s · máx 1 balas enemigas · 1 bombas, 0 dirigidas
  ✔ nivel 8 (zigzag v3), oleada 3: el bot la limpia en 31.1 s · máx 2 balas enemigas · 2 bombas, 0 dirigidas
  ✔ enemigo-zigzag variante 3: se puede esquivar sin eliminar a nadie (O1 mín 326 px, fijas 18–121 y 208–225 y 285–352 · O2 mín 326 px, fijas 127–195 y 255–271 y 358–462 · O3 mín 207 px, fijas ninguna)
  ✔ enemigo-zigzag variante 3: se puede esquivar con 15 px de sobra a cada lado de la nave
  ✔ enemigo-zigzag variante 3: a todos se les ve venir al menos 0,7 s antes de que puedan darte (O1 0.82 s, O2 0.82 s, O3 0.82 s)
  ✔ enemigo-zigzag variante 3: en la última oleada no vale pegarse a la pared
  ✔ enemigo-zigzag: la prueba de verlos venir falla con el pico (0.05 s)
✔ Todo correcto
```
- Con el pico puesto a propósito fallan dos pruebas: la del juego y la de verlos venir (0,05 s).

## Fuera de alcance
- El balance de fichas con tres niveles más: se verá con los niveles puestos.

## Siguiente paso
Berto juega el nivel 8 y mueve la tarjeta a *Finalizada*; entonces se cierra la nota y se borra la rama.
