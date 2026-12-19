# Tarea: Colisiones de la nave

**Estado:** hecha (pendiente de que Berto la pruebe y la una a `main`)
**Carril:** spec (cambia cómo se juega)
**Rama:** colisiones-nave
**Fecha:** 2026-12-19

## Objetivo
Que un golpe que se ve sobre la nave la mate, y poder ver en pantalla las zonas de colisión.

## Diagnóstico (medido en el juego, no supuesto)
Se colocó una bala o un murciélago en cada píxel alrededor de la nave (±24 px) y se miró si moría.
Mapa: `notas/img/colision-antes.png` (rojo = mata, azul = dibujo de la nave, 33×30 px).
- Bala dirigida: mata solo si su centro está a ±6 px en horizontal y ±9 en vertical (`shotHitsShip`).
- Bomba: ±7 × ±9.
- **Las alas y las patas (más de 7 px del centro, 10 px a cada lado) no colisionan nunca.**
  La nave mide 33 px de ancho y solo cuentan los 13 del centro: el 40 %.
- Murciélago: caja de ±19 × ±15 (`touchW/touchH`), más grande que la nave. Mata en esquinas donde no se tocan.
- El laboratorio usa otras cajas que el juego (choque 18×16 en vez de 20×16; impacto 17×14 en vez de 18×12).

## Spec
- **Qué cambia en el juego:**
  - Balas y bombas: mueres si su **centro** cae sobre un píxel del dibujo de la nave (alas incluidas, huecos no).
  - Enemigos: mueres si algún píxel de su dibujo toca un píxel de la nave. Sustituye a `touchW/touchH`.
  - Laboratorio: casilla "Mostrar zonas de colisión".
- **Qué debe respetar:** misma regla en juego y laboratorio; el bot sigue limpiando todas las oleadas.
- **Cómo se comprueba:** `probar.mjs` mide el mapa de colisión y comprueba que coincide con la forma acordada.
- **Aprobada:** ☑ 2026-12-19 (Berto eligió: forma del dibujo, píxeles con píxeles, casilla en el laboratorio)

## Checklist
- [x] Diagnóstico medido con mapa
- [x] Colisión nueva en `src/core/collision.js`, usada por juego y laboratorio (`shotHitsShip` y `spriteHitsShip`).
      Mapa medido después: `notas/img/colision-despues.png`.
- [x] Casilla "Mostrar zonas de colisión" en el laboratorio (tarjeta General). Captura revisada: nave y
      murciélagos teñidos de rojo y el centro de cada bala en amarillo.
- [x] Comprobación del mapa en `tools/probar.mjs`: lo esperado se calcula leyendo los píxeles de los dibujos.
      Con la caja antigua puesta a propósito, falla: "medido: 247" de 450 píxeles y "punta de un ala" en rojo.
- [x] `node tools/probar.mjs` en verde (3 ejecuciones seguidas). Tiempos del bot iguales que antes.

## Pruebas
Mapa antes: `{"aimed":"dx -6..6, dy -9..9","bomb":"dx -7..7, dy -9..9","bat":"dx -19..19, dy -15..15"}`
Mapa después: `{"aimed":"dx -16..16, dy -15..14","bomb":"dx -16..16, dy -15..14","bat":"dx -24..24, dy -24..24"}` (el del murciélago llega al borde del mapa medido)
```
Build
  ✔ node tools/build.mjs

Juego (docs/index.html)
  ✔ arranca en el menú
  ✔ el botón Jugar empieza la partida
  ✔ una bala enemiga sobre la nave la mata
  ✔ tras morir se repite la misma oleada
  ✔ se pierde una vida
  ✔ los puntos vuelven a los del principio de la oleada (100 → 0)
  ✔ balas y bombas matan justo sobre los 450 píxeles de la nave (medido: 450)
  ✔ una bala en la punta de un ala mata; en el hueco entre ala y cuerpo, no
  ✔ un murciélago mata solo si algún píxel suyo toca uno de la nave
  ✔ nivel 1 (murcielago v1), oleada 1: el bot la limpia en 9.2 s · máx 6 balas enemigas · 11 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 2: el bot la limpia en 8.7 s · máx 6 balas enemigas · 11 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 3: el bot la limpia en 41.0 s · máx 11 balas enemigas · 67 bombas, 0 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 1: el bot la limpia en 8.6 s · máx 4 balas enemigas · 5 bombas, 1 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 2: el bot la limpia en 8.5 s · máx 7 balas enemigas · 9 bombas, 2 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 3: el bot la limpia en 23.3 s · máx 17 balas enemigas · 56 bombas, 14 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 1: el bot la limpia en 9.4 s · máx 6 balas enemigas · 11 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 2: el bot la limpia en 8.1 s · máx 7 balas enemigas · 12 bombas, 0 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 3: el bot la limpia en 19.1 s · máx 14 balas enemigas · 46 bombas, 13 dirigidas
  ✔ al acabar la última oleada sale la pantalla de victoria
  ✔ sin errores en la consola

Laboratorio (docs/laboratorio.html)
  ✔ las barras arrancan con los valores de los *_DEFAULTS
  ✔ en el laboratorio, la punta del ala recibe golpes y el hueco no (misma colisión que el juego)
  ✔ escenario "murcielagos": aparecen enemigos (máx 12) y todo se mueve con números válidos
  ✔ escenario "dianas": aparecen enemigos (máx 8) y todo se mueve con números válidos
  ✔ escenario "embestida": aparecen enemigos (máx 5) y todo se mueve con números válidos
  ✔ escenario "rodeo": aparecen enemigos (máx 18) y todo se mueve con números válidos
  ✔ escenario "tiradores": aparecen enemigos (máx 4) y todo se mueve con números válidos
  ✔ murciélagos tipo 1: 12 en pantalla, 3 bombas y 0 dirigidas tras 25 s
  ✔ murciélagos tipo 2: 12 en pantalla, 7 bombas y 1 dirigidas tras 25 s
  ✔ murciélagos tipo 3: 12 en pantalla, 10 bombas y 3 dirigidas tras 25 s
  ✔ sin errores en la consola

✔ Todo correcto
```

## Fuera de alcance
- Los impactos de las balas del jugador contra los enemigos siguen con caja y el laboratorio usa otra
  (17×14 en vez de 18×12 del juego). Candidato a una tarea aparte.
- En el laboratorio, el pájaro de los tiradores se encoge al aletear, pero su colisión usa siempre el dibujo entero.
- Efecto en la dificultad: con los murciélagos la zona de choque es más corta en las esquinas y más larga
  en vertical (uno que baja sobre la punta de la nave ahora sí mata). Las balas ahora matan en las alas.
  Lo valora Berto jugando.

## Siguiente paso
Berto lo prueba (laboratorio → General → "Mostrar zonas de colisión") y decide si se une a `main`.
