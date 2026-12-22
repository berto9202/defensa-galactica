# Progreso

<!-- Lo reescribe la skill cierre-sesion. Corto: se lee al empezar cada sesión. -->

**Última sesión:** 2026-12-21

## Estado
- Juego con 3 niveles de murciélagos (3 oleadas cada uno) y disparo con fichas. Las fichas se quedan como están.
- Laboratorio por fases: arriba se elige la fase (se recuerda la última), solo se ven sus tarjetas y "Copiar ajustes"
  copia solo esa fase y los comunes cambiados. Cada fase dice sus tarjetas en `SC` (`src/lab/main.js`).
- Los dibujos (nave, enemigos, fichas) se repintan al volver a la pestaña y la colisión ya no depende de sus píxeles.
- Todo en `main` y en GitHub, validado por Berto. `tools/probar.mjs` en verde. Git: se une a `main` y se hace push
  sin preguntar.

## Siguiente paso
- Elegir el próximo enemigo o fase (ideas en `ideas.md`: piedras/asteroides o "Campos de …") y escribir su ficha
  con la skill `nuevo-enemigo`. Su fase entra en el laboratorio en el grupo "Fases del juego".

## Tareas abiertas
- [Campo de asteroides](tasks/enemigo-campo-asteroides.md) (rama `enemigo-campo-asteroides`): ya en el juego (orden intercalado, 6 niveles); falta que Berto lo valide jugando.

## Planes
- Unos 20 enemigos más (cada uno en `src/enemies/`), fases distintas y un enemigo final.
- Orden pensado por Berto: murciélagos y campos intercalados (Murciélagos 1, Grava, Murciélagos 2, Pedregal,
  Murciélagos 3, Rocas gigantes), luego un jefe final y más enemigos con versiones distintas entre los campos.
  No tienen por qué ser coherentes entre sí, pero cada uno con un comportamiento propio reconocible.
- Ideas de Berto en `ideas.md`: piedras (asteroides de 3 tamaños que se parten y a veces sueltan fichas) y fases
  "Campos de …" (asteroides, minas o almacenaje con contenedores que forman laberinto).
- Puede que se rehaga parte del laboratorio cuando el juego crezca (p. ej. quitar las pruebas de disparo).

## Bloqueos o dudas para Berto
- Ninguna.
