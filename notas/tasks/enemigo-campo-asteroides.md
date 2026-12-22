# Enemigo: campo de asteroides

**Estado:** en el juego (Berto, 2026-12-22: "de momento está bien" con lo que vio en el laboratorio; aún no lo ha jugado. Rama borrada; si hay que retocar, rama nueva)
**Rama:** enemigo-campo-asteroides
**Fecha:** 2026-12-21

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** una fase sin enemigos en la que la nave atraviesa una lluvia de asteroides que caen desde
  arriba. Hay que aguantar hasta salir del campo, rompiendo las rocas que se pongan delante.
- **Cada campo es un enemigo más del juego**, con una sola oleada larga. Al acabar sale la ficha de final de nivel
  (con las reglas de siempre: tras la última oleada de un nivel, siempre) y se pasa al siguiente.
- **Tres tipos de campo** (variantes, como los tres tipos de murciélago):

  | Campo | Predominan | Pesos grande / mediano / pequeño | Rocas por minuto |
  |---|---|---|---|
  | 1 · Grava | pequeñas | 1 / 2 / 7 | 90 |
  | 2 · Pedregal | medianas | 1 / 6 / 3 | 60 |
  | 3 · Rocas gigantes | grandes | 6 / 3 / 1 | 35 |

  Menos rocas por minuto cuanto más grandes, porque cada grande acaba siendo 7 rocas al romperla del todo.
- **Orden del juego** (intercalados, Berto 2026-12-22):
  1 Murciélagos · 2 Grava · 3 Murciélagos que apuntan · 4 Pedregal · 5 Murciélagos que apuntan y se desplazan ·
  6 Rocas gigantes. El juego acaba ahí por ahora. Después vendrán un jefe final y más enemigos entre los campos.
- **Rocas:** las mismas de los asteroides (`src/enemies/asteroide.js`): tamaños, giro, se parten de un golpe, sueltan
  ficha a veces y matan al tocar la nave. Lo que cambia en el campo:
  - **Entran desde arriba**, casi en vertical: ángulo mínimo de entrada de 65° (las rocas sueltas usan 20°).
  - **Unas pocas entran por los laterales** (al empezar, un 10 %), con el mismo ángulo mínimo.
  - **Al romperse, los trozos no siguen el patrón del campo:** salen como los de cualquier roca suelta, con
    dirección y velocidad nuevas al azar y las reglas de las rocas sueltas (pueden irse casi en horizontal).
  - **Velocidades:** las mismas de las rocas sueltas (0,8 – 2).
  - **Fichas:** con tantas rocas, la probabilidad de soltar ficha es aparte y más baja (al empezar, 0,02).
  - En un campo no salen además las rocas sueltas de los niveles normales: solo las del campo.
  - **Las rocas sueltas de los demás niveles no cambian**: siguen entrando por toda la mitad superior.
- **Duración:** un campo dura un tiempo (al empezar, 90 s), siempre a la misma densidad. **No hay barra de progreso
  ni cuenta atrás**: no se sabe cuánto falta. Al acabar el tiempo dejan de entrar rocas y el campo termina cuando ya
  no queda ninguna en pantalla (rotas o salidas). Entonces sale "¡NIVEL SUPERADO!", la ficha y el nivel siguiente.
- **Cómo se gana:** aguantar hasta el final. No hace falta romper rocas, pero suman puntos, abren hueco y a veces
  sueltan ficha (esquivarlas todas sin romper ninguna sería muy difícil).
- **Disparo:** ninguno. Solo rocas, sin murciélagos.
- **Lo que hay que tocar del juego:**
  - Ahora una oleada acaba cuando no quedan enemigos. Un campo no tiene enemigos, así que cada enemigo dirá cuándo
    ha acabado su oleada. Los murciélagos, como hasta ahora.
  - En la parte de abajo de la pantalla, en vez de "OLEADA 1/1", sale el nombre del campo.
- **Al morir en un campo se empieza de cero** (Berto, 2026-12-22): es la regla de siempre (se repite la oleada en
  curso) y aquí la oleada es el campo entero. Hay que aguantar los 90 s seguidos. Los puntos vuelven a los del
  principio del campo.
- **Laboratorio:** fase "Campo de asteroides" en *Fases del juego*, con tres botones: Grava, Pedregal y Rocas
  gigantes. Al pulsar uno, el campo **empieza de cero**: pantalla vacía y tiempo a 0. En el laboratorio sí se ve el
  tiempo que lleva el campo (solo para probar; en el juego no). Tarjeta "Campo de asteroides" con estas barras
  (prefijo `CAMPO_`):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Duración del campo (s) | 90 | 20 – 240 |
  | Rocas por minuto de Grava / Pedregal / Rocas gigantes | 90 / 60 / 35 | 10 – 240 |
  | Pesos grande / mediano / pequeño de cada campo | ver la tabla de arriba | 0 – 10 cada uno |
  | Proporción que entra por los laterales | 0,1 | 0 – 1 |
  | Ángulo mínimo de entrada (grados) | 65 | 5 – 90 |
  | Probabilidad de soltar ficha | 0,02 | 0 – 0,5 |

  Las velocidades, el giro y el ángulo de los trozos salen de la tarjeta de los asteroides sueltos (son las mismas rocas).
