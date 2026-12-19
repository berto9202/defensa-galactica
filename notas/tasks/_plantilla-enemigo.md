# Enemigo: <nombre>

**Estado:** ficha | laboratorio | ajustado | en el juego
**Rama:** enemigo-<nombre>
**Fecha:** AAAA-MM-DD

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** <lo que lo hace reconocible>
- **Aspecto:** <sprite, colores, tamaño; arte original>
- **Movimiento:** <recorrido, velocidades, cómo entra y cómo se va>
- **Disparo:** <bombas / dirigidas / con inercia / nada; cuándo y con qué probabilidad>
- **Oleadas:** <cuántas y qué cambia en cada una>
- **Variantes / niveles:** <si sale en varios niveles, qué cambia en cada uno>
- **Cómo se gana:** <hay que derribarlos todos, aguantar X segundos, se van solos…>
- **Barras del laboratorio:** <los valores que Berto querrá ajustar, con rango inicial>
- **Riesgos:** <qué podría hacerlo injusto o aburrido>
- **Aprobada:** ☐

## Checklist
- [ ] `src/enemies/<nombre>.js` con `<PREFIJO>_DEFAULTS` y registrado en `src/enemies/index.js`
- [ ] Escenario y barras en el laboratorio; las barras arrancan con los `*_DEFAULTS`
- [ ] `node tools/probar.mjs` en verde, con el escenario nuevo incluido
- [ ] Berto pega los ajustes y pasan a `<PREFIJO>_DEFAULTS`
- [ ] Añadido a `src/levels.js`; el bot limpia todas sus oleadas
- [ ] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
<!-- Pega aquí el texto de "Copiar ajustes para Claude" y la fecha. -->

## Pruebas
```
<salida>
```

## Fuera de alcance

## Siguiente paso
