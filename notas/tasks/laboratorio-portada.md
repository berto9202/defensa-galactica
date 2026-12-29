# Tarea: Portada del laboratorio y un laboratorio por enemigo

**Estado:** abierta (spec sin aprobar)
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

Ejemplo: `https://berto9202.github.io/defensa-galactica/lab/enemigo-ballena`

### Decisiones propuestas
- **Nombre en vez de número** en la dirección (`enemigo-ballena`, no `enemigo-44`): se reconoce al leerlo y coincide con
  la nota y la rama de la tarea.
- **Las direcciones de ahora siguen funcionando:** `laboratorio.html` e `ideas.html` llevan solas a su sitio nuevo.
- **Con doble clic también:** en el disco son ficheros `docs/lab/<nombre>.html` y los enlaces entre ellos llevan `.html`.
  En la web vale con y sin `.html`.
- **Primer laboratorio propio: la Ballena**, para comprobar que funciona con un enemigo de verdad. Sigue también en la
  lluvia de ideas; no significa que esté elegida para el juego.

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

- **Aprobada:** ☐

## Checklist
- [ ] Portada, *Inicial* e *Ideas* en `/lab/`, y las direcciones antiguas redirigen: pruebas de enlaces
- [ ] Motor común y laboratorio propio de la Ballena: pruebas de barras y oleadas
- [ ] README, CLAUDE.md, skills y decisión apuntada
- [ ] `node tools/probar.mjs --capturas` en verde y capturas revisadas
- [ ] Enlace publicado comprobado y puesto en la tarjeta de Trello

## Pruebas

## Fuera de alcance
- Un laboratorio propio para cada una de las 22 ideas: lo tendrá cada una cuando Berto la elija.
- Partir el laboratorio inicial en uno por fase.
- La skill para revisar Trello: va en su propia tarea, después de probar el flujo con esta tarjeta.

## Siguiente paso
Berto revisa la spec en Trello: comenta cambios o mueve la tarjeta a *Spec aprobada*.
