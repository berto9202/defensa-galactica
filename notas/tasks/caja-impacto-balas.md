# Tarea: Caja de impacto de las balas del jugador

**Estado:** hecha
**Carril:** tarea
**Rama:** caja-impacto-balas
**Fecha:** 2026-12-20

## Objetivo
Que una bala del jugador acierte a un enemigo exactamente igual en el laboratorio que en el juego: cada
enemigo lleva su caja de impacto en su ficha (`ENEMIES`) y los dos la usan.

Berto eligió la opción 1 (caja por enemigo; los dibujos de prueba del laboratorio usan la del murciélago, 36×24).
Antes: juego 18×12 (desde el centro), laboratorio 17×14 escrito a mano.

## Checklist
- [x] Una sola función `shotHitsEnemy(b, e, box)` en `src/enemies/index.js`, usada por juego y laboratorio.
      Prueba: `grep` sin números de caja escritos a mano en `src/lab/main.js` ni en `src/game/main.js`.
- [x] El laboratorio saca la caja de `ENEMIES` (murciélago para sus dibujos de prueba) y la expone en `__lab.hitBox`.
      Prueba: `probar.mjs` comprueba que la caja de cada escenario del laboratorio es la de la ficha del juego,
      y que una bala a 17,5 px del centro de una diana acierta y a 18,5 px no.
- [x] Decisión anotada en `notas/decisiones.md`.
- [x] `node tools/probar.mjs` en verde

## Pruebas
```
$ grep -n "17.*14\|hitW\|hitH" src/lab/main.js src/game/main.js
src/lab/main.js:212:  hitBox: e => { const { hitW, hitH } = labHitBox(e); return { hitW, hitH }; }
(solo el gancho de pruebas: ya no hay números de caja escritos a mano)

$ node tools/probar.mjs   (juego: todo ✔, sin cambios; laboratorio:)
Laboratorio (docs/laboratorio.html)
  ✔ las barras arrancan con los valores de los *_DEFAULTS
  ✔ en el laboratorio, la punta del ala recibe golpes y el hueco no (misma colisión que el juego)
  ✔ en el laboratorio, una bala acierta justo dentro de la caja del murciélago del juego (36×24) y falla justo fuera
  ✔ escenario "murcielagos": aparecen enemigos (máx 12) y todo se mueve con números válidos
  ✔ escenario "murcielagos": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ escenario "dianas": aparecen enemigos (máx 8) y todo se mueve con números válidos
  ✔ escenario "dianas": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ escenario "embestida": aparecen enemigos (máx 5) y todo se mueve con números válidos
  ✔ escenario "embestida": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ escenario "rodeo": aparecen enemigos (máx 18) y todo se mueve con números válidos
  ✔ escenario "rodeo": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ escenario "tiradores": aparecen enemigos (máx 4) y todo se mueve con números válidos
  ✔ escenario "tiradores": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ murciélagos tipo 1: 12 en pantalla, 4 bombas y 0 dirigidas tras 25 s
  ✔ murciélagos tipo 2: 12 en pantalla, 6 bombas y 0 dirigidas tras 25 s
  ✔ murciélagos tipo 3: 12 en pantalla, 8 bombas y 3 dirigidas tras 25 s
  ✔ sin errores en la consola

✔ Todo correcto
```
Nota: el primer intento de la prueba de aciertos falló en los cuatro casos porque miraba `fl === 5` y el dibujo
lo baja a 4 en el mismo paso; se corrigió la prueba (`fl > 0`), no el juego.

## Fuera de alcance
- El pájaro de los tiradores se encoge al aletear y su colisión con la nave usa el dibujo entero (ya apuntado en `colisiones-nave.md`).

## Siguiente paso
Hecha en la rama `caja-impacto-balas`. Falta que Berto diga si se sube y se une a `main`.
