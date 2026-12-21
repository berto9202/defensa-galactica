# Tarea: el laboratorio empieza por la fase que quieres probar

**Estado:** hecha, falta que Berto la valide en el laboratorio
**Carril:** spec
**Rama:** laboratorio-fases
**Fecha:** 2026-12-21

## Objetivo
Que Berto abra el laboratorio, vea arriba la fase que probó la última vez, solo tenga delante las barras de esa fase
y que "Copiar ajustes para Claude" copie solo esas barras.

## Spec (espera la aprobación antes de escribir código)
- **Qué cambia en el laboratorio:**
  1. **Arriba del todo, "¿Qué quieres probar?"**, con un botón por fase (lo que ahora son los escenarios), en dos grupos:
     - *Fases del juego:* Murciélagos, Fichas (y aquí irán Asteroides, Campos de… cuando lleguen).
     - *Pruebas de disparo:* Dianas, Embestida, Rodeo, Tiradores.
     La tarjeta "Escenario" de ahora, que está en quinto lugar, desaparece: su descripción y la barra de distancia
     pasan a esa primera tarjeta.
  2. **Se acuerda de la última fase.** Al abrir el laboratorio sale la última que elegiste (se guarda en el navegador,
     funciona con doble clic y sin internet). La primera vez, Murciélagos. Solo se recuerda la fase, no los valores:
     las barras siguen empezando con los `*_DEFAULTS`, que son la única fuente de verdad.
  3. **Solo se ven las tarjetas de esa fase.** Cada fase dice qué tarjetas lleva:

     | Fase | Tarjetas propias |
     |---|---|
     | Murciélagos | Murciélagos, Disparo enemigo |
     | Fichas | Fichas, Murciélagos, Disparo enemigo |
     | Dianas | Distancia de las dianas |
     | Embestida, Rodeo | (ninguna) |
     | Tiradores | Disparo enemigo |

     Las tarjetas que valen para todo (Tu disparo, Bala lenta/rápida, General) van al final, **plegadas**, bajo
     "Ajustes comunes". Medidas sigue visible. Un enemigo nuevo solo tiene que poner su tarjeta y decir a qué fase pertenece.
  4. **Copiar copia solo la fase.** El texto lleva el nombre de la fase y los valores de sus tarjetas. De los ajustes
     comunes solo va lo que hayas cambiado respecto al valor de partida, para que no se pierda nada que hayas
     tocado sin llenar el texto de valores repetidos.
     Ejemplo: `Ajustes del laboratorio (Fichas): {"fprob":0.5, …murciélagos…, "comunes cambiados":{"cap":3}}`
- **Qué debe respetar:** los `*_DEFAULTS` siguen siendo la fuente de verdad; las barras escondidas conservan su
  valor (esconder no cambia nada del juego); reglas del código (imports de una línea, prefijos); funciona con doble clic.
- **Cómo se comprueba:** `tools/probar.mjs` amplía `window.__lab` y comprueba:
  - para cada fase, que solo se ven las tarjetas de la tabla;
  - que el texto copiado de cada fase lleva sus valores y no los de otras (p. ej. Dianas no lleva `fprob`), y que
    un valor común cambiado sí aparece;
  - que al recargar la página sale la última fase elegida;
  - lo que ya comprobaba (todas las barras existen, cada escenario funciona).
  Si la página se entiende mejor y es fácil elegir la fase lo decide Berto mirándola.
- **Aprobada:** ☑ 2026-12-21. Berto: copiar los comunes solo si cambian; las pruebas de disparo se quedan de momento
  (puede que se rehaga parte del laboratorio cuando el juego crezca).

## Checklist
- [x] Tarjeta "¿Qué quieres probar?" arriba con los dos grupos: captura `.capturas/lab-panel.png` (tras recargar sale
      Tiradores marcado, solo su tarjeta "Disparo enemigo", Medidas y "Ajustes comunes" plegado)
- [x] Se recuerda la última fase: prueba de recarga en `probar.mjs`
- [x] Cada fase muestra solo sus tarjetas y los comunes plegados: comprobación por fase en `probar.mjs`
- [x] Copiar solo la fase y los comunes cambiados: comprobación del texto en `probar.mjs`
- [x] `node tools/probar.mjs --capturas` en verde

## Pruebas
```
  ✔ fase "murcielagos": solo se ven sus tarjetas (cBat,cEnem) y los comunes plegados
  ✔ fase "murcielagos": copiar lleva sus valores y no los de otras fases
  ✔ fase "fichas": solo se ven sus tarjetas (cBat,cEnem,cFichas) y los comunes plegados
  ✔ fase "fichas": copiar lleva sus valores y no los de otras fases
  ✔ fase "dianas": solo se ven sus tarjetas (distBox) y los comunes plegados
  ✔ fase "dianas": copiar lleva sus valores y no los de otras fases
  ✔ fase "embestida" / "rodeo": solo se ven sus tarjetas (ninguna) y los comunes plegados; copiar, ídem
  ✔ fase "tiradores": solo se ven sus tarjetas (cEnem) y los comunes plegados
  ✔ fase "tiradores": copiar lleva sus valores y no los de otras fases
  ✔ copiar lleva los ajustes comunes cambiados (y no la velocidad del laboratorio): {"cap":3}
  ✔ al volver a abrir el laboratorio sale la última fase elegida (tiradores)
  ✔ sin errores en la consola
✔ Todo correcto
```
Notas de la implementación:
- La velocidad del juego (General) no se copia: es una herramienta del laboratorio, no un valor del juego.
- Las casillas de las tarjetas de la fase se copian con su id (`bopen`, `beye`…), como las barras.
- Arreglado de paso: la barra "Distancia de las dianas" no se escondía nunca (el CSS de `.rng` ganaba al `hidden`).

## Fuera de alcance
- Plegar en subapartados la tarjeta de los murciélagos (es larga, pero todo es suyo).
- Recordar los valores de las barras entre visitas (chocaría con que los `*_DEFAULTS` sean la única fuente de verdad).

## Siguiente paso
Que Berto lo pruebe: abrir el laboratorio, cambiar de fase, recargar y copiar ajustes. Si le vale, borrar la rama.
