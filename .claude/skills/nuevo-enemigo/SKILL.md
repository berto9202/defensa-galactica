---
name: nuevo-enemigo
description: Usar cuando Berto pida un enemigo, un nivel o una fase nuevos, o cuando pegue "Ajustes del laboratorio" de uno en curso. Lleva el enemigo de la ficha al laboratorio y del laboratorio al juego.
---

# Nuevo enemigo

Tres entregas, cada una comprobada. No saltes a la siguiente sin el visto bueno de Berto.

## 1. Ficha
1. Lee `notas/decisiones.md` y los enemigos existentes en `src/enemies/` para no repetir comportamientos.
2. Copia `notas/tasks/_plantilla-enemigo.md` a `notas/tasks/enemigo-<nombre>.md` y rellena la ficha.
   Diseño original: puede usar ideas del género, pero no copia enemigos, sprites ni niveles de otros juegos.
3. Crea la rama `enemigo-<nombre>` desde `main` y añade la tarea a `notas/progreso.md`.
4. Commit y push de la rama (`git push -u origin enemigo-<nombre>`) para que Berto la lea en GitHub.
   Enseña la ficha y **para** hasta que Berto la apruebe (marca "Aprobada" con la fecha).

## 2. Laboratorio
1. `src/enemies/<nombre>.js` con un prefijo propio (`<PREFIJO>_DEFAULTS`, `<PREFIJO>_OPTIONS`, spawn y update),
   siguiendo el modelo de `murcielago.js`. Regístralo en `src/enemies/index.js`.
2. En el laboratorio: tarjeta con sus barras en `pages/laboratorio.html` (`<section class="card" id="c<Nombre>">`,
   ids = claves de `<PREFIJO>_DEFAULTS`) y su fase en `SC` de `src/lab/main.js` con `g: 'juego'` y `t: [sus tarjetas]`.
   "Copiar ajustes" copia solas las barras y casillas de esas tarjetas. Añade la fase a `TARJETAS_FASE` en `tools/probar.mjs`.
3. Si el enemigo trae una regla medible nueva (p. ej. "nunca baja de la línea X"), añádela a `tools/probar.mjs`.
4. `node tools/probar.mjs --capturas` en verde. Mira las capturas del escenario tú mismo y describe lo que ves.
5. Commit, une a `main` y haz push de los dos sin preguntar. Dile a Berto qué barras probar primero y qué buscar.

## 3. Al juego
1. Cuando Berto pegue sus ajustes: pásalos a `<PREFIJO>_DEFAULTS` (pega el texto en la nota, en "Ajustes de Berto").
2. Añade sus niveles a `src/levels.js` y, si hace falta, el texto del menú.
3. `node tools/probar.mjs` en verde: las barras arrancan con los nuevos valores y el bot limpia sus oleadas.
   Apunta en la nota cuánto tarda el bot y cuántas balas hay como máximo, para comparar con otros niveles.
4. Commit, une a `main` y haz push sin preguntar. Cuando Berto valide el enemigo en el juego, borra la rama aquí y en GitHub.
