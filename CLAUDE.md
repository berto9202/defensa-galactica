# CLAUDE.md

<!-- Se carga en cada turno. Mantenlo corto: apunta, no contiene. Máximo ~60 líneas. -->

## Proyecto
**Qué es:** matamarcianos en el navegador. Berto lo diseña probando mecánicas en el laboratorio;
su padre lo juega en Windows con doble clic. Todo en español: textos, comentarios y commits.
**Stack:** JavaScript sin dependencias. `tools/build.mjs` junta `src/` + `pages/` en `docs/` (GitHub Pages).
**Comandos:** build `node tools/build.mjs` · pruebas `node tools/probar.mjs [--capturas]`

**Vocabulario** (nivel, fase, variante, oleada, ronda de eliminación…): @notas/lenguaje.md

## Al empezar una sesión
1. Lee `notas/progreso.md` (dónde lo dejamos y siguiente paso).
2. Consulta `notas/index.md` y lee solo lo del área que vas a tocar. `notas/decisiones.md` antes de diseñar.

## Antes de actuar, elige un carril y dilo en una línea
- **Responder**: pide información (explicar, comparar, revisar). No escribas nada.
- **Tarea**: cambio pequeño. Skill `nueva-tarea`: nota en `notas/tasks/<slug>.md`.
- **Spec**: enemigo o nivel nuevos, mecánica nueva o más de 3 ficheros. Skill `nuevo-enemigo`
  (o `nueva-tarea` en carril spec). Escribe la ficha y **espera la aprobación de Berto** antes de programar.
Si dudas entre carriles, pregunta una vez y quédate en Responder.

## Trello
El estado de las tareas vive en el tablero "Defensa galáctica dev". Cuando Berto diga "revisa Trello", usa la skill
`revisar-trello`. En una tarea con tarjeta, **la aprobación es que Berto la mueva** de columna. Lee siempre sus
comentarios antes de seguir con ella. Lo que Berto pida en el chat se hace igual, sin tarjeta.

## Flujo de una mecánica
Spec aprobada → laboratorio propio del enemigo (`/lab/enemigo-<nombre>`, una línea en `src/labs.js`) → Berto ajusta y pega "Ajustes del laboratorio"
→ esos valores pasan a los `*_DEFAULTS` del módulo (única fuente de verdad) → entra en `src/levels.js`.

## Reglas
- **Hecho = comprobado.** Cada cambio termina con `node tools/probar.mjs` en verde (skill `verificar`).
  Sin la salida pegada en la nota, la tarea sigue abierta. Nunca entregues con el build roto.
- Lo que no se puede probar con el bot (si "se siente bien") lo decide Berto en el laboratorio: dilo así.
- Haz solo lo que pide la nota. Lo que descubras de más va a "Fuera de alcance".
- Una decisión que afecte al futuro va al final de `notas/decisiones.md` (fecha, decisión, porqué).
- Git: una rama por tarea (`enemigo-<nombre>`, `nivel-<n>`…) creada desde `main`. Commit también de `docs/`.
  Cada entrega con las pruebas en verde se une a `main` **sin preguntar**; la rama sigue viva para los ajustes y se
  borra (también en GitHub) cuando Berto valida el resultado. **Push sin preguntar** después de cada commit, de la
  rama y de `main`: Berto lee las fichas y las notas desde la app de GitHub. Pide permiso antes de borrar ficheros.

## Reglas del código (las comprueba tools/build.mjs)
- Módulos ES con imports de **una sola línea** y llaves: `import { a, b } from './x.js';`
- Exports con `export const/let/function/class`; nunca `export default` ni `export { }`.
- El build concatena todo en un ámbito: los nombres de primer nivel no se repiten entre módulos.
  Usa prefijos (`BAT_…`, `SHOT_…`).
- No edites `docs/` a mano: se regenera.
- Sin dependencias ni npm en el juego: los HTML se abren con doble clic y sin internet.
  (Playwright solo lo usa `tools/probar.mjs` y vive fuera del repo.)
- Cada enemigo nuevo va en `src/enemies/<nombre>.js`, registrado en `src/enemies/index.js`. Los que aún
  se prueban van en `src/ideas/<nombre>.js` y pasan a `src/enemies/` al aprobarse, sin dejar copia: su laboratorio usa ese módulo.
- Ganchos de prueba: `window.__dg` (juego), `window.__lab` (laboratorio) y `window.__ideas` (ideas y laboratorios propios). Si añades algo que el
  bot deba vigilar, amplíalos y añade la comprobación en `tools/probar.mjs`.
- Enemigos, niveles y arte originales: el juego toma el género, no copia personajes ni niveles de otros.

## Al cerrar
Cuando Berto diga "cerramos" (o al terminar una tarea), usa la skill `cierre-sesion`.
