# Enemigo: jefe final (el Núcleo)

**Estado:** hecha (Berto, 2026-12-23: "por el momento está bien"; quizá lo cambie o añada más jefes)
**Rama:** enemigo-jefe
**Fecha:** 2026-12-22

## Ficha (se aprueba antes de escribir código)
- **Idea en una frase:** un núcleo pequeño protegido por un anillo de orbes. Cada vez que le aciertas, uno de sus
  orbes se suelta y sale a cazarte dando vueltas; sin orbes, el siguiente disparo lo mata, pero antes de ganar hay
  que derribar los orbes que siguen sueltos.
- **Nombre:** "el Núcleo" (propuesta; cámbialo si quieres).
- **Aspecto** (pixel art original):
  - Núcleo: un círculo de unos 42 px, violeta y magenta con un centro brillante que late.
  - Orbes: círculos pequeños, de unos 15 px, cian y blancos.
  - Al recibir un golpe, el núcleo parpadea en blanco.
- **Movimiento del núcleo:** sube y baja despacio y también se mueve de lado, más despacio todavía. Rebota en los
  bordes de su zona, así que dibuja recorridos que no se repiten igual.
  - Nunca baja a la altura de la nave: como mucho a 490 px desde arriba (la nave está a ~596).
  - Sus orbes sí llegan: el anillo de fuera, con el núcleo abajo, alcanza la altura de la nave.
  - De lado no se acerca tanto al borde como para que el anillo de fuera se salga de la pantalla.
- **Orbes que giran:** 12 como mínimo (al empezar, 12), en dos anillos: la mitad en uno interior (al empezar, 55 px)
  y la otra mitad en uno exterior (al empezar, 100 px). En el laboratorio se elige la **formación**, para probar
  maneras de que se mezclen:

  | Formación | Cómo se mueven |
  |---|---|
  | Contrarios | los dos anillos giran en sentidos opuestos: los huecos se abren y se cierran |
  | Mismo sentido | giran hacia el mismo lado, el de fuera más despacio: los huecos se alinean de vez en cuando |
  | Trenzados | todos en una vuelta, pero cada orbe pasa del anillo de dentro al de fuera y vuelve, alternando con sus vecinos: se cruzan como una trenza |
  | Flor | una sola vuelta con forma de flor (pétalos que entran y salen) que gira entera |

- **Defensa:**
  - Los orbes que giran paran tus balas y no se rompen: hay que colar la bala por un hueco.
  - Cuando se sueltan orbes, los que quedan se vuelven a repartir por igual en su anillo: el anillo se cierra, pero
    con menos orbes los huecos son más grandes.
  - El giro va algo más rápido por cada orbe perdido (barra; con 0 no acelera).
- **Al acertar al núcleo:**
  1. Sale un **rayo** (una línea quebrada que parpadea) del núcleo a cada orbe que se va a soltar: los más cercanos
     a tu nave. Dura medio segundo; mientras, el núcleo no recibe más golpes y esos orbes cambian de color.
  2. **Cada golpe suelta varios orbes** (barra; al empezar, 2). Se convierten en **orbes cazadores**.
- **Orbe cazador:**
  - Sale **lanzado hacia un punto cerca de tu nave**, a un lado de ella (no directo a ti), con una velocidad inicial.
  - Desde ahí, **tu nave lo atrae como un punto de gravedad** y el orbe **la orbita** dando vueltas alrededor
    hasta que te da o lo destruyes.
  - El punto que atrae va con tu nave pero un poco por encima de ella (al empezar, 110 px): así la órbita pasa por
    tu altura sin perderse por debajo de la pantalla.
  - La atracción crece con la distancia, así que el orbe nunca se escapa. Si sale de la pantalla un momento, vuelve.
  - Muere con una bala. Puede haber varios cazadores a la vez: cada golpe suelta varios, y los que no derribes se
    van sumando.
- **Cómo se gana:**
  - El núcleo aguanta hasta que se suelta su último orbe. Con 12 orbes y 2 por golpe, son 6 golpes; el siguiente lo
    mata (con una explosión grande).
  - El nivel acaba cuando el núcleo ha muerto y no queda ningún orbe cazador. Entonces sale "¡VICTORIA!".
