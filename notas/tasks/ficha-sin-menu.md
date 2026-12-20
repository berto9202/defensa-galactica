# Tarea: Coger una ficha no abre el menú

**Estado:** hecha
**Carril:** tarea (cambia una regla de la spec de fichas; la decide Berto)
**Rama:** ficha-sin-menu
**Fecha:** 2026-12-20

## Objetivo
Que coger una ficha no pare el juego: abrir el menú justo al cogerla rompía el ritmo y al volver te mataban.
La ficha suena y se suma al contador; el menú se abre con el botón FICHAS, la tecla F o la pausa.

## Checklist
- [x] Juego y laboratorio: `fichaPaso` ya no abre el menú. Prueba: `probar.mjs` coge una ficha y comprueba que el
      juego sigue (`st` = play, el reloj avanza) y que el menú solo se abre a mano y entonces para el juego.
- [x] Bot de oleadas: cuenta las fichas que coge sin cerrar ningún menú.
- [x] Decisión en `notas/decisiones.md`.
- [x] `node tools/probar.mjs` en verde

## Pruebas
```
  ✔ fichas en el juego: cae tras cada nivel y no al final, cogerla suma sin parar el juego, el menú para el juego, comprar cambia el disparo, botón FICHAS y pausa, morir pierde lo no anclado
  ✔ fichas: requisitos y precios de comprar y anclar, combinaciones y elección de disparo
  ✔ fichas: el ejemplo de Berto al morir ({"L":[2,1,0],"R":[2,2,1],"C":[2,0,0]} fichas 3 disparo 0+3 → {"L":[2,0,0],"R":[2,2,0],"C":[2,0,0]} fichas 0 disparo 0+2)
  ✔ fichas: sale el disparo elegido (0 lentas y 2 rápidas)
  ✔ fichas: caen al limpiar oleada (siempre tras la 3), se pierden si llegan al fondo, cogerlas no para el juego y el botón FICHAS abre el menú en pausa
✔ Todo correcto
```

## Fuera de alcance
- Un aviso en pantalla tipo "+1 FICHA" al cogerla (ahora solo suena y sube el contador). Si hace falta, lo decide Berto.
- Al cerrar el menú de fichas o la pausa no hay un momento de invulnerabilidad.

## Siguiente paso
Unida a `main` el 2026-12-20. Que Berto lo juegue.
