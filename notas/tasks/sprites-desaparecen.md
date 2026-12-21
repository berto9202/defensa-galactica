# Tarea: la nave, los enemigos y las fichas desaparecen al volver al navegador

**Estado:** hecha, falta que Berto confirme que no vuelve a pasar
**Carril:** tarea
**Rama:** sprites-desaparecen
**Fecha:** 2026-12-21

## Objetivo
Que al volver a la pestaña del juego o del laboratorio se sigan viendo la nave, los enemigos y las fichas.

## Causa
Los dibujos (`spr` en `src/core/sprites.js`) se pintaban **una sola vez** al cargar, en canvas aparte, y luego se
copiaban en cada fotograma. Con la pestaña en segundo plano el navegador puede vaciar esos canvas para ahorrar memoria
de la tarjeta gráfica (sobre todo en el móvil). Al volver quedaban en blanco y nadie los repintaba. Las balas se
pintan de cero en cada fotograma: por eso se seguían viendo.
Riesgo añadido: la forma de colisión se leía de los píxeles del dibujo la primera vez que hacía falta. Si eso pasaba
con el dibujo vaciado (p. ej. dejar el juego en el menú, salir y volver), la forma quedaba vacía y la nave no recibía golpes.

## Arreglo
- `sprCanvas` en `src/core/sprites.js`: cada dibujo guarda cómo pintarse y se repinta con `visibilitychange`,
  `pageshow` y `contextrestored`. Los canvas se crean con `willReadFrequently` (memoria normal, se vacían menos).
- `spriteMask` (`src/core/collision.js`) saca la forma de las filas de letras del dibujo, no de sus píxeles.
- Ganchos de prueba: `sprites` en `__dg` y `__lab`, y `__lab.formaDeDibujoVaciado`.

## Checklist
- [x] Los dibujos vaciados se repintan al volver: prueba en el juego (dos eventos) y en el laboratorio
- [x] La forma de colisión no depende de los píxeles: con la `collision.js` antigua la prueba falla (0 de 36), con la nueva pasa
- [x] Los dibujos se siguen viendo: capturas `juego.png` y `lab-zonas-colision.png`
- [x] `node tools/probar.mjs --capturas` en verde

## Pruebas
```
  ✔ los dibujos vaciados por el navegador se repintan con visibilitychange (3410 → 0 → 3410 píxeles)
  ✔ los dibujos vaciados por el navegador se repintan con pageshow (3410 → 0 → 3410 píxeles)
  ✔ la forma de colisión de un dibujo vaciado por el navegador sigue entera (36 de 36 píxeles)
  ✔ los dibujos vaciados por el navegador se repintan con visibilitychange en el laboratorio (5021 → 0 → 5021 píxeles)
✔ Todo correcto

Control con la collision.js antigua:
  ✘ la forma de colisión de un dibujo vaciado por el navegador sigue entera (0 de 36 píxeles)
```
El bot no puede hacer que el navegador vacíe de verdad los dibujos: la prueba los vacía a mano y simula la vuelta.
Que no vuelva a pasar en el móvil o en el PC lo confirma Berto jugando.

## Fuera de alcance
- Nada.

## Siguiente paso
Que Berto juegue, cambie de pestaña o de app varias veces y vuelva. Si le vale, borrar la rama.