- **Disparo:** ninguno aparte de los orbes cazadores.
- **Qué mata:** tocar el núcleo, un orbe que gira o un orbe cazador.
- **En el juego:** nivel 7, el último, después de Rocas gigantes. En este nivel no salen rocas sueltas.
  Al morir se repite el nivel desde el principio, con todos los orbes (la regla de siempre: se repite la oleada).
  Antes del jefe cae la ficha de final de nivel de Rocas gigantes, como en cualquier otro nivel.
- **Laboratorio:** fase "Jefe final" en *Fases del juego*. Tiene botones para la formación, "Empezar de cero" y
  "Darle al núcleo", que simula un acierto para ver el rayo sin apuntar. Barras (prefijo `JEFE_`):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Número de orbes | 12 | 12 – 24 |
  | Radio del anillo interior / exterior | 55 / 100 | 30 – 160 |
  | Velocidad de giro (vueltas por segundo) | 0,3 | 0,05 – 1,5 |
  | Aceleración del giro por orbe perdido | 0,03 | 0 – 0,2 |
  | Velocidad vertical / lateral del núcleo | 0,5 / 0,25 | 0 – 2 |
  | Altura mínima / máxima del núcleo | 100 / 490 | 40 – 520 |
  | Orbes que se sueltan por golpe | 2 | 1 – 4 |
  | Duración del rayo (s) | 0,5 | 0,1 – 1,5 |
  | Cazador: velocidad de lanzamiento | 3 | 0,5 – 8 |
  | Cazador: distancia al lado de la nave a la que se lanza | 70 | 0 – 200 |
  | Cazador: fuerza de la atracción | 0,0015 | 0,0002 – 0,01 |
  | Cazador: altura del punto que atrae, sobre la nave | 110 | 0 – 300 |
  | Cazador: velocidad máxima | 4 | 1 – 10 |

- **Riesgos:**
  - Con muchos orbes y dos anillos puede no haber hueco nunca: el número de orbes, los radios y la formación se ajustan.
  - Varios cazadores orbitando a la vez pueden ser demasiados. Tú marcas el ritmo: si le das rápido, tendrás muchos
    sueltos. Se ajusta con "Orbes que se sueltan por golpe".
  - Un cazador con una órbita muy alargada puede pasar justo por la nave: la distancia de lanzamiento y la altura
    del punto que atrae lo controlan.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - Las balas que dan en un orbe que gira se paran y el orbe sigue.
  - Cada acierto al núcleo suelta exactamente los orbes marcados, con rayo; durante el rayo no recibe más golpes.
  - Muere al golpe siguiente a soltar el último orbe. El nivel no acaba mientras quede un cazador, y acaba al
    derribar el último.
  - El núcleo nunca sale de su zona (ni baja de su altura máxima); con el núcleo abajo, el anillo de fuera llega a
    la altura de la nave; ningún orbe que gira sale de la pantalla por los lados.
  - Los cazadores se quedan alrededor de la nave: en un rato largo no se alejan más de una distancia y siempre vuelven.
  - Las cuatro formaciones funcionan y mantienen los orbes repartidos.
  - Tocar el núcleo, un orbe o un cazador mata. Al morir se empieza de cero, con todos los orbes.
  - El bot gana al jefe siendo invulnerable. Apunto cuánto tarda.
  - La fase solo enseña su tarjeta y copia sus valores.
  Si es difícil pero justo, qué formación queda mejor y si el rayo se ve bien, lo decides tú en el laboratorio.
- **Aprobada:** ☑ 2026-12-22

## Cambios 2 (pedidos por Berto el 2026-12-22, pendientes de aprobar)
1. **Transición suave al soltar orbes.** Los orbes que quedan no saltan a su nuevo sitio: cada uno se desliza desde
   donde está hasta su hueco nuevo (barra *Tiempo para recolocarse*, al empezar 0,6 s; rango 0 – 2).
