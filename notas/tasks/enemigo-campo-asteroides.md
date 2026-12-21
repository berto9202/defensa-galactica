# Enemigo: campo de asteroides

**Estado:** ficha
**Rama:** enemigo-campo-asteroides
**Fecha:** 2026-12-21

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** una fase sin enemigos en la que la nave atraviesa una lluvia de asteroides que caen sobre
  todo desde arriba. Hay que aguantar hasta salir del campo, rompiendo las rocas que se pongan delante.
- **Tres tipos de campo** (variantes, como los tres tipos de murciélago):

  | Campo | Predominan | Pesos grande / mediano / pequeño | Cómo se siente |
  |---|---|---|---|
  | 1 · Grava | pequeñas | 1 / 2 / 7 | muchas rocas rápidas y pequeñas: hay que esquivar mucho |
  | 2 · Pedregal | medianas | 1 / 6 / 3 | intermedio |
  | 3 · Rocas gigantes | grandes | 6 / 3 / 1 | menos rocas, pero cada una tapa mucho y se parte en 2 y luego en 4 |

- **Rocas:** las mismas de los asteroides (`src/enemies/asteroide.js`): tamaños, giro, se parten de un golpe, trozos
  con dirección y velocidad nuevas, sueltan ficha a veces, matan al tocar la nave. Lo que cambia en el campo:
  - **Vienen desde arriba:** casi todas entran por el borde de arriba y caen casi en vertical.
    - Solo una pequeña parte entra por los laterales (barra; al empezar, 10 %).
    - El ángulo mínimo con la horizontal es mucho mayor que el de las rocas sueltas (al empezar, 65°).
  - **Mucho más densas:** cada campo tiene sus rocas por minuto.
  - **Fichas:** con tantas rocas, la probabilidad de soltar ficha es aparte y más baja (al empezar, 0,02).
- **Oleadas = tramos:** cada campo tiene 3 tramos, cada uno más denso que el anterior (barra "Aumento de densidad
  por tramo"; al empezar, ×1,3). Un tramo dura un tiempo (al empezar, 25 s), con una barra de progreso en pantalla.
  Al acabar el tiempo dejan de entrar rocas y el tramo termina cuando ya no queda ninguna en pantalla (rotas o
  salidas). Entonces sale "¡OLEADA SUPERADA! +500" y la ficha de final de oleada, con las reglas de siempre.
- **Cómo se gana:** aguantar los 3 tramos. No hace falta romper las rocas, pero suman puntos y abren hueco.
- **Disparo:** ninguno. Solo rocas, sin murciélagos.
- **Lo que hay que tocar del juego:** ahora una oleada acaba cuando no quedan enemigos. Un campo no tiene enemigos,
  así que cada enemigo podrá decir cuándo ha acabado su oleada (los murciélagos, como hasta ahora). En un campo, las
  rocas sueltas de `AST_DEFAULTS` no salen: salen las del campo.
- **Laboratorio:** fase "Campo de asteroides" en *Fases del juego*, con botones para el tipo de campo (1, 2, 3) y el
  tramo (1, 2, 3), y la casilla "Encadenar tramos". Tarjeta "Campo de asteroides" con las barras de abajo.
- **Barras del laboratorio** (prefijo `CAMPO_`; los pesos, uno por tipo de campo):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Rocas por minuto (tramo 1) | 60 | 10 – 240 |
  | Aumento de densidad por tramo | 1,3 | 1 – 2 |
  | Duración de un tramo (s) | 25 | 10 – 90 |
  | Proporción que entra por los laterales | 0,1 | 0 – 1 |
  | Ángulo mínimo con la horizontal (grados) | 65 | 5 – 90 |
  | Velocidad mínima / máxima | 1 / 2,5 | 0,3 – 5 |
  | Probabilidad de soltar ficha | 0,02 | 0 – 0,5 |
  | Pesos grande / mediano / pequeño del campo 1, 2 y 3 | ver la tabla de arriba | 0 – 10 cada uno |

  El giro sale de la barra de los asteroides sueltos (es el mismo dibujo).
- **Riesgos:**
  - La nave solo se mueve en horizontal: con demasiada densidad o rocas grandes juntas puede no haber hueco.
    Las rocas que caen casi en vertical se leen bien; la densidad y la duración las ajustas tú.
  - El campo de rocas gigantes, al romperlas, llena la pantalla de trozos: puede ser más difícil que los otros dos.
  - Que se haga largo: 3 tramos de 25 s más esperar a que se vacíe la pantalla son unos 80 s por campo.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - En cada tipo de campo predomina su tamaño (contando las rocas que entran en un tramo).
  - En el campo, como mucho entra por los laterales la proporción marcada (con margen) y todas bajan con al menos su ángulo.
  - Cada tramo es más denso que el anterior.
  - Un tramo no acaba antes de su tiempo ni con rocas en pantalla, y acaba en cuanto se vacía.
  - En el campo no salen murciélagos ni rocas sueltas.
  - Los murciélagos siguen acabando su oleada como antes.
  - El bot pasa los 3 tramos de cada campo, siendo invulnerable. Apunto cuántas rocas rompe y cuánto tarda.
  - La fase solo enseña su tarjeta y copia sus valores.
  Si se puede pasar sin ser invulnerable y si es divertido lo decides tú jugando.
- **Dudas para Berto:**
  1. **Dónde van en el juego.** Propuesta: después de los murciélagos, como niveles 4 (Grava), 5 (Pedregal) y
     6 (Rocas gigantes). ¿O intercalados entre los de murciélagos?
  2. **"En general vienen desde arriba"**: ¿solo en los campos, como pone la ficha, o también las rocas sueltas de
     los niveles con murciélagos? (ahora entran por toda la mitad superior, como pediste antes).
  3. **Cómo se acaba un tramo:** aguantar un tiempo, como pone la ficha, o romper un número de rocas.
- **Aprobada:** ☐

## Checklist
- [ ] Cada enemigo dice cuándo acaba su oleada; los murciélagos, igual que antes (pruebas del bot en verde)
- [ ] `src/enemies/campo.js` con `CAMPO_DEFAULTS`, registrado en `src/enemies/index.js`
- [ ] Fase "Campo de asteroides" y tarjeta en el laboratorio; las barras arrancan con los `CAMPO_DEFAULTS`
- [ ] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba
- [ ] Berto pega los ajustes y pasan a `CAMPO_DEFAULTS`
- [ ] Añadido a `src/levels.js` donde diga Berto; el bot pasa todos los tramos
- [ ] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
<!-- Pega aquí el texto de "Copiar ajustes para Claude" y la fecha. -->

## Pruebas
```
<salida>
```

## Fuera de alcance
- Mezclar campo y murciélagos en la misma fase.
- Campos de minas y de almacenaje (specs aparte).

## Siguiente paso
Que Berto apruebe la ficha y conteste las tres dudas.
