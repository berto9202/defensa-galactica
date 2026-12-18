# Notas para trabajar en este proyecto

Juego de naves en el navegador inspirado en *Galacta: The Battle for Saturn*. El dueño del proyecto (Berto) lo diseña probando mecánicas en el laboratorio; su padre lo juega en Windows con doble clic. Todo en español: textos del juego, comentarios y mensajes de commit.

## Flujo de trabajo
1. Las mecánicas nuevas se prueban primero en el **laboratorio** (`src/lab/main.js` + `pages/laboratorio.html`), con barras de ajuste y el botón "Copiar ajustes para Claude".
2. Cuando Berto pega unos ajustes que le gustan, esos valores pasan a los `*_DEFAULTS` del módulo correspondiente. Es la única fuente de verdad: el laboratorio lee de ahí sus valores iniciales.
3. Después de cada cambio: `node tools/build.mjs` y probar `docs/index.html` y `docs/laboratorio.html` en un navegador headless (Playwright). Ambas páginas exponen ganchos de prueba: `window.__dg` en el juego y `window.__lab` en el laboratorio.
4. Hay que hacer commit también de `docs/`, porque es lo que se publica en GitHub Pages y lo que se le pasa a su padre.

## Reglas del código (las comprueba tools/build.mjs)
- Módulos ES con imports de **una sola línea** y llaves: `import { a, b } from './x.js';`
- Exports con `export const/let/function/class`; nunca `export default` ni `export { }`.
- El build concatena todos los módulos en un mismo ámbito, así que los nombres de primer nivel no se pueden repetir entre módulos de una página. Usa prefijos (`BAT_…`, `SHOT_…`).
- No edites `docs/` a mano: se regenera.
- Sin dependencias externas ni npm: los HTML deben seguir abriéndose con doble clic y sin internet. La fuente de Google es opcional; hay fuentes de respaldo.

## Decisiones de diseño ya tomadas
- La nave solo se mueve en horizontal. El disparo del juego es fijo por ahora: 1 bala lenta central, con un máximo de 2 en pantalla.
- La bala lenta acelera y hereda parte del movimiento lateral, así que se curva. La cadencia la marca el cupo de balas en pantalla.
- Todas las balas enemigas caen con la misma gravedad. Las bombas salen en horizontal con alcance corto y su probabilidad es `máx × 0,5^(distancia horizontal ÷ D)`. Las balas dirigidas son tiros parabólicos que nunca salen hacia arriba.
- Al morir, la escena se congela unos 3 segundos señalando lo que te mató y se repite la **oleada** en curso. Los puntos vuelven a los que había al empezar esa oleada.
- Pantalla lógica de 480×640; los mandos táctiles (barra + FUEGO) van debajo.

## Planes
Unos 20 enemigos más (cada uno en `src/enemies/`), fases distintas y un enemigo final. Los enemigos no tienen por qué ser coherentes entre sí (en el original había de todo), pero cada uno debe tener un comportamiento propio reconocible.
