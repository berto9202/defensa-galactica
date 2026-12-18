# Defensa Galáctica

Matamarcianos inspirado en **Galacta: The Battle for Saturn** (1992). Se juega en el navegador, con teclado o con los mandos táctiles de debajo de la pantalla.

- **Juego:** `docs/index.html`
- **Laboratorio:** `docs/laboratorio.html`, para probar y ajustar cada mecánica con barras antes de pasarla al juego.

Los dos son archivos únicos: se pueden abrir con doble clic en Windows sin instalar nada y funcionan sin internet.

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
    index.js         registro de enemigos
  levels.js        orden de los niveles del juego
  game/main.js     el juego
  lab/main.js      el laboratorio
pages/             HTML y CSS de cada página (sin el código)
tools/build.mjs    junta todo en docs/
docs/              páginas generadas (no editar a mano)
```

## Construir

Necesitas [Node.js](https://nodejs.org) 18 o superior. No hay dependencias que instalar.

```
node tools/build.mjs
```

El comando genera `docs/index.html` y `docs/laboratorio.html`. Hay que ejecutarlo después de cada cambio en `src/` o `pages/`.

## Publicarlo en una dirección web (GitHub Pages)

En el repositorio, ve a **Settings → Pages**. En "Build and deployment", elige **Deploy from a branch**, rama `main` y carpeta `/docs`. Al cabo de un minuto:

- el juego estará en `https://berto9202.github.io/defensa-galactica/`
- el laboratorio en `https://berto9202.github.io/defensa-galactica/laboratorio.html`

## Añadir un enemigo nuevo

1. Crea `src/enemies/<nombre>.js` con:
   - sus valores por defecto (`*_DEFAULTS`);
   - sus opciones;
   - una función que lance cada oleada;
   - una función que lo mueva y decida cuándo dispara.

   Toma `murcielago.js` como modelo.
2. Regístralo en `src/enemies/index.js`.
3. Añade sus niveles en `src/levels.js`.
4. Para ajustarlo antes, añade sus barras al laboratorio (`pages/laboratorio.html` y `src/lab/main.js`).
