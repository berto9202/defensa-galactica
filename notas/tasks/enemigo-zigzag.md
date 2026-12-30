# Enemigo: Zigzagueantes

**Estado:** ficha
**Rama:** enemigo-zigzag
**Fecha:** 2026-12-30
**Trello:** https://trello.com/c/G4ZZAUuZ

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** una fila rebota en la pared, cruza por donde está tu nave, rodea la pantalla por fuera y vuelve a
  cruzar en sentido contrario. Lo difícil no es acertarles, sino saber dónde colocarte.
- **Aspecto:** el dibujo que ya tienen. Cada variante, con un color distinto para reconocerla (como los ojos de los
  murciélagos).

![Recorridos de las tres variantes](../img/zigzag-recorridos.svg)

### Recorrido (el de la captura de Berto; medidas tomadas sobre ella)
1. **Primera pasada:** entran por arriba a la izquierda (x 65), bajan en diagonal, rebotan en la pared derecha a media altura
   (y 315), cruzan la zona de la nave hacia la izquierda y salen por abajo.
2. **Por fuera:** rodean la pantalla sin que se les vea.
3. **Segunda pasada:** vuelven a entrar por la pared izquierda, algo por debajo de la mitad (y 354), y bajan en diagonal hacia
   la derecha, cruzando otra vez la zona de la nave por otro punto. Salen por abajo.
4. Entran de nuevo por arriba y repiten. El grupo de la derecha hace lo mismo en espejo.

### Lo común a las tres variantes
- **Ronda de eliminación:** repiten el recorrido hasta que caen todos. Un golpe basta para cada uno.
- **Todos los de un grupo siguen el mismo camino**, así que las zonas de peligro de abajo se pueden aprender.
- **Tres oleadas:** 1, el grupo de la izquierda; 2, el de la derecha; 3, los dos a la vez.
- **Disparo:** las bombas de los murciélagos de la variante 1, solo por encima de la línea discontinua (y < 387) y con una
  probabilidad mucho menor (al empezar, un cuarto de la suya).

### Variantes
| | 1 | 2 | 3 |
|---|---|---|---|
| Velocidad (px por paso; los murciélagos van a 3,5) | 2,6 | 3,8 | 4,8 |
| Separación en la fila (px) | 55 | 95 | 85 |
| Naves por grupo | 8 | 8 | 10 |
| Rebotes en la primera pasada | 1 | 2 en la oleada 1; 1 en la 2 | 1 |
| Pasadas por la zona de la nave | 2 | 2 | 3: la tercera es el pico |
| Oleadas | simétricas | **no** simétricas | simétricas |
| Libre siempre en la oleada 3 | el centro, ancho | un hueco estrecho | nada, salvo un par de píxeles en las esquinas: a tiempo |

- **Variante 1:** las dos pasadas cruzan cerca de los lados, así que el centro queda siempre libre.
- **Variante 2:** la oleada 1 deja un hueco y la 2 deja otro. El de la oleada 3 es **la parte en que coinciden los dos**: quien
  los haya memorizado sabe dónde ponerse.
- **Variante 3:** cruza por los puntos exactos de la captura, que entre los dos grupos tapan casi todo. El **pico** es una tercera
  pasada: asoman un momento por abajo, donde no les puedes dar, y se esconden. Quita la zona segura del centro. En el
  laboratorio se puede apagar para comparar.

### Siempre hay un hueco
- **Regla:** en todas las oleadas de las variantes 1 y 2, y en las dos primeras de la 3, la nave puede esquivar sin eliminar
  a nadie. En la última oleada de la 3 está permitido que no.
- **Cómo se comprueba:** `tools/probar.mjs` calcula en cada paso a qué sitios puede llegar la nave sin chocar, contando
  su velocidad real, con ningún enemigo eliminado y con distintos desfases entre los dos grupos. Si en algún momento no
  queda ninguno, la prueba falla. Mide los choques con los enemigos; las bombas son al azar y van aparte.
- **Probado ya en una simulación con los números de arriba y 25 desfases:** se cumple en todas las oleadas. En la última de la
  3 también, pero por muy poco: hay momentos con solo 8 px de margen.
- **En el laboratorio**, una casilla "Enseñar los huecos" pinta abajo las zonas libres. Así, al mover una barra se ve si has
  cerrado el hueco.

### Laboratorio
En `/lab/enemigo-zigzag`, con un selector de variante encima de las oleadas. Barras, propias de cada variante: naves,
velocidad, separación, rebotes, punto por donde cruza cada pasada, altura a la que vuelven a entrar por el lateral y, en la
3, el pico (sí o no, sitio y altura). Comunes:
probabilidad de bomba y altura hasta la que disparan.

El comportamiento nuevo sustituye al de ahora, también en la lluvia de ideas, porque las dos páginas usan el mismo módulo.

### Sitio en el juego (se confirma al aprobar el laboratorio)
Cada variante, después de los murciélagos de su mismo número: Murciélagos 1 → **Zigzagueantes 1** → Grava → Murciélagos 2 →
**Zigzagueantes 2** → Pedregal → Murciélagos 3 → **Zigzagueantes 3** → Rocas gigantes → el Núcleo. Serían 10 niveles.

### Riesgos
- Quedarse quieto en una zona libre puede hacer fácil la variante 1. Es la idea ("fácil"), y las bombas obligan a moverse.
- **Hay rocas sueltas, como en los demás niveles** (Berto, 2026-12-30). Una roca puede tapar el hueco un momento; se puede
  romper de un disparo. La prueba del hueco no las cuenta.

- **Aprobada:** ☐

## Checklist
- [ ] `src/ideas/zigzag.js` con las 3 variantes y sus `ZZ_DEFAULTS`
- [ ] Laboratorio propio con selector de variante y "Enseñar los huecos"; las barras arrancan con los `*_DEFAULTS`
- [ ] Prueba del hueco en `tools/probar.mjs` (y que falla si se cierra a propósito)
- [ ] `node tools/probar.mjs` en verde, con su laboratorio incluido
- [ ] Berto pega los ajustes y pasan a `ZZ_DEFAULTS`
- [ ] Módulo pasado a `src/enemies/` y añadido a `src/levels.js`; el bot limpia todas sus oleadas
- [ ] `node tools/probar.mjs` en verde al final

## Ajustes de Berto

## Pruebas

## Fuera de alcance
- El balance de fichas con tres niveles más: se verá con los niveles puestos.

## Siguiente paso
Berto revisa la ficha en Trello: comenta cambios o mueve la tarjeta a *Spec aprobada*.
