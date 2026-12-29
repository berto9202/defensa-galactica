# Tarea: Portada del laboratorio y un laboratorio por enemigo

**Estado:** en curso (entregada, la prueba Berto)
**Carril:** spec
**Rama:** laboratorio-portada
**Fecha:** 2026-12-29
**Trello:** https://trello.com/c/cCoA4jLX

## Objetivo
Que cada enemigo nuevo tenga su propio laboratorio con su dirección, para que Berto lo abra desde el enlace de su
tarjeta de Trello y vea solo eso.

## Spec

### Qué verá Berto
1. **Portada** (`/lab/`): una página sin pantalla de juego, con cuadrados para elegir. Cada cuadrado lleva un dibujo,
   el nombre, una frase y su estado: *Para probar* o *En el juego*. Los pendientes de probar salen primero.
2. **Dos cuadrados fijos**, con lo que ya existe y sin cambios por dentro:
   - *Inicial* (`/lab/inicial`): el laboratorio de siempre, con todas sus fases.
   - *Lluvia de ideas* (`/lab/ideas`): los 22 enemigos.
3. **Un laboratorio por enemigo** (`/lab/enemigo-<nombre>`): la pantalla de juego, "Tu disparo" con Invencible, las
   oleadas, las barras de ese enemigo y "Copiar ajustes". Sin selector de enemigos ni nada de los demás.
4. En todos, un enlace **"← Todos los laboratorios"** que vuelve a la portada.

Ejemplo: `https://berto9202.github.io/defensa-galactica/lab/enemigo-zigzag`

### Decisiones propuestas
- **Nombre en vez de número** en la dirección (`enemigo-zigzag`, no `enemigo-44`): se reconoce al leerlo y coincide con
  la nota y la rama de la tarea.
- **Las direcciones de ahora siguen funcionando:** `laboratorio.html` e `ideas.html` llevan solas a su sitio nuevo.
- **Con doble clic también:** en el disco son ficheros `docs/lab/<nombre>.html` y los enlaces entre ellos llevan `.html`.
  En la web vale con y sin `.html`.
- **Primer laboratorio propio: los Zigzagueantes** (cambio de Berto en Trello: es más posible que acaben en el juego que
  la Ballena). Siguen también en la lluvia de ideas.

### Cómo encaja con Trello
- Spec aprobada → hago el laboratorio, lo uno a `main`, espero a que la dirección responda en la web y entonces pongo el
  enlace en la tarjeta y la muevo a *Pendiente lab*. Así el enlace nunca llega roto.
- Al pasar al juego, el cuadrado cambia a *En el juego* y su laboratorio se conserva para ajustes futuros.

### Cómo se hace por dentro
- Una lista única de laboratorios (`src/labs.js`) de la que salen los cuadrados y las páginas. Añadir un enemigo es
  añadir su módulo y una línea en la lista: `tools/build.mjs` genera su página.
- El motor de `src/ideas/main.js` pasa a ser común: con varios enemigos enseña el selector; con uno, no.
- Cada enemigo tiene un solo módulo con sus `*_DEFAULTS`. Su laboratorio y la lluvia de ideas usan ese mismo módulo, y
  al pasar al juego no se deja una copia aparte.
- Se actualizan `README.md`, `CLAUDE.md` y las skills `nuevo-enemigo` y `verificar`: un enemigo nuevo ya no se añade al
  laboratorio inicial, sino que estrena el suyo.

### Qué debe respetar
- Sin dependencias; las páginas se abren con doble clic y sin internet.
- El juego (`docs/index.html`) no cambia.
- La última fase del inicial y el último enemigo de la lluvia de ideas se siguen recordando.

### Cómo se comprueba
- **`tools/probar.mjs`:** la portada tiene un cuadrado por laboratorio y ningún enlace roto; cada laboratorio propio abre
  sin errores, solo tiene las barras de su enemigo, arrancan con sus `*_DEFAULTS` y sus oleadas acaban; las direcciones
  antiguas llegan a su sitio; siguen en verde las pruebas del inicial, de las ideas y del juego.
- **Berto:** si la portada se entiende y se ve bien, también en el móvil, y si el laboratorio de un solo enemigo le basta
  para decidir.

- **Aprobada:** ☑ 2026-12-29 (Trello, tarjeta movida a *Spec aprobada*)

## Checklist
- [x] Portada, *Inicial* e *Ideas* en `/lab/`, y las direcciones antiguas redirigen: pruebas de enlaces
- [x] Motor común y laboratorio propio de los Zigzagueantes: pruebas de barras y oleadas
- [x] README, CLAUDE.md, skills y decisión apuntada
- [x] `node tools/probar.mjs --capturas` en verde y capturas revisadas
- [x] Enlace publicado comprobado (200) y puesto en la tarjeta de Trello, movida a *Probar lab*

## Pruebas
`node tools/probar.mjs --capturas` (última parte; el juego, el inicial y las 22 ideas también en verde):
```
Portada y laboratorios propios (docs/lab/)
  ✔ un cuadrado por laboratorio y sin pantalla de juego (Zigzagueantes, Lluvia de ideas, Inicial)
  ✔ cada cuadrado tiene dibujo, nombre, frase y estado
  ✔ los que están por probar salen primero
  ✔ ningún enlace roto en la portada (4)
  ✔ portada sin errores en la consola
  ✔ todos los laboratorios vuelven a la portada
  ✔ la dirección antigua laboratorio.html lleva a lab/inicial.html
  ✔ la dirección antigua ideas.html lleva a lab/ideas.html
  ✔ enemigo-zigzag: solo sale Zigzagueantes, con sus barras y sin selector
  ✔ enemigo-zigzag: las barras arrancan con sus *_DEFAULTS y copia sus ajustes
  ✔ enemigo-zigzag: el bot acaba sus oleadas (O1 9 s, O2 10 s, O3 9 s)
  ✔ enemigo-zigzag: sin errores en la consola

Capturas en .capturas/

✔ Todo correcto
```
Capturas miradas: la portada enseña tres cuadrados en fila (uno por línea en el móvil) con dibujo, nombre, frase y estado;
el de los Zigzagueantes enseña su pantalla, tu disparo, sus oleadas y sus 7 barras, sin selector. `docs/index.html` no cambia.

## Fuera de alcance
- Un laboratorio propio para cada una de las 22 ideas: lo tendrá cada una cuando Berto la elija.
- Partir el laboratorio inicial en uno por fase.
- La skill para revisar Trello: va en su propia tarea, después de probar el flujo con esta tarjeta.

## Siguiente paso
Berto prueba la portada y el laboratorio de los Zigzagueantes desde la tarjeta de Trello.
