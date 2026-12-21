# Progreso

<!-- Lo reescribe la skill cierre-sesion. Corto: se lee al empezar cada sesión. -->

**Última sesión:** 2026-12-20

## Estado
- Juego con 3 niveles de murciélagos (3 oleadas cada uno) y laboratorio con 6 escenarios (nuevo: "Fichas").
- Disparo con fichas (`src/core/fichas.js`): caen entre oleadas y sirven para comprar y anclar disparos. Coger una ficha
  no abre el menú; se abre con el botón FICHAS (bajo FUEGO), la tecla F o la pausa.
- Misma caja de impacto de las balas en juego y laboratorio (una por enemigo) y barra táctil que llega a los extremos.
- Todo en `main`, validado por Berto jugando. `tools/probar.mjs` en verde.

## Siguiente paso
- Elegir el próximo enemigo o fase (ideas en `ideas.md`: piedras/asteroides o "Campos de …") y escribir su ficha
  con la skill `nuevo-enemigo`.

## Tareas abiertas
- [Laboratorio por fases](tasks/laboratorio-fases.md) (rama `laboratorio-fases`): hecha y unida a `main`; falta que Berto la valide.
- [Sprites que desaparecen](tasks/sprites-desaparecen.md) (rama `sprites-desaparecen`): hecha y unida a `main`;
  falta que Berto confirme jugando que no vuelve a pasar.

## Planes
- Unos 20 enemigos más (cada uno en `src/enemies/`), fases distintas y un enemigo final.
  No tienen por qué ser coherentes entre sí, pero cada uno con un comportamiento propio reconocible.
- Ideas de Berto en `ideas.md`: piedras (asteroides de 3 tamaños que se parten y a veces sueltan fichas) y fases
  "Campos de …" (asteroides, minas o almacenaje con contenedores que forman laberinto).

## Bloqueos o dudas para Berto
- Ninguna. Las fichas se quedan como están: Berto descarta los extras ("+1 FICHA", invulnerabilidad al volver del
  menú) y, si quiere, retocará más adelante los números (`FICHA_DEFAULTS`).
