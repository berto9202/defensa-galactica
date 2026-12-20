# Tarea: Fichas para mejorar y anclar el disparo

**Estado:** abierta (spec pendiente de aprobación)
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
Cada disparo es una opción que puede estar **bloqueada**, **comprada** o **anclada**:

| Opción | Disparo | Para comprarla necesitas |
|---|---|---|
| Lento 1 · 2 · 3 | 1 central · 2 laterales · los 3 (balas lentas) | el Lento anterior (Lento 1 lo tienes anclado de salida) |
| Rápido 1 · 2 · 3 | igual, con balas rápidas | el Rápido anterior |
| Combinado N-N | Lento N + Rápido N a la vez | tener Lento N y Rápido N |

- **Precios:** comprar 1 ficha; anclar 2 fichas. Una opción comprada se puede anclar cuando quieras.
- **Elegir disparo:** usas una sola opción a la vez y puedes elegir **cualquiera de las que tengas** (compradas o
  ancladas) sin gastar nada, por ejemplo pasar de Rápido 3 a Rápido 1 en plena pelea.
- El cupo sigue siendo el de ahora: 2 ráfagas en pantalla por tipo.

### Al morir
- Pierdes todo lo que no está anclado y todas las fichas guardadas (también la que estuviera cayendo).
- Lo anclado sigue disponible para elegir aunque se haya perdido lo de debajo (si tenías Rápido 2 anclado y Rápido 1
  no, conservas Rápido 2). Los requisitos solo cuentan en el momento de comprar.
- Si el disparo que llevabas se ha perdido, vuelves a Lento 1. *(propuesta)*

Ejemplo de Berto: tengo anclados Lento 1, Rápido 1, Combinado 1-1 y Rápido 2, y comprados sin anclar Lento 2 y
Rápido 3. Muero → me quedan Lento 1, Rápido 1, Combinado 1-1 y Rápido 2, y 0 fichas.

### El menú de fichas
- Se abre solo al coger una ficha, con el juego en pausa. También desde la pausa (tecla P) y con un botón pequeño
  **FICHAS** junto al marcador (en el móvil no hay otra forma de pausar).
- Muestra cada opción con su estado y lo que cuesta comprarla o anclarla; las que no se pueden comprar aparecen
  apagadas. Al tocar una que ya tienes, pasa a ser tu disparo.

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
- **Aprobada:** ☐

### Dudas abiertas
1. **Combinaciones mezcladas:** ¿solo existen 1-1, 2-2 y 3-3, o también por ejemplo 3 lentos + 1 rápido?
2. **Requisito escalonado:** ¿para comprar Lento 2 hace falta tener Lento 1 (y Rápido 1 para Rápido 2)? Propuesta: sí.
3. **Al morir con el disparo perdido:** ¿vuelves a Lento 1, o al mejor que tengas anclado?

## Checklist
<!-- Se escribe al aprobar la spec. -->

## Pruebas

## Fuera de alcance

## Siguiente paso
Que Berto responda las dudas abiertas y apruebe la spec.