2. **Cazadores que siempre suben y bajan.** Ahora se quedan en horizontal porque la nave, al moverse de lado, arrastra
   el punto que los atrae y les da empuje lateral, y el tope de velocidad les va quitando el vertical. Cambio: el
   empuje de lado sigue igual (el lanzamiento y las vueltas que te gustan), pero cada cazador **mantiene su viaje de
   arriba abajo**: si se le queda corto, se le da impulso, y si se pasa, se frena. Barras nuevas:
   *Cazador: cuánto sube sobre la nave* (al empezar 200 px; 50 – 400) y *Cazador: cuánto baja bajo la nave* (al empezar
   20 px; 0 – 40, porque la nave está casi abajo del todo y más abajo se saldría de la pantalla). Sustituyen a
   *Altura del punto que atrae*.
3. **Respiración del anillo.** El radio de fuera va y viene solo entre el de dentro y el de fuera (de 50/50 a 50/90 y
   vuelta): cerrado casi no hay huecos y abierto sí, así que hay que esperar el momento. Vale para todas las
   formaciones; en trenzados, la trenza se aplana y se abre. Barra *Respiración: segundos por ciclo* (al empezar 4 s;
   rango 0 – 10; 0 = no respira).
4. **Escudo de dos capas.** Las dos capas violetas del núcleo son un escudo. Mientras tenga escudo, los aciertos no
   sueltan orbes: la capa parpadea, y al llegar a sus golpes se rompe con unas chispas y desaparece del dibujo.
   Rotas las dos, cada acierto lanza el rayo y suelta orbes como ahora. Barra *Golpes por capa* (al empezar 3; 1 – 10).
   El laboratorio enseña en la línea de arriba cuántas capas quedan.
   - Propuesta (decide Berto): al romperse cada capa, la caja de impacto del núcleo se encoge con el dibujo
     (18 → 14 → 10 px), así que cada vez cuesta más acertar. Si no, se queda igual que ahora.
- **Duración del combate con tus ajustes:** 2 capas × 3 + 24 orbes de 1 en 1 + el último = 31 aciertos, y 24
  cazadores en total. Puede ser largo: se ajusta con *Golpes por capa* y *Orbes que se sueltan por golpe*.
- **Bot:** los orbes se recolocan sin saltos (ningún orbe se mueve más de unos píxeles de un paso al siguiente);
  los cazadores, en un rato largo, siguen pasando por encima y a la altura de la nave; el radio de fuera va de 50 a 90
  y vuelve; con escudo los aciertos no sueltan orbes y cada capa se rompe a sus golpes; el resto de reglas sigue igual.
- **Respuesta de Berto (2026-12-22):**
  - El núcleo, en su punto más bajo, tiene que llevar sus orbes **hasta abajo de la pantalla**: así limitan por
    dónde se mueve la nave. La altura máxima del núcleo pasa a 550 (550 + 90 = 640, el borde de abajo) y la barra
    llega hasta 600. El núcleo sigue sin bajar a la altura de la nave.
  - No importa que los cazadores se salgan de la pantalla: calcular dónde están fuera es parte de la gracia.
    Suben y bajan alrededor de la nave (al empezar, 120 px por encima y 120 por debajo; barras de 0 a 400 y de 0 a 300).
  - Sí al núcleo que se encoge al romperse cada capa.
- **Aprobados los cambios 2:** ☑ 2026-12-22

## Checklist
- [x] `src/enemies/jefe.js` con `JEFE_DEFAULTS`, registrado en `src/enemies/index.js` (con su regla de fin de oleada)
- [x] Fase "Jefe final" y tarjeta en el laboratorio; las barras arrancan con los `JEFE_DEFAULTS`
- [x] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba
- [x] Berto pega los ajustes y pasan a `JEFE_DEFAULTS`
- [x] Nivel 7 en `src/levels.js`; el bot gana el juego entero
- [x] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
2026-12-22, formación elegida: **trenzados**.
```
{"fase":"jefe","jn":24,"jr1":50,"jr2":90,"jgiro":0.35,"jacel":0.03,"jvy":0.5,"jvx":0.25,"jymin":40,"jymax":490,"jsuelta":1,"jrayo":0.2,"jlv":7,"jldist":70,"jgrav":0.001,"jalt":0,"jvmax":4,"forma":"trenzados","comunesCambiados":{"lentos":"Nada","rapidos":"Central"}}
```
Pasan a `JEFE_DEFAULTS` al programar los cambios 2 (los `comunesCambiados` son del disparo del laboratorio: no se tocan).

