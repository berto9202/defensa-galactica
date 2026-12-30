# Enemigo: Zigzagueantes

**Estado:** ficha
**Rama:** enemigo-zigzag
**Fecha:** 2026-12-30
**Trello:** https://trello.com/c/G4ZZAUuZ

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** una fila baja en diagonal, rebota en las paredes y cruza por donde está tu nave. Lo difícil no es
  acertarles, sino saber dónde colocarte.
- **Aspecto:** el dibujo que ya tienen. Cada variante, con un color distinto para reconocerla (como los ojos de los
  murciélagos).

![Recorridos de las tres variantes](../img/zigzag-recorridos.svg)

### Lo común a las tres variantes
- **Ronda de eliminación:** al salir por abajo vuelven a entrar por arriba y repiten el recorrido hasta que caen todos.
- **Todos los de un grupo siguen el mismo camino**, así que las zonas de peligro de abajo se pueden aprender.
- **Tres oleadas:** 1, el grupo que entra por la izquierda; 2, el que entra por la derecha; 3, los dos a la vez.
- **Un golpe basta** para eliminar a cada uno.
- **Disparo:** las bombas de los murciélagos de la variante 1, solo por encima de media pantalla (y < 320) y con una
  probabilidad mucho menor (al empezar, un cuarto de la suya).

### Variantes
| | 1 | 2 | 3 |
|---|---|---|---|
| Velocidad (px por paso; los murciélagos van a 3,5) | 2,6 | 3,8 | 4,8 |
| Separación en la fila (px) | 55 | 95 | 85 |
| Naves por grupo | 8 | 8 | 10 |
| Rebotes | 1 | 2 la oleada 1; 1 la oleada 2 | 1, más el pico |
| Oleadas | simétricas | **no** simétricas: cada una enseña un hueco distinto | simétricas |
| Zonas siempre libres en la oleada 3 | el centro | tres huecos: borde izquierdo, centro y borde derecho | ninguna en el centro: hay que moverse a tiempo |

- **El pico (variante 3):** después de salir por abajo asoman un momento desde el borde inferior, en otro punto, y se
  vuelven a esconder. Ahí no les puedes dar, pero ellos a ti sí. Después entran otra vez por arriba.

### Siempre hay un hueco
- **Regla:** en todas las oleadas de las variantes 1 y 2, y en las dos primeras de la 3, la nave puede esquivar sin eliminar
  a nadie. En la última oleada de la 3 está permitido que no.
- **Cómo se comprueba:** `tools/probar.mjs` calcula en cada paso a qué sitios puede llegar la nave sin chocar, contando
  su velocidad real, con ningún enemigo eliminado y con distintos desfases entre los dos grupos. Si en algún momento no
  queda ninguno, la prueba falla. Mide los choques con los enemigos; las bombas son al azar y van aparte.
- **Probado ya en una simulación con los números de arriba:** se cumple en todas las oleadas, también en la última de la 3,
  que se puede esquivar aunque sin sitio fijo en el centro.
- **En el laboratorio**, una casilla "Enseñar los huecos" pinta abajo las zonas libres. Así, al mover una barra se ve si has
  cerrado el hueco.

### Laboratorio
En `/lab/enemigo-zigzag`, con un selector de variante encima de las oleadas. Barras, propias de cada variante: naves,
velocidad, separación, rebotes y punto por donde cruzan abajo (de cada grupo) y, en la 3, sitio y altura del pico. Comunes:
probabilidad de bomba y altura hasta la que disparan.

El comportamiento nuevo sustituye al de ahora, también en la lluvia de ideas, porque las dos páginas usan el mismo módulo.

### Sitio en el juego (se confirma al aprobar el laboratorio)
Cada variante, después de los murciélagos de su mismo número: Murciélagos 1 → **Zigzagueantes 1** → Grava → Murciélagos 2 →
**Zigzagueantes 2** → Pedregal → Murciélagos 3 → **Zigzagueantes 3** → Rocas gigantes → el Núcleo. Serían 10 niveles.

### Riesgos
- Quedarse quieto en una zona libre puede hacer fácil la variante 1. Es la idea ("fácil"), y las bombas obligan a moverse.
- Con las rocas sueltas de cada nivel el hueco puede taparse un momento. En estos niveles propongo no sacarlas (`ast: 0`).

### Dudas para Berto
1. **No he podido ver la captura** (Trello no me deja descargarla). ¿El dibujo de arriba coincide con ella?
2. ¿El pico de la variante 3 es así, asomando desde abajo en otro punto?
3. ¿Sin rocas sueltas en estos tres niveles?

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
