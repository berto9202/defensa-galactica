# Defensa Galáctica

Matamarcianos inspirado en **Galacta: The Battle for Saturn** (1992). Se juega en el navegador, con teclado o con los mandos táctiles de debajo de la pantalla.

- **Juego:** `docs/index.html`
- **Laboratorios:** `docs/lab/index.html`, la portada para elegir cuál abrir. Sirven para probar y ajustar con barras antes de pasar algo al juego:
  - `docs/lab/inicial.html`: las fases del juego y las pruebas de disparo.
  - `docs/lab/ideas.html`: 22 enemigos nuevos para probar y elegir.
  - `docs/lab/enemigo-<nombre>.html`: el laboratorio propio de un enemigo.

Cada página es un archivo único: se pueden abrir con doble clic en Windows sin instalar nada y funcionan sin internet.

## Cómo se juega

| Acción | Teclado | Móvil |
|---|---|---|
| Mover la nave | ← → | Barra de debajo de la pantalla |
| Disparar | Espacio (mantener) | Botón FUEGO (mantener) |
| Pausa | P | — |
| Sonido | M | — |

La bala lenta conserva parte de tu movimiento lateral y acelera hacia arriba, así que si disparas moviéndote, su recorrido se curva. Al morir, la escena se congela señalando lo que te ha dado y la oleada vuelve a empezar.

## Estructura

```
src/
  core/            motor común del juego y del laboratorio
    base.js          medidas de pantalla y utilidades
    sprites.js       paleta y dibujos en pixel art
    audio.js         sonidos sintetizados
    input.js         teclado, barra táctil y botón FUEGO
    world.js         estado (nave, balas, enemigos), movimiento, partículas, fondo
    playerShots.js   disparo del jugador (ráfagas lentas y rápidas)
    enemyShots.js    bombas, balas dirigidas y balas con inercia
  enemies/
    murcielago.js    murciélagos verdes: recorrido, disparos y valores ajustados
    zigzag.js        zigzagueantes: recorrido, valores y su ficha de laboratorio
    asteroide.js · campo.js · jefe.js   asteroides, campos de asteroides y el jefe final
    index.js         registro de enemigos
  ideas/           laboratorio de ideas: un fichero por enemigo de prueba
    comun.js         cómo es un enemigo de ideas y piezas comunes
    index.js         registro, en el orden del selector
    main.js          la página (también la de cada laboratorio propio)
  labs.js          lista de laboratorios: portada y páginas de docs/lab/
  levels.js        orden de los niveles del juego
  game/main.js     el juego
  lab/main.js      el laboratorio inicial
  lab/portada.js   la portada de los laboratorios
pages/             HTML y CSS de cada página (sin el código)
tools/build.mjs    junta todo en docs/
tools/probar.mjs   pruebas automáticas en un navegador sin ventana
docs/              páginas generadas (no editar a mano)
notas/             memoria del proyecto: progreso, decisiones y una nota por tarea
.claude/skills/    cómo trabaja Claude aquí (Trello, tareas, enemigos nuevos, verificar, cierre)
```

## Construir

Necesitas [Node.js](https://nodejs.org) 18 o superior. No hay dependencias que instalar.

```
node tools/build.mjs
```

El comando genera `docs/index.html` y las páginas de `docs/lab/`. `docs/laboratorio.html` y `docs/ideas.html` solo llevan a su dirección nueva. Hay que ejecutarlo después de cada cambio en `src/` o `pages/`.

Para probarlo todo (build incluido) hace falta además [Playwright](https://playwright.dev), instalado fuera del repo en `~/.local/share/dg-pruebas`:

```
node tools/probar.mjs            # añade --capturas para guardar imágenes en .capturas/
```

## Publicarlo en una dirección web (GitHub Pages)

En el repositorio, ve a **Settings → Pages**. En "Build and deployment", elige **Deploy from a branch**, rama `main` y carpeta `/docs`. Al cabo de un minuto:

- el juego estará en `https://berto9202.github.io/defensa-galactica/`
- los laboratorios en `https://berto9202.github.io/defensa-galactica/lab/`
- el de un enemigo en `https://berto9202.github.io/defensa-galactica/lab/enemigo-zigzag` (con o sin `.html`)

## Añadir un enemigo nuevo

1. Crea `src/enemies/<nombre>.js` con:
   - sus valores por defecto (`*_DEFAULTS`);
   - sus opciones;
   - una función que lance cada oleada;
   - una función que lo mueva y decida cuándo dispara.

   Toma `murcielago.js` como modelo.
2. Regístralo en `src/enemies/index.js`.
3. Añade sus niveles en `src/levels.js`.

Para ajustarlo antes en su propio laboratorio, créalo primero en `src/ideas/<nombre>.js` (cómo es uno: `src/ideas/comun.js`) y añade su línea en `src/labs.js`.
