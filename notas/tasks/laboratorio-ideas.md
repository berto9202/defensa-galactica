# Tarea: laboratorio de ideas (22 enemigos nuevos para elegir)

**Estado:** en curso
**Carril:** spec
**Rama:** laboratorio-ideas
**Fecha:** 2026-12-23

## Objetivo
Un segundo laboratorio, solo para probar enemigos nuevos a modo de lluvia de ideas: Berto juega cada uno, toca sus
barras y elige cuáles pasan al juego.

## Spec
- **Aprobada:** ☑ 2026-12-23. Berto pidió expresamente no tener que aprobarla: "haz la spec y ponte a programar ya".
- **Respuestas de Berto:** se mantiene "Copiar ajustes para Claude" en cada enemigo; sin "Invencible", al morir se
  repite la oleada; unos enemigos disparan y otros no, según su idea.
- **Dónde:** página nueva `docs/ideas.html` (plantilla `pages/ideas.html`, código `src/ideas/`). Se abre con doble
  clic como las demás. Enlaces entre los dos laboratorios.
- **Qué tiene la página:**
  1. Arriba, **Tu disparo** (niveles 1–8 y combinación de lentos y rápidos) e **Invencible**. Nada más de los
     ajustes del laboratorio de siempre.
  2. Debajo, el **selector de enemigos**: un botón por enemigo, su descripción, los botones de sus oleadas,
     "Empezar de cero" y "Copiar ajustes para Claude" (solo los valores de ese enemigo, su oleada y el disparo si
     se ha cambiado).
  3. Debajo, **la tarjeta del enemigo elegido** con sus barras. Solo se ve la suya. Se recuerda el último elegido.
- **Cómo funciona una prueba:** al acabar una oleada sale "¡OLEADA SUPERADA!" y empieza la siguiente (tras la
  última, vuelve a la 1). Arriba se ven las bajas, los que se escapan y los golpes. Sin "Invencible", un golpe
  repite la oleada desde cero.
- **Reglas de los enemigos de ideas:** cada uno en `src/ideas/<nombre>.js`, con su prefijo, sus `*_DEFAULTS` (las
  barras arrancan con ellos), su dibujo propio (ninguno reutiliza el de otro) y un comportamiento que no tenga otro.
  Todos acaban yéndose si no los matas, para que ninguna oleada se quede atascada. No entran en el juego: cuando
  Berto elija uno, pasa a `src/enemies/` con la skill `nuevo-enemigo` (ficha corta, porque ya está probado).
