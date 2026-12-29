---
name: cierre-sesion
description: Usar cuando Berto diga "cerramos", "lo dejamos aquí" o al terminar una tarea. Actualiza notas/progreso.md y notas/decisiones.md para que la próxima sesión continúe.
---

# Cierre de sesión

1. Revisa lo hecho: notas de `notas/tasks/` tocadas, `git status --short` y `git log main..HEAD --oneline`.
2. Ejecuta `node tools/probar.mjs`. Si no está en verde, dilo en el resumen y en `progreso.md`.
3. Reescribe `notas/progreso.md` siguiendo su formato. Máximo ~25 líneas:
   - Estado actual, en 2 a 4 puntos.
   - **Un** siguiente paso concreto.
   - Tareas abiertas con enlace a su nota y su rama (y a su tarjeta de Trello; su estado se mira allí, no se copia).
   - Dudas o bloqueos que necesitan a Berto (p. ej. ajustes de laboratorio pendientes).
4. Si se tomó alguna decisión que afecte al futuro, añádela al final de `notas/decisiones.md`.
5. Si creaste un artículo nuevo en `notas/`, añádelo a `notas/index.md`.
6. No marques como hecha ninguna tarea sin prueba pegada en su nota.
7. Haz commit de las notas en la rama actual y haz push sin preguntar (y de `main` si la uniste).
8. Termina con un resumen de 3 líneas: qué se hizo, qué queda y el siguiente paso.
