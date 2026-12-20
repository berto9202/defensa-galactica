# Tarea: Barra táctil que llegue a los extremos

**Estado:** hecha
**Carril:** tarea
**Rama:** barra-tactil
**Fecha:** 2026-12-20

## Objetivo
Que en el móvil la nave llegue cómodamente a la izquierda (y a la derecha) del todo con la barra.

Causa: el dedo se medía sobre todo el ancho de la barra, así que había que tocar el borde exacto (redondeado y
pegado al borde del móvil). Berto eligió la opción A: el dedo marca el centro del mando y los últimos 38 px de
cada lado (medio mando) cuentan como "a tope". Vale igual para juego y laboratorio (`src/core/input.js`).

## Checklist
- [x] `tset` y `placeKnob` usan el mismo margen (`TRK_KNOB_HALF = 38`). Prueba: `probar.mjs` toca la barra a 20 px
      de cada borde y en el centro (con el cálculo viejo, a 20 px del borde izquierdo daba 39 en vez de 18).
- [x] `node tools/probar.mjs` en verde

## Pruebas
```
  ✔ barra: a 20 px del borde la nave va a tope a cada lado y en el centro va al centro (18 · 240 · 462)
  ...
✔ Todo correcto
```
Si se siente cómoda en el móvil lo decide Berto probándola.

## Fuera de alcance

## Siguiente paso
Unida a `main` el 2026-12-20. Que Berto la pruebe en el móvil.
