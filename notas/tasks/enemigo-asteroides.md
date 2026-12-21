# Enemigo: asteroides

**Estado:** ficha
**Rama:** enemigo-asteroides
**Fecha:** 2026-12-21

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** rocas que cruzan la pantalla en cualquier momento de cualquier nivel. Al romperlas se parten
  en trozos más pequeños y, a veces, sueltan una ficha.
- **No es una fase, es un elemento:** convive con los enemigos de la oleada. No hace falta romperlos para acabar
  la oleada: van en una lista aparte de los enemigos y la oleada acaba igual aunque queden rocas.
  Al morir se borran todas, igual que las balas enemigas. Esta misma pieza servirá después para el campo de asteroides.
- **Aspecto:** rocas de pixel art originales, grises y marrones, con cráteres oscuros. Tres tamaños:

  | Tamaño | Dibujo | Golpes | Al romperse | Puntos |
  |---|---|---|---|---|
  | Grande | ~39×39 px | 2 | 2 medianos | 50 |
  | Mediano | ~24×24 px | 1 | 2 pequeños | 100 |
  | Pequeño | ~15×15 px | 1 | desaparece | 150 |

  Dos formas distintas por tamaño (y su espejo) para que no se vean todas iguales. No giran: el pixel art girado se
  ve mal. Al recibir un golpe que no lo rompe, parpadea en blanco.
- **Movimiento:** entran por arriba, en un punto al azar, y bajan en línea recta, algo inclinados (sin pasarse del
  ángulo máximo), a velocidad constante. Salen por abajo o por un lado. No chocan entre ellas.
  **Nunca entran por los lados a la altura de la nave**, para que siempre se vean venir.
  Los trozos salen del punto donde se rompió la roca, uno hacia cada lado, con la velocidad de la roca más un empujón lateral.
- **Disparo:** ninguno.
- **Qué mata y qué para:**
  - Tocar una roca con la nave mata (píxel a píxel, como los murciélagos).
  - Las balas del jugador se gastan contra las rocas: una roca delante de un murciélago le hace de escudo.
  - Las balas enemigas y los murciélagos las atraviesan.
- **Aparición:** "cualquier momento, cualquier tamaño".
  - Cada nivel dice cuántas rocas salen por minuto (de media, al azar). Con 0, ninguna.
  - El tamaño se elige al azar con unos pesos (por ejemplo 30 % grande, 40 % mediano, 30 % pequeño).
  - Hay un máximo de rocas en pantalla, contando los trozos.
  Qué niveles llevan rocas y cuántas se decide en la entrega 3, con tus ajustes del laboratorio.
- **Fichas:** cada vez que una roca se parte, y cada vez que un pequeño desaparece, hay una probabilidad baja (para
  empezar, 0,05) de que salga una ficha desde ese punto. Cae igual que las demás y hay que cogerla.
  **Cambio necesario en las fichas:** ahora solo puede caer una a la vez. Pasarían a poder caer varias a la vez
  (las de las oleadas siguen igual).
- **Cómo se gana:** no hace falta romperlas. Son un obstáculo y una forma de ganar puntos y fichas.
- **Laboratorio:** fase nueva "Asteroides" en *Fases del juego*, con su tarjeta. Incluye la casilla "Con murciélagos
  de fondo" para ver las rocas mezcladas con una oleada, y el contador de fichas para ver cuántas sueltan.
- **Barras del laboratorio** (tarjeta "Asteroides", prefijo `AST_`):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Rocas por minuto | 6 | 0 – 40 |
  | Peso grande / mediano / pequeño | 3 / 4 / 3 | 0 – 10 cada uno |
  | Velocidad mínima / máxima | 0,8 / 2 | 0,3 – 5 |
  | Inclinación máxima (grados) | 25 | 0 – 60 |
  | Empujón lateral de los trozos | 1,2 | 0 – 4 |
  | Golpes del grande / mediano | 2 / 1 | 1 – 6 |
  | Probabilidad de ficha | 0,05 | 0 – 0,5 |
  | Máximo de rocas en pantalla | 8 | 1 – 30 |

  Botones "Soltar grande", "Soltar mediano" y "Soltar pequeño" para probar sin esperar.
- **Riesgos:**
  - Romper una grande justo encima de la nave lanza los trozos contra ti. Es parte del riesgo, pero si resulta
    injusto se puede bajar el empujón lateral.
  - Con muchas rocas, los murciélagos quedan tapados y la oleada se alarga.
  - Que salgan demasiadas fichas: la probabilidad empieza baja y la ajustas tú.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - Una grande se parte en 2 medianas y una mediana en 2 pequeñas; la pequeña desaparece.
  - Con probabilidad de ficha 1 sale una ficha en cada rotura; con 0, ninguna. Pueden caer dos fichas a la vez.
  - Las rocas no impiden acabar la oleada.
  - Ninguna roca entra por los lados por debajo de la mitad de la pantalla.
  - Nunca hay más rocas que el máximo.
  - Tocar una roca mata.
  - La fase "Asteroides" solo enseña su tarjeta y copia sus valores.
  Si las rocas se ven bien y si el ritmo es divertido lo decides tú en el laboratorio.
- **Aprobada:** ☐

## Checklist
- [ ] Fichas: pueden caer varias a la vez (las de oleada, sin cambios): pruebas de fichas en verde
- [ ] `src/enemies/asteroide.js` con `AST_DEFAULTS`, registrado en `src/enemies/index.js` como elemento
- [ ] Fase "Asteroides" y tarjeta en el laboratorio; las barras arrancan con los `AST_DEFAULTS`
- [ ] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba
- [ ] Berto pega los ajustes y pasan a `AST_DEFAULTS`
- [ ] Rocas por minuto en los niveles de `src/levels.js` que elija Berto; el bot sigue limpiando todas las oleadas
- [ ] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
<!-- Pega aquí el texto de "Copiar ajustes para Claude" y la fecha. -->

## Pruebas
```
<salida>
```

## Fuera de alcance
- Campo de asteroides (spec aparte, después de cerrar las rocas).
- Que las rocas suelten otras mejoras además de fichas.
- Que las rocas paren las balas enemigas o choquen con los murciélagos.

## Siguiente paso
Que Berto apruebe la ficha (o cambie números o reglas).
