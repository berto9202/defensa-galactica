---
name: verificar
description: Usar antes de dar por terminado un paso o una tarea. Dice cómo comprobar en este proyecto y qué cuenta como prueba.
---

# Verificar

## Comandos
- Build: `node tools/build.mjs` (genera `docs/index.html` y las páginas de `docs/lab/`).
- Pruebas: `node tools/probar.mjs` (incluye el build). Con `--capturas` guarda PNG en `.capturas/` (no se suben).

`tools/probar.mjs` comprueba:
- que el build pasa y que las páginas cargan sin errores en la consola;
- que un bot invulnerable limpia cada oleada de cada nivel y que se cumplen las reglas medibles
  (máximo 2 balas del jugador, gravedad común, bombas sin impulso vertical, dirigidas nunca hacia arriba);
- que morir repite la oleada y devuelve los puntos;
- que las barras del laboratorio arrancan con los `*_DEFAULTS` y que cada escenario funciona;
- que la portada enlaza con todos los laboratorios y que cada laboratorio propio trae solo su enemigo.

## Qué cuenta como prueba
| Tipo de cambio | Prueba válida |
|---|---|
| Lógica o regla del juego | Comprobación en `tools/probar.mjs` que pasa (y que falla si rompes la regla) |
| Enemigo o nivel | `probar.mjs` en verde con sus oleadas, más el tiempo del bot y el máximo de balas |
| Aspecto | Captura de `.capturas/` mirada y descrita en la nota |
| Tacto, dificultad | No se prueba aquí: queda como pendiente para Berto en el laboratorio |
| Notas | Releer el fichero |

## Reglas
- Ejecuta el comando de verdad. "Debería funcionar" no es una prueba.
- Si falla, no marques la casilla: arregla y vuelve a comprobar. Nunca entregues con el build roto.
- Si una comprobación falla por azar, no la repitas hasta que pase: haz la prueba determinista.
- Pega la salida (recortada) en la sección "Pruebas" de la nota.

## Si Playwright no arranca (servidor de Berto, sin sudo)
- Node está en `~/.local/opt/node` (enlazado en `~/.local/bin`).
- Playwright y Chromium: `~/.local/share/dg-pruebas` (`npm install playwright && npx playwright install chromium`).
- A Chromium le faltan librerías del sistema: se bajan con `apt-get download <paquete>` en
  `~/.local/share/dg-pruebas/libs/debs` y se extraen con `dpkg-deb -x <deb> ../root`. `probar.mjs` las añade
  a `LD_LIBRARY_PATH`. Para ver cuáles faltan: `ldd <ruta de chrome-headless-shell> | grep "not found"`.
