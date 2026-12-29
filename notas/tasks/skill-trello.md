# Tarea: skill para revisar Trello

**Estado:** hecha (Berto la prueba con la próxima tarjeta)
**Carril:** tarea (diseño hablado con Berto en el chat)
**Rama:** skill-trello
**Fecha:** 2026-12-29

## Objetivo
Que Berto lleve las tareas en su tablero y con "revisa Trello" avancen solas las que le tocan a Claude.

## Checklist
- [x] Skill `revisar-trello` con lo aprendido en la primera tarjeta
- [x] CLAUDE.md, README, cierre-sesion, plantillas, decisión y progreso
- [x] `node tools/probar.mjs` en verde
- [x] Cierre de la primera tarjeta siguiendo la skill

## Pruebas
```
node tools/probar.mjs → ✔ Todo correcto
```
Recorrido completo con la tarjeta "Mejorar entregas del laboratorio" (https://trello.com/c/cCoA4jLX): Pendiente spec → Spec
sin aprobar → comentario de Berto leído y aplicado → Spec aprobada → Probar lab → Finalizada → cerrada.
Sin probar todavía: *Lab aprobado* → juego, y una tarea pequeña directa.

## Fuera de alcance
- Lanzarlo de forma programada (con el plan de Berto, sin API de pago): cuando el flujo lleve un tiempo funcionando.

## Siguiente paso
Berto crea o mueve la siguiente tarjeta y dice "revisa Trello".
