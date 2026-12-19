# Tarea: Arnés de trabajo

**Estado:** hecha (falta revisión de Berto y unir a `main`)
**Carril:** tarea
**Rama:** arnes
**Fecha:** 2026-12-19

## Objetivo
Que cada enemigo, nivel o cambio llegue comprobado automáticamente y con seguimiento entre sesiones.

## Checklist
- [x] Node y Playwright con Chromium en el servidor, sin sudo. Prueba: Chromium abre una página (`ok 161.0.8219.4`).
- [x] Ganchos `__dg` / `__lab` con modo manual (avanzar fotograma a fotograma) y acceso al mundo.
- [x] `tools/probar.mjs` en verde (salida abajo).
- [x] El test detecta averías reales: con la gravedad de las bombas duplicada y `bv: 3.6` en `BAT_DEFAULTS`
      salieron 10 fallos ("una bala enemiga no cae con la gravedad común" ×9, "bv: barra 3.5 ≠ módulo 3.6").
      Restaurado, vuelve a verde.
- [x] Resultado estable: 4 ejecuciones seguidas en verde.
- [x] Notas (`notas/`), skills (`nueva-tarea`, `nuevo-enemigo`, `verificar`, `cierre-sesion`) y `.claude/settings.json`.

## Pruebas
```
Build
  ✔ node tools/build.mjs

Juego (docs/index.html)
  ✔ arranca en el menú
  ✔ el botón Jugar empieza la partida
  ✔ una bala enemiga sobre la nave la mata
  ✔ tras morir se repite la misma oleada
  ✔ se pierde una vida
  ✔ los puntos vuelven a los del principio de la oleada (100 → 0)
  ✔ nivel 1 (murcielago v1), oleada 1: el bot la limpia en 9.2 s · máx 7 balas enemigas · 14 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 2: el bot la limpia en 8.7 s · máx 6 balas enemigas · 12 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 3: el bot la limpia en 41.0 s · máx 12 balas enemigas · 77 bombas, 0 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 1: el bot la limpia en 8.6 s · máx 6 balas enemigas · 9 bombas, 1 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 2: el bot la limpia en 8.5 s · máx 8 balas enemigas · 9 bombas, 2 dirigidas
  ✔ nivel 2 (murcielago v2), oleada 3: el bot la limpia en 23.3 s · máx 15 balas enemigas · 51 bombas, 13 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 1: el bot la limpia en 9.4 s · máx 4 balas enemigas · 6 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 2: el bot la limpia en 8.1 s · máx 6 balas enemigas · 11 bombas, 2 dirigidas
  ✔ nivel 3 (murcielago v3), oleada 3: el bot la limpia en 19.1 s · máx 15 balas enemigas · 42 bombas, 11 dirigidas
  ✔ al acabar la última oleada sale la pantalla de victoria
  ✔ sin errores en la consola

Laboratorio (docs/laboratorio.html)
  ✔ las barras arrancan con los valores de los *_DEFAULTS
  ✔ escenario "murcielagos": aparecen enemigos (máx 12) y todo se mueve con números válidos
  ✔ escenario "dianas": aparecen enemigos (máx 8) y todo se mueve con números válidos
  ✔ escenario "embestida": aparecen enemigos (máx 5) y todo se mueve con números válidos
  ✔ escenario "rodeo": aparecen enemigos (máx 18) y todo se mueve con números válidos
  ✔ escenario "tiradores": aparecen enemigos (máx 4) y todo se mueve con números válidos
  ✔ murciélagos tipo 1: 12 en pantalla, 9 bombas y 0 dirigidas tras 25 s
  ✔ murciélagos tipo 2: 12 en pantalla, 10 bombas y 1 dirigidas tras 25 s
  ✔ murciélagos tipo 3: 12 en pantalla, 11 bombas y 1 dirigidas tras 25 s
  ✔ sin errores en la consola

✔ Todo correcto
```

## Fuera de alcance
- Falsos positivos encontrados y corregidos en el propio test (no en el juego): las balas dirigidas salen con
  `vy ≈ -8e-16` por redondeo, por eso se admite una tolerancia de 1e-9.
- `__dg.goto()` no reinicia la puntuación: solo sirve para pruebas.

## Siguiente paso
Berto revisa la rama `arnes` y decide si se une a `main`.
