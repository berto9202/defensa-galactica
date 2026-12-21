---
name: nueva-tarea
description: Usar antes de empezar cualquier cambio de código o contenido que no sea un enemigo o nivel nuevo (para eso, nuevo-enemigo). Crea la nota en notas/tasks/, la rama y decide si hace falta spec.
---

# Nueva tarea

1. Elige un slug corto en kebab-case. Copia `notas/tasks/_plantilla.md` a `notas/tasks/<slug>.md`.
2. Crea la rama desde `main` actualizado: `git switch main && git pull && git switch -c <slug>`.
3. Escribe el objetivo en una frase.
4. Decide el carril:
   - **spec** si es una mecánica nueva, una fase, cambia una regla de `notas/decisiones.md`
     o toca más de 3 ficheros.
   - **tarea** en cualquier otro caso.
5. En carril spec: rellena la sección *Spec*, haz commit y push de la rama (`git push -u origin <slug>`) para que
   Berto la lea en GitHub, enséñasela y **para** hasta que la apruebe.
   Si la mecánica se puede probar con barras, la primera entrega es el escenario del laboratorio.
6. Escribe un checklist de 2 a 6 pasos. Cada paso lleva la prueba que lo demostrará.
7. Añade la tarea a "Tareas abiertas" en `notas/progreso.md`.
8. Implementa paso a paso. Tras cada commit, push de la rama sin preguntar. Marca cada casilla solo después de pegar la prueba (skill `verificar`).
9. Al terminar cada entrega: commit en la rama (incluido `docs/`) y únela a `main` sin preguntar
   (`git switch main && git merge --no-ff <slug> && git push origin main && git switch <slug>`).
   La rama sigue viva para los ajustes; cuando Berto valide el resultado, bórrala aquí y en GitHub
   (`git branch -d <slug> && git push origin --delete <slug>`).
