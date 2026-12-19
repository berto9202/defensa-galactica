# Decisiones

<!-- Solo se añade al final. Una entrada por decisión. Si una decisión cambia, añade otra que la sustituya. -->

## Anteriores al arnés — Reglas de diseño del juego
- **Decisión:**
  - La nave solo se mueve en horizontal. El disparo del juego es fijo por ahora: 1 bala lenta central, máximo 2 en pantalla.
  - La bala lenta acelera y hereda parte del movimiento lateral, así que se curva. La cadencia la marca el cupo de balas.
  - Todas las balas enemigas caen con la misma gravedad. Las bombas salen en horizontal con alcance corto y su
    probabilidad es `máx × 0,5^(distancia horizontal ÷ D)`. Las balas dirigidas son tiros parabólicos que nunca salen hacia arriba.
  - Al morir, la escena se congela unos 3 s señalando lo que te mató y se repite la **oleada** en curso.
    Los puntos vuelven a los que había al empezar esa oleada.
  - Pantalla lógica de 480×640; los mandos táctiles (barra + FUEGO) van debajo.
- **Porqué:** decididas por Berto probando en el laboratorio. `tools/probar.mjs` vigila las que se pueden medir.

## 2026-12-19 — Arnés de trabajo
- **Decisión:** la memoria va en `notas/`; las pruebas en `tools/probar.mjs` con Playwright instalado fuera del repo
  (`~/.local/share/dg-pruebas`); cada enemigo o nivel pasa por spec aprobada → escenario de laboratorio → juego;
  una rama por tarea y permiso antes de cada push.
- **Porqué:** que cada entrega llegue comprobada y que Berto apruebe el diseño y ajuste el tacto en el laboratorio.
- **Alternativas descartadas:** `docs/` para las notas (se publicaría en GitHub Pages); Playwright como dependencia
  del repo (el juego debe seguir sin npm); entregar directo a `main` (el padre podría recibir cosas a medio ajustar).

## 2026-12-19 — Colisiones con la nave según el dibujo
- **Decisión:** las balas y bombas enemigas matan si su centro cae sobre un píxel de la nave; los enemigos, si algún
  píxel de su dibujo toca uno de la nave. Lo hace `src/core/collision.js`, igual en el juego y en el laboratorio.
  Los enemigos nuevos no necesitan caja de choque: basta con su dibujo (`e.spr`).
- **Porqué:** con la caja central de antes las alas no colisionaban (solo contaban 13 de los 33 px de ancho).
- **Alternativas descartadas:** colisión exacta con cualquier píxel de la bala (los roces matarían); caja ancha (mataría en los huecos).
