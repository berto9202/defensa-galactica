# Progreso

<!-- Lo reescribe la skill cierre-sesion. Corto: se lee al empezar cada sesión. -->

**Última sesión:** 2026-12-19

## Estado
- Juego con 3 niveles de murciélagos (variantes 1, 2 y 3, 3 oleadas cada uno) y laboratorio con 5 escenarios.
- Arnés de trabajo en `main`: `notas/`, skills en `.claude/skills/` y `tools/probar.mjs` (en verde).
- Colisiones con la nave según la forma del dibujo, iguales en juego y laboratorio; casilla
  "Mostrar zonas de colisión" en el laboratorio (`tasks/colisiones-nave.md`, en `main`).

## Siguiente paso
- Elegir el próximo enemigo y escribir su ficha con la skill `nuevo-enemigo`.

## Tareas abiertas
- `tasks/barra-tactil.md`: la barra llega a los extremos (en `main`; falta que Berto la pruebe en el móvil).
- `tasks/fichas-disparo.md`: fichas para mejorar y anclar el disparo, hecha y en `main` (juego y laboratorio); rama borrada.
- `tasks/ficha-sin-menu.md`: coger una ficha ya no abre el menú (hecha en la rama `ficha-sin-menu`; falta subirla).

## Planes
- Unos 20 enemigos más (cada uno en `src/enemies/`), fases distintas y un enemigo final.
  No tienen por qué ser coherentes entre sí, pero cada uno con un comportamiento propio reconocible.

## Bloqueos o dudas para Berto
- Jugar con las fichas: ¿la probabilidad (0,35), la velocidad de caída (1,4) y los precios (1 y 2) están bien?
- Jugar con las colisiones nuevas: ¿la dificultad sigue bien ahora que las alas reciben golpes?