2026-12-22, cambios 2 probados, "Así está listo" (solo cambia `jcapa`: 6):
```
{"fase":"jefe","jn":24,"jr1":50,"jr2":90,"jgiro":0.35,"jacel":0.03,"jresp":4,"jtrans":0.6,"jvy":0.5,"jvx":0.25,"jymin":40,"jymax":550,"jcapa":6,"jsuelta":1,"jrayo":0.2,"jlv":7,"jldist":70,"jgrav":0.001,"jsube":120,"jbaja":120,"jvmax":4,"forma":"trenzados"}
```

## Pruebas
Laboratorio (2026-12-22), `node tools/probar.mjs` (extracto; todo lo demás también en verde):
```
  ✔ escenario "jefe": aparecen enemigos (máx 13) y todo se mueve con números válidos
  ✔ jefe final: los orbes paran balas, cada acierto lanza el rayo y suelta los orbes marcados, muere al acierto siguiente al último orbe, sin victoria mientras queden cazadores (uno por bala), el núcleo no sale de su zona y su anillo llega a la nave, los cazadores no se escapan (máx 333 px del punto que atrae), formaciones repartidas (separación mínima: contrarios 45, mismo 45, trenzados 40, flor 34), tocar mata y morir empieza de cero
  ✔ fase "jefe": solo se ven sus tarjetas (cJefe) y los comunes plegados
  ✔ fase "jefe": copiar lleva sus valores y no los de otras fases
  ✔ sin errores en la consola

✔ Todo correcto
```
Capturas (`--capturas`): `lab-jefe-rayo.png`: núcleo con 12 orbes cian en dos anillos y dos rayos en zigzag
hacia los dos orbes marcados (naranja). `lab-jefe-cazadores.png`: tras 3 aciertos, 6 orbes en el anillo y 6
cazadores rosas dando vueltas alrededor de la nave; el núcleo abajo, en su altura máxima.

Cambios 2 en el laboratorio (2026-12-22), `node tools/probar.mjs` (extracto; todo lo demás también en verde):
```
  ✔ sin errores en la consola
  ✔ escenario "jefe": aparecen enemigos (máx 25) y todo se mueve con números válidos
  ✔ escenario "jefe": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ jefe final: los orbes paran balas, el escudo de 2 capas no suelta orbes y al romperse el núcleo encoge, luego cada acierto lanza el rayo y suelta los orbes marcados, muere al acierto siguiente al último orbe, sin victoria mientras queden cazadores (uno por bala), el núcleo no sale de su zona y su anillo llega al borde de abajo, el anillo respira, los orbes se recolocan sin saltos (máx 3.9 px por paso; sin transición 11.7), los cazadores no se escapan (pasado el lanzamiento, máx 122 px) y siempre suben y bajan por la nave, formaciones repartidas (separación mínima: contrarios 26, mismo 26, trenzados 18, flor 14), tocar mata y morir empieza de cero
  ✔ fase "jefe": solo se ven sus tarjetas (cJefe) y los comunes plegados
  ✔ fase "jefe": copiar lleva sus valores y no los de otras fases
  ✔ sin errores en la consola
✔ Todo correcto
```
Capturas: `lab-jefe-rayo.png`: escudo roto (núcleo pequeño), 24 orbes en trenza cerrada casi en un círculo de 50 px
y el rayo hacia el orbe más cercano a la nave. `lab-jefe-cazadores.png`: 18 orbes en una trenza medio abierta y
6 cazadores alrededor de la nave, dos por debajo de ella.

