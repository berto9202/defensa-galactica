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
1. `src/ideas/<nombre>.js` con un prefijo propio (`<PREFIJO>_DEFAULTS`) y su ficha `IDEA_<NOMBRE>`: barras, oleadas y
   dibujos, como dice `src/ideas/comun.js` (modelo: `zigzag.js`). Si ya estaba en la lluvia de ideas, usa ese módulo.
2. Su laboratorio propio: una línea en `src/labs.js` con `estado: 'probar'`. El build genera `docs/lab/enemigo-<nombre>.html`
   y su cuadrado en la portada, y `tools/probar.mjs` lo prueba solo. No se añade al laboratorio inicial.
3. Si el enemigo trae una regla medible nueva (p. ej. "nunca baja de la línea X"), añádela a `tools/probar.mjs`.
4. `node tools/probar.mjs --capturas` en verde. Mira las capturas del escenario tú mismo y describe lo que ves.
5. Commit, une a `main` y haz push de los dos sin preguntar. Comprueba que
   `https://berto9202.github.io/defensa-galactica/lab/enemigo-<nombre>` responde antes de dar el enlace. Dile a Berto qué barras probar primero y qué buscar.

## 3. Al juego
1. Cuando Berto pegue sus ajustes: pásalos a `<PREFIJO>_DEFAULTS` (pega el texto en la nota, en "Ajustes de Berto").
2. Pasa el módulo a `src/enemies/<nombre>.js` y regístralo en `src/enemies/index.js`, sin dejar copia en `src/ideas/`
   (actualiza su ruta en `src/ideas/index.js` y en `src/labs.js`, con `estado: 'juego'`). El laboratorio se conserva.
3. Añade sus niveles a `src/levels.js` y, si hace falta, el texto del menú.
4. `node tools/probar.mjs` en verde: las barras arrancan con los nuevos valores y el bot limpia sus oleadas.
   Apunta en la nota cuánto tarda el bot y cuántas balas hay como máximo, para comparar con otros niveles.
5. Commit, une a `main` y haz push sin preguntar. Cuando Berto valide el enemigo en el juego, borra la rama aquí y en GitHub.
