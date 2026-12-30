# Progreso

<!-- Lo reescribe la skill cierre-sesion. Corto: se lee al empezar cada sesión. -->

**Última sesión:** 2026-12-30

## Estado
- Juego con 7 niveles: murciélagos y campos de asteroides intercalados y el Núcleo como jefe final.
- Laboratorios en `docs/lab/`: portada, inicial, lluvia de ideas (22 enemigos) y uno propio por enemigo (`src/labs.js`).
- Las tareas se llevan en Trello: "revisa Trello" usa la skill `revisar-trello`. Todo en `main` y en verde.

## Siguiente paso
- Berto prueba la variante 3 de los Zigzagueantes con las esperas del pico y decide si hay una cuarta. Con la tarjeta en
  *Lab aprobado*, pasan al juego.
- Berto prueba los 22 enemigos del laboratorio de ideas (`docs/lab/ideas.html`) y elige cuáles pasan al juego, con sus
  ajustes. Cada elegido entra con la skill `nuevo-enemigo` (ficha corta: ya está probado).

## Tareas abiertas
- [Laboratorio de ideas](tasks/laboratorio-ideas.md) (rama `laboratorio-ideas`): hecho, 22 enemigos en `docs/lab/ideas.html`; Berto los prueba y elige.
- [Zigzagueantes](tasks/enemigo-zigzag.md) (rama `enemigo-zigzag`, [tarjeta](https://trello.com/c/G4ZZAUuZ)): 3 variantes en `/lab/enemigo-zigzag`, con los ajustes de Berto puestos.

## Planes
- Unos 20 enemigos más (cada uno en `src/enemies/`), fases distintas. El jefe final ya está (nivel 7); Berto quizá lo
  cambie o añada más jefes.
- Orden pensado por Berto: murciélagos y campos intercalados (Murciélagos 1, Grava, Murciélagos 2, Pedregal,
  Murciélagos 3, Rocas gigantes), luego un jefe final y más enemigos con versiones distintas entre los campos.
  No tienen por qué ser coherentes entre sí, pero cada uno con un comportamiento propio reconocible.
- Ideas de Berto en `ideas.md`: piedras (asteroides de 3 tamaños que se parten y a veces sueltan fichas) y fases
  "Campos de …" (asteroides, minas o almacenaje con contenedores que forman laberinto).
- Puede que se rehaga parte del laboratorio cuando el juego crezca (p. ej. quitar las pruebas de disparo).

## Bloqueos o dudas para Berto
- Ninguna.