Al juego (2026-12-22), `node tools/probar.mjs --capturas` (extracto; todo lo demás también en verde):
```
  ✔ jefe en el juego: es el último nivel, sin rocas sueltas, empieza con todos los orbes y el escudo entero, romper una capa (6 golpes) suma puntos sin soltar orbes, un cazador mata y morir lo empieza de cero
  ✔ nivel 1 (murcielago v1), oleada 1: el bot la limpia en 9.2 s · máx 5 balas enemigas · 12 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 2: el bot la limpia en 8.4 s · máx 6 balas enemigas · 8 bombas, 0 dirigidas
  ✔ nivel 1 (murcielago v1), oleada 3: el bot la limpia en 16.9 s · máx 12 balas enemigas · 33 bombas, 0 dirigidas
  ✔ nivel 2 (campo v1), oleada 1: el bot la limpia en 81.3 s · máx 52 rocas en pantalla · rompió 110 · cogió 3 fichas
  ✔ nivel 3 (murcielago v2), oleada 1: el bot la limpia en 8.8 s · máx 5 balas enemigas · 8 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v2), oleada 2: el bot la limpia en 8.3 s · máx 8 balas enemigas · 12 bombas, 1 dirigidas
  ✔ nivel 3 (murcielago v2), oleada 3: el bot la limpia en 29.0 s · máx 17 balas enemigas · 68 bombas, 23 dirigidas
  ✔ nivel 4 (campo v2), oleada 1: el bot la limpia en 83.0 s · máx 61 rocas en pantalla · rompió 182 · cogió 1 ficha
  ✔ nivel 5 (murcielago v3), oleada 1: el bot la limpia en 8.9 s · máx 5 balas enemigas · 7 bombas, 2 dirigidas
  ✔ nivel 5 (murcielago v3), oleada 2: el bot la limpia en 7.8 s · máx 8 balas enemigas · 10 bombas, 0 dirigidas
  ✔ nivel 5 (murcielago v3), oleada 3: el bot la limpia en 21.7 s · máx 16 balas enemigas · 66 bombas, 14 dirigidas
  ✔ nivel 6 (campo v3), oleada 1: el bot la limpia en 78.5 s · máx 76 rocas en pantalla · rompió 239 · cogió 2 fichas
  ✔ nivel 7 (jefe v1), oleada 1: el bot la limpia en 164.7 s · máx 6 cazadores a la vez
  ✔ al acabar la última oleada sale la pantalla de victoria
  ✔ sin errores en la consola
  ✔ las barras arrancan con los valores de los *_DEFAULTS
  ✔ escenario "jefe": aparecen enemigos (máx 25) y todo se mueve con números válidos
  ✔ escenario "jefe": sus enemigos usan la caja de impacto del murciélago del juego
  ✔ jefe final: los orbes paran balas, el escudo de 2 capas no suelta orbes y al romperse el núcleo encoge, luego cada acierto lanza el rayo y suelta los orbes marcados, muere al acierto siguiente al último orbe, sin victoria mientras queden cazadores (uno por bala), el núcleo no sale de su zona y su anillo llega al borde de abajo, el anillo respira, los orbes se recolocan sin saltos (máx 3.9 px por paso; sin transición 11.7), los cazadores no se escapan (pasado el lanzamiento, máx 122 px) y siempre suben y bajan por la nave, formaciones repartidas (separación mínima: contrarios 26, mismo 26, trenzados 18, flor 14), tocar mata y morir empieza de cero
  ✔ fase "jefe": solo se ven sus tarjetas (cJefe) y los comunes plegados
  ✔ fase "jefe": copiar lleva sus valores y no los de otras fases
  ✔ sin errores en la consola
✔ Todo correcto
```
- **Bot contra el jefe:** gana en 131 – 165 s según la partida (dos pasadas), con 6 – 7 cazadores a la vez como mucho.
  Es el nivel más largo (los campos, unos 80 s), así que el bot tiene 6 minutos para el jefe y 3 para los demás.
- **Fallo encontrado por el bot y arreglado:** un cazador podía quedarse plano a la altura de la nave, temblando
  sin subir ni bajar (el empujón iba hacia el centro de su viaje y cambiaba de sentido al cruzarlo). Ahora empuja
  hacia donde ya iba y vuelve a subir y bajar; el laboratorio lo comprueba con ese mismo caso.
- **Captura `juego-jefe.png`:** nivel 7 "EL NÚCLEO" abajo, el núcleo con el escudo entero y los 24 orbes en trenza
  cerrada, la nave abajo y sin rocas.

## Fuera de alcance
- Los dos enemigos nuevos que quiere Berto (specs aparte).
- Fases del jefe (que cambie de comportamiento a mitad de combate) o un segundo jefe.

## Siguiente paso
Hecha. Rama `enemigo-jefe` borrada. Cambios futuros del jefe, en una tarea nueva.
