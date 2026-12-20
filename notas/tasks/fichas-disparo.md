# Tarea: Fichas para mejorar y anclar el disparo

**Estado:** en curso (entrega 1: laboratorio)
**Carril:** spec
**Rama:** fichas-disparo
**Fecha:** 2026-12-20

## Objetivo
Que el disparo deje de ser fijo: entre oleadas caen fichas desde arriba; con ellas compras disparos y la combinación
de lento + rápido, y anclas lo que no quieres perder al morir. Cogerlas tiene riesgo porque caen mientras empieza
la oleada siguiente.

## Spec (espera la aprobación de Berto antes de escribir código)

### Las fichas
- **Cuándo caen:** al limpiar una oleada puede caer una (probabilidad ajustable). Al acabar la última oleada de un
  nivel cae siempre. Tras la última oleada del juego no cae ninguna.
- **Cómo caen:** aparecen arriba en una x al azar (lejos de los bordes) y bajan a velocidad constante. Salen justo al
  limpiar la oleada, así que llegan a tu altura mientras entra la siguiente: ahí está el riesgo.
- **Cómo se cogen:** tocándola con la nave (píxel con píxel, como las colisiones de la nave). Si llega abajo, se pierde.
  Tus balas y las enemigas la atraviesan.
- **Dibujo:** propio, una moneda pequeña que gira y brilla. Contador de fichas en el marcador.

### Lo que se compra
Hay 9 mejoras. Cada una puede estar **bloqueada**, **comprada** o **anclada**:

| Mejora | Qué da | Para comprarla | Para anclarla |
|---|---|---|---|
| Lento 1 · 2 · 3 | hasta 1 · 2 · 3 balas lentas | Lento anterior comprado (Lento 1 viene anclado) | Lento anterior anclado |
| Rápido 1 · 2 · 3 | hasta 1 · 2 · 3 balas rápidas | Rápido anterior comprado | Rápido anterior anclado |
| Combinado 1 · 2 · 3 | disparar lentas y rápidas a la vez, sin pasar de ese número en ninguna de las dos | Lento N y Rápido N comprados, y el Combinado anterior | Combinado anterior anclado |

- **Precios:** comprar 1 ficha; anclar 2 fichas.
- Como para anclar hace falta tener anclado lo de debajo, lo anclado siempre es una escalera sin huecos.
- **Combinaciones mezcladas:** se permiten. Con Combinado 2 puedes disparar 2 lentas + 1 rápida, 1 + 2 o 2 + 2
  (si tienes esos disparos). Con Lento 3 y Rápido 1 no puedes combinarlos hasta comprar Combinado 3, que exige
  tener Lento 3 **y** Rápido 3.
- **Elegir disparo:** en cualquier momento eliges cuántas balas lentas (0-3) y cuántas rápidas (0-3) disparas, sin
  gastar nada, dentro de lo que tengas: por ejemplo, pasar de 3 rápidas a 1 en plena pelea. Para usar las dos a la
  vez hace falta el Combinado que cubra el número mayor.
- El cupo sigue siendo el de ahora: 2 ráfagas en pantalla por tipo.

### Al morir
- Pierdes todo lo que no está anclado y todas las fichas guardadas (también la que estuviera cayendo).
- Pasas al **mejor disparo que tengas anclado**: el que más balas suma; si empatan, el que más balas rápidas lleva.

Ejemplo de Berto: tengo anclados Lento 1, Rápido 1, Combinado 1 y Rápido 2, y comprados sin anclar Lento 2 y
Rápido 3. Muero → me quedan Lento 1, Rápido 1, Combinado 1 y Rápido 2, y 0 fichas. Empatan "1 lenta + 1 rápida" y
"2 rápidas" (2 balas cada uno): gana el que lleva más rápidas, así que sigo con 2 rápidas.

### El menú de fichas
- Se abre solo al coger una ficha, con el juego en pausa. También desde la pausa (tecla P) y con un botón pequeño
  **FICHAS** junto al marcador (en el móvil no hay otra forma de pausar).
- Arriba, dos selectores para el disparo: **Lentas 0 1 2 3** y **Rápidas 0 1 2 3** (lo que no puedes usar, apagado).
- Debajo, las 9 mejoras con su estado y los botones Comprar (1) y Anclar (2); los que no se pueden usar, apagados.

### Entregas
1. **Laboratorio:** escenario "Fichas" con murciélagos, el menú, y barras para: probabilidad de caída por oleada,
   velocidad de caída, precio de comprar y precio de anclar. Botones de prueba "Dar ficha" y "Morir". Berto lo ajusta
   y pega "Ajustes del laboratorio".