- **Riesgos:**
  - La nave solo se mueve en horizontal: con demasiada densidad o rocas grandes juntas puede no haber hueco.
    Las que caen casi en vertical se leen bien; la densidad la ajustas tú.
  - En Rocas gigantes, al romperlas, la pantalla se llena de trozos que salen hacia los lados.
  - 90 s sin saber cuánto falta pueden hacerse largos: lo decides tú jugando.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - En cada campo predomina su tamaño (contando las rocas que entran).
  - Las que entran: como mucho la proporción marcada por los laterales (con margen) y todas con al menos el ángulo
    de entrada. Los trozos: con el ángulo de las rocas sueltas, y alguno por debajo del de entrada.
  - El campo no acaba antes de su tiempo ni con rocas en pantalla, y acaba en cuanto se vacía después.
  - Morir en un campo lo empieza de cero (tiempo a 0, pantalla vacía).
  - En el campo no salen murciélagos ni rocas sueltas; en el juego no se ve el tiempo.
  - El orden de los niveles es el de arriba y los murciélagos siguen acabando su oleada como antes.
  - El bot pasa los tres campos y todos los niveles siendo invulnerable. Apunto cuántas rocas rompe y cuánto tarda.
  - La fase solo enseña su tarjeta y copia sus valores; elegir un campo lo empieza de cero.
  Si se puede pasar sin ser invulnerable y si es divertido lo decides tú jugando.
- **Aprobada:** ☑ 2026-12-22 (al morir, el campo empieza de cero)

## Checklist
- [x] Cada enemigo dice cuándo acaba su oleada; los murciélagos, igual que antes (pruebas del bot en verde)
- [x] `src/enemies/campo.js` con `CAMPO_DEFAULTS`, registrado en `src/enemies/index.js`; los trozos usan las reglas
      de las rocas sueltas (`astAparecer` acepta la entrada del campo; los trozos heredan origen y ficha)
- [x] Fase "Campo de asteroides" y tarjeta en el laboratorio; las barras arrancan con los `CAMPO_DEFAULTS`
- [x] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba (las del juego, en la entrega 3)
- [x] Berto pega los ajustes y pasan a `CAMPO_DEFAULTS`
- [x] `src/levels.js` con el orden intercalado; el bot pasa todos los niveles
- [x] `node tools/probar.mjs --capturas` en verde al final (captura `juego-campo.png` mirada)

## Ajustes de Berto
2026-12-22 (primera vuelta):
```
Ajustes del laboratorio (Campo de asteroides): {"fase":"campo","cdur":90,"crate1":240,"crate2":240,"crate3":240,"cg1":1,"cm1":2,"cp1":7,"cg2":1,"cm2":6,"cp2":3,"cg3":6,"cm3":3,"cp3":1,"clat":0.1,"cang":65,"cficha":0.02,"comunesCambiados":{"lentos":"Nada","rapidos":"Central"}}
```
- Pasan a `CAMPO_DEFAULTS`: rocas por minuto 240 en los tres campos (lo demás ya coincidía). La barra llegaba a 240
  (el máximo); ahora llega a 400.
- `lentos`/`rapidos` es el disparo elegido en el laboratorio: no es un valor del juego (allí lo marcan las fichas).
- Berto: "la idea es que entras tú en el campo de asteroides, no que te viene a ti". Las rocas que entran en el campo
  tienen velocidad propia y lenta (`cvmin` 0,3 – `cvmax` 0,7, barras nuevas); al partirse, los trozos siguen como
  antes (velocidades y ángulo de las rocas sueltas). Prueba nueva: entran despacio y los trozos usan las velocidades
  de las sueltas.
  ```
  ✔ campo de asteroides: predomina el tamaño de cada campo (grandes/medianas/pequeñas: Grava 87/191/722, Pedregal 97/594/309, Gigantes 608/289/103), entran despacio desde arriba con su ángulo y pocas por los lados, los trozos siguen las reglas (ángulo y velocidad) de las rocas sueltas, ficha propia, no acaba antes de tiempo ni con rocas (campo de 20 s: acabó a los 54.6 s), sin murciélagos ni rocas sueltas, y elegir o morir lo empieza de cero
  ✔ Todo correcto
  ```
  Consecuencias: con rocas lentas, las mismas rocas por minuto llenan mucho más la pantalla (captura de Grava a los
  15 s: 57 rocas), y al acabar el tiempo la pantalla tarda hasta ~35 s más en vaciarse (una roca a 0,3 cruza en ~35 s).