- **Los 22 enemigos** (O = oleadas):

  | # | Enemigo | O | Idea | ¿Dispara? |
  |---|---|---|---|---|
  | 1 | Zigzagueantes | 3 | Bajan en fila por el mismo camino en zigzag de giros secos y salen por abajo. O2: dos columnas cruzadas; O3: zigzag ancho y disparan en algunos giros | O3 |
  | 2 | Cristales espejo | 2 | Rocas de cristal lentas con contador de golpes. Tus balas les dañan pero rebotan hacia abajo, hacia ti | tu bala rebotada |
  | 3 | Estorninos | 3 | Bandada a tu altura que entra por un lado y te barre hacia el otro borde, dejando solo un hueco (el rincón); espera y se va hacia arriba. O2: desde el otro lado; O3: una y luego la otra | no |
  | 4 | Halcones | 3 | Llegan en formación (V, línea, rombo), esperan y se lanzan uno a uno acelerando hacia abajo, corrigiendo un poco hacia ti | no |
  | 5 | Minador | 2 | Nave que cruza soltando minas; cada mina se para, parpadea y estalla en un anillo de balas. Las minas se pueden destruir | minas |
  | 6 | Ciempiés | 2 | Cadena de segmentos que recorre la pantalla en filas ondulantes y baja en cada borde. Cada segmento cae por separado y la cadena se acelera al perderlos | no |
  | 7 | Acorazados | 2 | Llevan un escudo que siempre gira hacia ti (con retraso): hay que moverse rápido y disparar por el lado o aprovechar la curva de la bala lenta | sí |
  | 8 | Paracaidistas | 2 | Cápsulas que bajan con paracaídas. Si llegan al suelo, avisan y estallan en una onda a ras de suelo: hay que alejarse | onda |
  | 9 | Parpadeantes | 2 | Aparecen en un sitio (aviso sin poder tocarlos), disparan una ráfaga a ti y desaparecen. Solo se les da mientras se ven | sí |
  | 10 | Ballena | 1 | Bombardero enorme con mucha vida que cruza varias veces soltando alfombras de bombas | bombas |
  | 11 | Amebas | 2 | Gotas que rebotan por la mitad de arriba y se dividen al morir; las pequeñas bajan hasta tu altura | no |
  | 12 | Desviadores | 2 | Generan un campo que empuja tus balas hacia fuera; el campo se apaga a ratos y entonces se les puede dar | sí, lento |
  | 13 | Lanzas | 3 | Se asoman arriba, apuntan a ti con una línea, la fijan y embisten en línea recta a mucha velocidad | no |
  | 14 | Muro | 2 | Una pared de bloques baja por la pantalla con algún hueco: abre tu hueco a tiros y métete en él | no |
  | 15 | Reflejos | 2 | Copian tu movimiento con retraso (O2: uno además como en un espejo) y disparan recto hacia abajo con aviso | sí |
  | 16 | Medusas | 2 | Bajan a impulsos; en cada impulso sueltan un anillo de balas lentas | sí |
  | 17 | Tejedoras | 2 | Arañas que bajan colgadas de un hilo y se balancean como un péndulo sobre ti. Si cortas el hilo, caen | no |
  | 18 | Remolino | 2 | Nacen de un nido y salen en espiral, barriendo la pantalla. O2: varios brazos | no |
  | 19 | Nodriza | 1 | Nave grande que suelta drones que te persiguen girando poco a poco; si la destruyes, caen sus drones | drones |
  | 20 | Faros | 2 | Torres arriba que se colocan sobre ti, cargan (línea de aviso) y lanzan un rayo vertical | rayo |
  | 21 | Pelotas | 2 | Rebotan por las cuatro paredes (también la de abajo) y aceleran en cada rebote; tras varios, se van | no |
  | 22 | Mosquitos | 3 | Enjambre nervioso que zumba sobre ti; de vez en cuando uno pica en línea recta | no |

  Los cuatro primeros son los ejemplos de Berto.
- **Qué debe respetar:** reglas del código de CLAUDE.md (prefijos, imports de una línea, sin `export default`),
  sin dependencias, la página funciona sin internet. Gancho de prueba nuevo: `window.__ideas`.
- **Cómo se comprueba** (`tools/probar.mjs`, sección "Laboratorio de ideas"):
  - Hay al menos 20 enemigos, cada uno con sus barras, que arrancan con sus `*_DEFAULTS`.
  - Ningún enemigo comparte dibujo con otro.
  - Un bot invencible juega **todas las oleadas de todos**: aparecen enemigos, todo se mueve con números válidos y
    la oleada acaba (por bajas o porque se van). Se apunta cuánto tarda, las bajas y los que se escapan.
  - Reglas medibles de los ejemplos de Berto: los zigzagueantes salen por abajo; tu bala rebota en el cristal y le
    baja el contador; los estorninos dejan libre el rincón; los halcones aceleran al lanzarse.
  - Solo se ve la tarjeta del enemigo elegido y "Copiar" lleva solo sus valores; se recuerda el último elegido.
  - Sin "Invencible", un golpe repite la oleada.
  - Con `--capturas`, un mosaico con todos los enemigos en marcha (`ideas-mosaico.png`).
  Si son divertidos, cuáles valen y con qué ajustes, lo decide Berto jugando.

## Checklist
- [ ] Página `ideas.html` con disparo, Invencible, selector y tarjetas
- [ ] 22 enemigos en `src/ideas/`
- [ ] Comprobaciones en `tools/probar.mjs` y mosaico de capturas
- [ ] `node tools/probar.mjs --capturas` en verde

## Pruebas
```
<salida>
```

## Fuera de alcance
- Pasar enemigos al juego (cuando Berto elija).
- Quitar del laboratorio de siempre las pruebas de disparo.

## Siguiente paso
Programar el laboratorio y los enemigos.