2. **Juego:** con esos valores en `FICHA_DEFAULTS`. Sustituye al disparo fijo (`PLAYER_PATTERN`).

- **Qué cambia en el juego:** el disparo ya no es fijo; aparecen las fichas, el menú y el botón FICHAS.
- **Qué debe respetar:** cambia la regla "el disparo del juego es fijo" de `notas/decisiones.md` (se añade una decisión
  nueva). Módulo nuevo `src/core/fichas.js` con prefijo `FICHA_` y sus valores en `FICHA_DEFAULTS`. Dibujo propio.
- **Cómo se comprueba (bot):** cae ficha siempre al final de cada nivel y nunca tras la última oleada; cogerla suma 1
  y abre el menú en pausa; si no se coge, se pierde; no se puede comprar sin el requisito ni sin fichas; anclar cuesta
  2; al morir se cumple el ejemplo de arriba; el disparo elegido es el que sale; el bot sigue limpiando todas las oleadas.
- **Lo que decide Berto jugando:** probabilidad, velocidad de caída y precios; si el riesgo de cogerla está bien.
- **Aprobada:** ☑ 2026-12-20 (incluidas las dos reglas propuestas: desempate por más rápidas; anclar un Combinado solo pide el Combinado anterior anclado)

### Dudas resueltas (2026-12-20)
- Combinaciones mezcladas sí, limitadas por el Combinado comprado del número mayor.
- Comprar y anclar van por orden (Lento 2 pide Lento 1; anclar Rápido 2 pide Rápido 1 anclado; igual los Combinados).
- Al morir, al mejor disparo anclado.

## Checklist
**Entrega 1 · laboratorio**
- [x] `src/core/fichas.js`: estado, comprar, anclar, elegir disparo, morir, caída y dibujo de la ficha, y el menú
      (HTML) común a juego y laboratorio. Prueba: `probar.mjs` repasa las reglas (requisitos, precios, ejemplo de Berto).
- [x] Escenario "Fichas" en el laboratorio: murciélagos encadenados, ficha al limpiar oleada (siempre tras la 3),
      menú en pausa al cogerla, botón FICHAS sobre la pantalla, barras y botones "Dar ficha" / "Soltar ficha".
      Prueba: `probar.mjs` (cae tras la oleada 3, cogerla suma y abre el menú en pausa, si cae al fondo se pierde,
      el disparo elegido es el que sale, el menú compra al tocarlo) + captura revisada.
- [x] `node tools/probar.mjs` en verde
- [ ] Berto ajusta y pega "Ajustes del laboratorio".

**Entrega 2 · juego** (después de los ajustes)
- [ ] Valores en `FICHA_DEFAULTS`, fichas en el juego en lugar de `PLAYER_PATTERN`, botón FICHAS, decisión en `notas/decisiones.md`.
- [ ] `node tools/probar.mjs` en verde

## Pruebas
Entrega 1 (laboratorio), `node tools/probar.mjs`:
```
  ✔ sin errores en la consola
  ✔ fichas: requisitos y precios de comprar y anclar, combinaciones y elección de disparo
  ✔ fichas: el ejemplo de Berto al morir ({"L":[2,1,0],"R":[2,2,1],"C":[2,0,0]} fichas 3 disparo 0+3 → {"L":[2,0,0],"R":[2,2,0],"C":[2,0,0]} fichas 0 disparo 0+2)
  ✔ fichas: sale el disparo elegido (0 lentas y 2 rápidas)
  ✔ fichas: caen al limpiar oleada (siempre tras la 3), se pierden si llegan al fondo y cogerlas abre el menú en pausa
  ✔ escenario "fichas": aparecen enemigos (máx 12) y todo se mueve con números válidos
  ✔ escenario "fichas": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ sin errores en la consola
✔ Todo correcto
```
- Comprobado que la prueba vigila: quitando la regla "anclar pide lo de debajo anclado", falla
  (`anclaEscalon, anclaR2, ejemplo`). Restaurada.
- Capturas revisadas (`lab-fichas-cae`, `lab-fichas-menu` y en móvil Pixel 5): el primer menú de 9 filas se salía
  de la pantalla y el foco lo desplazaba; se rehízo como tabla 3×3 y ahora cabe entero en el móvil sin desplazar.

## Fuera de alcance
- La ficha gira (se estrecha al dibujarla) pero su colisión usa siempre la moneda entera.

## Siguiente paso
Entrega 1 unida a `main` el 2026-12-20 (la rama sigue abierta). Berto prueba el escenario "Fichas" del laboratorio, ajusta las barras y pega "Ajustes del laboratorio". Luego, entrega 2 (juego).