2026-12-22 (segunda vuelta, la que entra en el juego):
```
Ajustes del laboratorio (Campo de asteroides): {"fase":"campo","cdur":60,"crate1":200,"crate2":200,"crate3":200,"cg1":1,"cm1":2,"cp1":10,"cg2":1,"cm2":7,"cp2":3,"cg3":6,"cm3":3,"cp3":1,"clat":0.1,"cvmin":0.5,"cvmax":0.7,"cang":65,"cficha":0.02,"comunesCambiados":{"lentos":"Nada","rapidos":"Central"}}
```
Cambian: `cdur` 90 → 60, `crate1-3` 240 → 200, `cp1` 7 → 10, `cm2` 6 → 7, `cvmin` 0,3 → 0,5.

## Pruebas
Entrega 2 (laboratorio), 2026-12-22:
```
  ✔ escenario "campo": aparecen enemigos (máx 18) y todo se mueve con números válidos
  ✔ campo de asteroides: predomina el tamaño de cada campo (grandes/medianas/pequeñas: Grava 107/199/694, Pedregal 100/625/275, Gigantes 615/297/88), entran desde arriba con su ángulo y pocas por los lados, los trozos siguen las reglas de las rocas sueltas, ficha propia, no acaba antes de tiempo ni con rocas (campo de 20 s: acabó a los 32.4 s), sin murciélagos ni rocas sueltas, y elegir o morir lo empieza de cero
  ✔ fase "campo": solo se ven sus tarjetas (cCampo) y los comunes plegados
  ✔ fase "campo": copiar lleva sus valores y no los de otras fases
✔ Todo correcto
```
Capturas miradas: `lab-campo-grava.png` (muchas pequeñas y medianas cayendo casi en vertical) y
`lab-campo-gigantes.png` (pocas rocas, grandes). Arreglado de paso: con "ROCAS GIGANTES" el texto de arriba pisaba
"GOLPES"; las fichas del campo se ven abajo a la izquierda.
Nota: tras acabar el tiempo, el campo tarda unos segundos más en vaciarse (rocas lentas que aún caen).

Entrega 3 (juego), 2026-12-22:
```
  ✔ campo en el juego: orden intercalado (murciélagos y campos), sin murciélagos ni rocas sueltas, no acaba antes de tiempo, acaba al vaciarse con su ficha (Grava: 82 s) y morir lo empieza de cero
  ✔ nivel 1 (murcielago v1), oleada 1: el bot la limpia en 9.6 s · máx 11 balas enemigas · 14 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 2: el bot la limpia en 8.5 s · máx 3 balas enemigas · 6 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 3: el bot la limpia en 30.0 s · máx 12 balas enemigas · 79 bombas, 0 dirigidas
  ✔ nivel 2 (campo v1), oleada 1: el bot la limpia en 81.3 s · máx 58 rocas en pantalla · rompió 126 · cogió 1 ficha
  ✔ nivel 3 (murcielago v2), oleada 1: el bot la limpia en 9.2 s · máx 10 balas enemigas · 15 bombas, 2 dirigidas
  ✔ nivel 3 (murcielago v2), oleada 2: el bot la limpia en 8.3 s · máx 6 balas enemigas · 6 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v2), oleada 3: el bot la limpia en 48.6 s · máx 17 balas enemigas · 102 bombas, 30 dirigidas
  ✔ nivel 4 (campo v2), oleada 1: el bot la limpia en 80.2 s · máx 54 rocas en pantalla · rompió 150 · cogió 2 fichas
  ✔ nivel 5 (murcielago v3), oleada 1: el bot la limpia en 10.2 s · máx 5 balas enemigas · 9 bombas, 2 dirigidas
  ✔ nivel 5 (murcielago v3), oleada 2: el bot la limpia en 7.7 s · máx 4 balas enemigas · 8 bombas, 1 dirigidas
  ✔ nivel 5 (murcielago v3), oleada 3: el bot la limpia en 18.9 s · máx 13 balas enemigas · 38 bombas, 5 dirigidas
  ✔ nivel 6 (campo v3), oleada 1: el bot la limpia en 82.0 s · máx 69 rocas en pantalla · rompió 188 · cogió 1 ficha
  ✔ al acabar la última oleada sale la pantalla de victoria
✔ Todo correcto
```
Notas de la entrega 3:
- Un campo dura sus 60 s y luego ~20 s más hasta que se vacía la pantalla (el bot: 80-82 s por campo).
- En un campo, abajo sale "NIVEL n · GRAVA" (o el que sea) en vez de la oleada; no se enseña el tiempo.
- El menú del juego habla de murciélagos y campos de asteroides.
- El bot es invulnerable y en los campos se pone bajo la roca más baja y dispara: si se puede pasar sin
  ser invulnerable lo decide Berto jugando.

## Fuera de alcance
- Mezclar campo y murciélagos en la misma fase.
- Jefe final y enemigos nuevos entre los campos (plan de Berto, specs aparte).
- Campos de minas y de almacenaje (specs aparte).

## Siguiente paso
Ninguno. Si al jugar quiere retocar algo, rama nueva.
