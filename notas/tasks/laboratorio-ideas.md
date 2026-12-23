# Tarea: laboratorio de ideas (22 enemigos nuevos para elegir)

**Estado:** hecha (esperando que Berto pruebe los enemigos)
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
- [x] Página `ideas.html` con disparo, Invencible, selector y tarjetas
- [x] 22 enemigos en `src/ideas/`
- [x] Comprobaciones en `tools/probar.mjs` y mosaico de capturas
- [x] `node tools/probar.mjs --capturas` en verde

## Pruebas
2026-12-23, `node tools/probar.mjs --capturas`: todo en verde (juego y laboratorio de siempre también). Sección nueva:
```
Laboratorio de ideas (docs/ideas.html)
  ✔ hay 22 enemigos de ideas (47 oleadas en total)
  ✔ cada enemigo tiene sus barras (sin claves repetidas) y arrancan con sus *_DEFAULTS
  ✔ ningún enemigo comparte dibujo con otro
  ✔ ejemplos de Berto: los zigzagueantes salen por abajo, tu bala rebota en el cristal y le baja el contador, los estorninos dejan libre el rincón (frente máx 410 px), los halcones aceleran al lanzarse
  ✔ 1. zigzag: O1 9 s, 5 bajas, 3 se van, máx 8 enemigos y 0 balas · O2 10 s, 10 bajas, 6 se van, máx 16 enemigos y 0 balas · O3 10 s, 5 bajas, 3 se van, máx 8 enemigos y 16 balas
  ✔ 2. cristal: O1 12 s, 1 bajas, 0 se van, máx 1 enemigos y 4 balas · O2 23 s, 3 bajas, 0 se van, máx 3 enemigos y 4 balas
  ✔ 3. estornino: O1 10 s, 10 bajas, 4 se van, máx 14 enemigos y 0 balas · O2 10 s, 13 bajas, 1 se van, máx 14 enemigos y 0 balas · O3 18 s, 16 bajas, 12 se van, máx 18 enemigos y 0 balas
  ✔ 4. halcon: O1 7 s, 4 bajas, 3 se van, máx 7 enemigos y 0 balas · O2 5 s, 5 bajas, 2 se van, máx 7 enemigos y 0 balas · O3 5 s, 5 bajas, 2 se van, máx 7 enemigos y 0 balas
  ✔ 5. minador: O1 9 s, 6 bajas, 1 se van, máx 5 enemigos y 0 balas · O2 12 s, 10 bajas, 2 se van, máx 11 enemigos y 15 balas
  ✔ 6. ciempies: O1 32 s, 12 bajas, 0 se van, máx 12 enemigos y 0 balas · O2 37 s, 24 bajas, 0 se van, máx 24 enemigos y 0 balas
  ✔ 7. acorazado: O1 27 s, 0 bajas, 3 se van, máx 3 enemigos y 8 balas · O2 27 s, 0 bajas, 5 se van, máx 5 enemigos y 12 balas
  ✔ 8. paracaidista: O1 17 s, 8 bajas, 0 se van, máx 5 enemigos y 0 balas · O2 10 s, 8 bajas, 0 se van, máx 6 enemigos y 0 balas
  ✔ 9. parpadeo: O1 19 s, 1 bajas, 2 se van, máx 3 enemigos y 9 balas · O2 18 s, 0 bajas, 5 se van, máx 5 enemigos y 18 balas
  ✔ 10. ballena: O1 56 s, 0 bajas, 1 se van, máx 1 enemigos y 6 balas
  ✔ 11. ameba: O1 19 s, 7 bajas, 0 se van, máx 4 enemigos y 0 balas · O2 36 s, 17 bajas, 0 se van, máx 6 enemigos y 0 balas
  ✔ 12. desviador: O1 10 s, 1 bajas, 0 se van, máx 1 enemigos y 3 balas · O2 29 s, 3 bajas, 0 se van, máx 3 enemigos y 8 balas
  ✔ 13. lanza: O1 9 s, 6 bajas, 0 se van, máx 3 enemigos y 0 balas · O2 6 s, 4 bajas, 2 se van, máx 4 enemigos y 0 balas · O3 6 s, 3 bajas, 3 se van, máx 5 enemigos y 0 balas
  ✔ 14. muro: O1 27 s, 22 bajas, 6 se van, máx 28 enemigos y 0 balas · O2 44 s, 63 bajas, 23 se van, máx 86 enemigos y 0 balas
  ✔ 15. reflejo: O1 4 s, 1 bajas, 0 se van, máx 1 enemigos y 2 balas · O2 8 s, 2 bajas, 0 se van, máx 2 enemigos y 3 balas
  ✔ 16. medusa: O1 13 s, 4 bajas, 0 se van, máx 4 enemigos y 63 balas · O2 20 s, 6 bajas, 0 se van, máx 6 enemigos y 64 balas
  ✔ 17. tejedora: O1 6 s, 3 bajas, 0 se van, máx 1 enemigos y 0 balas · O2 9 s, 6 bajas, 0 se van, máx 3 enemigos y 0 balas
  ✔ 18. remolino: O1 25 s, 8 bajas, 6 se van, máx 11 enemigos y 0 balas · O2 26 s, 24 bajas, 18 se van, máx 38 enemigos y 0 balas
  ✔ 19. nodriza: O1 41 s, 26 bajas, 1 se van, máx 4 enemigos y 0 balas
  ✔ 20. faro: O1 5 s, 1 bajas, 0 se van, máx 1 enemigos y 0 balas · O2 12 s, 3 bajas, 0 se van, máx 3 enemigos y 0 balas
  ✔ 21. pelota: O1 19 s, 2 bajas, 0 se van, máx 2 enemigos y 0 balas · O2 20 s, 1 bajas, 3 se van, máx 4 enemigos y 0 balas
  ✔ 22. mosquito: O1 19 s, 10 bajas, 2 se van, máx 12 enemigos y 0 balas · O2 19 s, 14 bajas, 4 se van, máx 18 enemigos y 0 balas · O3 20 s, 15 bajas, 9 se van, máx 24 enemigos y 0 balas
  ✔ solo se ve la tarjeta del enemigo elegido, copiar lleva solo sus valores (y el disparo si se cambia), y sin Invencible un golpe repite la oleada
  ✔ al volver a abrir el laboratorio de ideas sale el último enemigo elegido (lanza)
  ✔ sin errores en la consola

Capturas en .capturas/

✔ Todo correcto
```
- **Mosaico (`ideas-mosaico.png`):** los 22 a los 4 s de su oleada 1, cada uno con su dibujo y su forma de moverse
  (zigzag en columna, cristal con contador, bandada a ras de nave, halcones en V, minas, ciempiés, escudos, paracaídas,
  rombo con aviso, ballena, ameba, campo del desviador, lanza, muro con hueco, medusas con anillos, araña colgada,
  espiral, nodriza con drones, faro, pelotas y mosquitos).
- **Lo que dice el bot** (dispara recto y se pone bajo el enemigo más bajo, sin esquivar): a los Acorazados no les da
  nunca (el escudo funciona); a la Ballena casi no le da, porque con la bala lenta hay que adelantar el tiro; el Muro
  y el Remolino son las oleadas con más enemigos (86 y 38 a la vez). Todas las oleadas acaban: entre 4 s y 56 s.

## Fuera de alcance
- Pasar enemigos al juego (cuando Berto elija).
- Quitar del laboratorio de siempre las pruebas de disparo.

## Siguiente paso
Berto prueba los 22 en `docs/ideas.html` y dice cuáles le gustan (con sus ajustes). Cada elegido pasa al juego con la skill `nuevo-enemigo`, con una ficha corta porque ya está probado.
