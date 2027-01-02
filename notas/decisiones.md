# Decisiones

<!-- Solo se añade al final. Una entrada por decisión. Si una decisión cambia, añade otra que la sustituya. -->

## Anteriores al arnés — Reglas de diseño del juego
- **Decisión:**
  - La nave solo se mueve en horizontal. El disparo del juego es fijo por ahora: 1 bala lenta central, máximo 2 en pantalla.
  - La bala lenta acelera y hereda parte del movimiento lateral, así que se curva. La cadencia la marca el cupo de balas.
  - Todas las balas enemigas caen con la misma gravedad. Las bombas salen en horizontal con alcance corto y su
    probabilidad es `máx × 0,5^(distancia horizontal ÷ D)`. Las balas dirigidas son tiros parabólicos que nunca salen hacia arriba.
  - Al morir, la escena se congela unos 3 s señalando lo que te mató y se repite la **oleada** en curso.
    Los puntos vuelven a los que había al empezar esa oleada.
  - Pantalla lógica de 480×640; los mandos táctiles (barra + FUEGO) van debajo.
- **Porqué:** decididas por Berto probando en el laboratorio. `tools/probar.mjs` vigila las que se pueden medir.

## 2026-12-19 — Arnés de trabajo
- **Decisión:** la memoria va en `notas/`; las pruebas en `tools/probar.mjs` con Playwright instalado fuera del repo
  (`~/.local/share/dg-pruebas`); cada enemigo o nivel pasa por spec aprobada → escenario de laboratorio → juego;
  una rama por tarea y permiso antes de cada push.
- **Porqué:** que cada entrega llegue comprobada y que Berto apruebe el diseño y ajuste el tacto en el laboratorio.
- **Alternativas descartadas:** `docs/` para las notas (se publicaría en GitHub Pages); Playwright como dependencia
  del repo (el juego debe seguir sin npm); entregar directo a `main` (el padre podría recibir cosas a medio ajustar).

## 2026-12-19 — Colisiones con la nave según el dibujo
- **Decisión:** las balas y bombas enemigas matan si su centro cae sobre un píxel de la nave; los enemigos, si algún
  píxel de su dibujo toca uno de la nave. Lo hace `src/core/collision.js`, igual en el juego y en el laboratorio.
  Los enemigos nuevos no necesitan caja de choque: basta con su dibujo (`e.spr`).
- **Porqué:** con la caja central de antes las alas no colisionaban (solo contaban 13 de los 33 px de ancho).
- **Alternativas descartadas:** colisión exacta con cualquier píxel de la bala (los roces matarían); caja ancha (mataría en los huecos).

## 2026-12-20 — Caja de impacto de las balas del jugador: una por enemigo, igual en juego y laboratorio
- **Decisión:** cada enemigo lleva en su ficha de `src/enemies/index.js` su caja de impacto (`hitW`, `hitH`:
  distancia al centro). El juego y el laboratorio la usan con la misma función, `shotHitsEnemy`. Los dibujos de
  prueba del laboratorio (cangrejo, pájaro, dardo, ojo) usan la del murciélago (36×24 px). Un enemigo nuevo tiene
  que traer su caja en la ficha, y si aparece en el laboratorio se añade a `LAB_FICHA` en `src/lab/main.js`.
- **Porqué:** el laboratorio usaba 34×28 escrito a mano y el juego 36×24; lo que se probaba no era lo que se jugaba.
  Con unos 20 enemigos de tamaños distintos, cada uno debe probarse con su golpe real.
- **Alternativas descartadas:** una sola medida para todos (se queda corta con enemigos grandes o pequeños);
  dejarlo como estaba.

## 2026-12-20 — El disparo lo marcan las fichas (sustituye a "el disparo del juego es fijo")
- **Decisión:** se empieza con 1 bala lenta central anclada. Al limpiar una oleada puede caer una ficha desde arriba
  (probabilidad 0,35; tras la última oleada de un nivel, siempre; tras la última del juego, ninguna) a 1,4 px por
  fotograma, y hay que cogerla con la nave. Con fichas se compran (1) y se anclan (2) las mejoras Lento 1-3,
  Rápido 1-3 y Combinado 1-3, siempre por orden; el Combinado N pide Lento N y Rápido N, y usar lentas y rápidas a la
  vez pide el Combinado del número mayor. Al morir se pierde lo no anclado y las fichas guardadas, y pasas al mejor
  disparo anclado (más balas; si empatan, más rápidas). El menú para el juego y se abre al coger una ficha, con el
  botón FICHAS (debajo de FUEGO), con la tecla F o desde la pausa. Todo en `src/core/fichas.js`, igual en juego y laboratorio.
- **Porqué:** riesgo y recompensa: la ficha cae mientras entra la oleada siguiente, y anclar cuesta el doble pero
  protege el disparo que quieres. Diseñado por Berto y aprobado en `notas/tasks/fichas-disparo.md`.
- **Alternativas descartadas:** ficha que cae del último enemigo (Berto prefiere desde arriba, mezclada con la
  oleada siguiente); sumarla sola al acabar la oleada (sin riesgo); el botón FICHAS sobre la pantalla (tapa el juego).

## 2026-12-20 — Coger una ficha no abre el menú
- **Decisión:** al coger una ficha suena y se suma al contador, pero el juego sigue. El menú de fichas solo se abre a
  mano: botón FICHAS, tecla F o desde la pausa. Sustituye a "se abre solo al coger una ficha" de la decisión de fichas.
- **Porqué:** Berto jugando: abrir el menú justo al cogerla rompía el ritmo y al volver te mataban varias veces.

## 2026-12-21 — Las tareas se unen a `main` sin preguntar (sustituye a "permiso para unir a main")
- **Decisión:** cada tarea sigue en su rama, creada desde `main`, pero cada entrega con `tools/probar.mjs` en verde
  se une a `main` sin pedir permiso. La rama sigue viva mientras Berto ajusta y se borra cuando la valida.
  Sigue haciendo falta permiso para `git push` y para borrar ficheros.
- **Porqué:** Berto trabaja solo y en orden, y al final siempre pedía unir y borrar la rama: preguntar cada vez
  frenaba el trabajo y daba pie a líos entre ramas.
- **Alternativas descartadas:** trabajar directamente en `main` (se pierde la rama donde ir ajustando la tarea).

## 2026-12-21 — Push sin preguntar (completa la anterior)
- **Decisión:** tras cada commit se hace push de la rama, y de `main` cuando se une, sin pedir permiso. Al validar
  una tarea su rama se borra también en GitHub. Solo borrar ficheros sigue necesitando permiso.
- **Porqué:** Claude trabaja en un servidor y Berto lee las fichas y notas nuevas desde la app de GitHub o el
  navegador, sin depender del chat.

## 2026-12-21 — El laboratorio se organiza por fases
- **Decisión:** el laboratorio empieza con "¿Qué quieres probar?" y recuerda la última fase elegida (solo la fase, no
  los valores: los `*_DEFAULTS` siguen siendo la única fuente de verdad). Cada fase de `SC` lista sus tarjetas; solo
  esas se ven y solo sus valores se copian. Los ajustes comunes van plegados al final y se copian solo si cambian.
  Un enemigo nuevo trae su tarjeta y su fase en el grupo "Fases del juego".
- **Porqué:** con cada enemigo el laboratorio crecía en barras y costaba encontrar la fase a probar; el texto copiado
  llevaba valores de todo.
- **Alternativas descartadas:** copiar siempre los comunes (llena el texto de valores repetidos) o no copiarlos nunca
  (se perdería lo que Berto toque); recordar también los valores de las barras (chocaría con los `*_DEFAULTS`).

## 2026-12-21 — Los dibujos se pueden repintar y la colisión no lee píxeles
- **Decisión:** todo dibujo que se pinte una vez y se copie en cada fotograma se crea con `sprCanvas`/`spr`
  (`src/core/sprites.js`), que lo repinta al volver a la pestaña. La forma de colisión sale de las filas de letras.
- **Porqué:** el navegador puede vaciar esos canvas con la pestaña en segundo plano: la nave y los enemigos
  desaparecían y la nave podía quedarse sin forma de colisión.

## 2026-12-21 — Asteroides: un elemento en todos los niveles, no una fase
- **Decisión:** los asteroides (`src/enemies/asteroide.js`, registrados en `ELEMENTS` de `src/enemies/index.js`) van
  en `G.ast`, aparte de los enemigos: no cuentan para acabar la oleada, siguen al cambiar de oleada y se borran al
  morir. Salen en todos los niveles con `AST_DEFAULTS.arate` rocas por minuto; un nivel lo cambia con `ast` en
  `src/levels.js` (0 = ninguna). Un golpe los parte; los trozos salen con dirección y velocidad nuevas al azar y
  siempre bajan. Paran las balas del jugador; las balas enemigas y los enemigos los atraviesan. Ahora pueden caer
  varias fichas a la vez (`F.drops`).
- **Porqué:** Berto quiere que sea algo que pasa constantemente, pero poder quitarlo en un nivel donde las balas
  vayan justas. Los trozos que heredaban la velocidad aceleraban y se apartaban siempre de la nave.
- **Alternativas descartadas:** asteroides como fase propia (serán el campo de asteroides, otra spec); máximo de rocas
  en pantalla (lo limita la frecuencia); que paren balas enemigas o choquen con enemigos.

## 2026-12-22 — Campos de asteroides intercalados; cada enemigo dice cuándo acaba su oleada
- **Decisión:** el juego tiene 6 niveles: Murciélagos 1, Grava, Murciélagos 2, Pedregal, Murciélagos 3 y Rocas
  gigantes (`src/levels.js`). Un campo (`src/enemies/campo.js`, enemigo `campo` con variantes 1-3) es una sola oleada
  sin enemigos: entran rocas lentas y casi en vertical durante `cdur` s y acaba cuando no queda ninguna; no se
  enseña el tiempo. Sus trozos siguen las reglas de las rocas sueltas. En un campo no salen rocas sueltas. Al morir
  el campo empieza de cero (la regla de siempre). La oleada de los murciélagos acaba sin enemigos; la del campo con
  su propia regla (`campo.acabado`).
- **Porqué:** Berto: "eres tú quien entra en el campo", hay que hacerse hueco; y quiere intercalar campos y
  enemigos, con un jefe final y más enemigos entre los campos más adelante.
- **Alternativas descartadas:** tramos con densidad creciente y barra de progreso (Berto prefiere no saber cuánto
  falta); seguir el campo tras morir; rocas rápidas que "atacan".

## 2026-12-22 — El jefe final cierra el juego
- **Decisión:** el Núcleo es el nivel 7, el último, sin rocas sueltas (`ast: 0`). Su oleada acaba con su propia
  regla (núcleo muerto y ningún cazador). Escudo de dos capas, anillo que respira, orbes que se recolocan sin saltos
  y cazadores que mantienen su viaje de arriba abajo alrededor de la nave (pueden salirse de la pantalla).
  El bot tiene 6 minutos para ganarle (3 en el resto de oleadas).
- **Porqué:** Berto quiere un combate final largo y por capas: primero romper el escudo, luego soltar los orbes uno a
  uno y derribar los cazadores. El anillo debe llegar al borde de abajo para limitar por dónde va la nave.
- **Alternativas descartadas:** cazadores atraídos por un punto sobre la nave sin más (se quedaban en horizontal);
  anillo de tamaño fijo; núcleo sin escudo.

## 2026-12-23 — Laboratorio de ideas aparte para los enemigos nuevos
- **Decisión:** los enemigos de prueba viven en `src/ideas/` y en su propia página (`docs/ideas.html`), no en
  `src/enemies/` ni en el laboratorio de siempre. Cada uno es una ficha (`IDEA_<NOMBRE>`) de la que salen su botón, su
  tarjeta y sus barras; el motor de la página es común. Tienen su propia bala enemiga (sin la gravedad común) y todos
  acaban yéndose, para que ninguna oleada se atasque. Al elegir uno, pasa a `src/enemies/` con `nuevo-enemigo`.
- **Porqué:** Berto quiere una lluvia de ideas con muchos enemigos (20 o más) sin tener que aprobar cada ficha ni
  cargar el juego ni el laboratorio de siempre con lo que quizá no se use.
- **Alternativas descartadas:** meterlos como fases del laboratorio de siempre (22 tarjetas a mano y más ajustes
  comunes); escribir una ficha por enemigo antes de probarlo.

## 2026-12-29 — Portada de laboratorios y un laboratorio por enemigo
- **Decisión:** los laboratorios viven en `docs/lab/`: una portada con un cuadrado por laboratorio, el inicial, la lluvia
  de ideas y uno propio por enemigo (`/lab/enemigo-<nombre>`, con nombre y no con número). La lista está en `src/labs.js`.
  Un enemigo nuevo estrena su laboratorio y ya no se añade al inicial. Las direcciones de antes redirigen.
- **Porqué:** Berto quiere abrir desde cada tarjeta de Trello solo lo que toca probar en ella.
- **Alternativas descartadas:** direcciones sin `.html` en el disco (carpetas con `index.html`): no se abren con doble
  clic; un laboratorio por cada una de las 22 ideas (lo tendrá cada una al elegirla).

## 2026-12-29 — Las tareas se llevan en Trello
- **Decisión:** el estado de cada tarea vive en el tablero "Defensa galáctica dev" y la spec en el repo, enlazada desde la
  tarjeta. Berto mueve las tarjetas para aprobar; Claude avanza las que le tocan cuando le dice "revisa Trello"
  (skill `revisar-trello`) y firma con "🤖 Claude", porque los dos usan la cuenta de Berto.
- **Porqué:** Berto quiere ver el proyecto entero e ir cerrando tareas sin una conversación larga para cada una.
- **Alternativas descartadas:** spec completa también en la tarjeta (dos copias que se separan); aprobar con un comentario
  (es ambiguo); lanzarlo solo, por ahora: lo lanza Berto.

## 2026-12-30 — Lenguaje común y ronda de eliminación
- **Decisión:** las palabras para hablar del juego están en `notas/lenguaje.md`, que se carga en cada sesión. La regla
  general es la ronda de eliminación: los enemigos no se van hasta que los eliminas, salvo en los campos. Cambia lo
  decidido el 2026-12-23 ("todos acaban yéndose") para todo enemigo nuevo y para cada idea que se elija.
- **Porqué:** Berto quiere que todos entendamos lo mismo en las tarjetas y que las oleadas se ganen eliminando.
- **Nivel y fase** (Berto, en Trello): el conjunto de oleadas, campo o boss se llama *nivel*, como ya hacía el juego;
  *fase* se guarda para las etapas de un mismo enemigo, p. ej. un boss con 2 fases.
- **Alternativas descartadas:** cambiar "NIVEL" por "FASE" en la pantalla; pasar los 22 enemigos del laboratorio de ideas a
  ronda de eliminación (se quedan como están).

## 2026-12-30 — Siempre hay un hueco, y se comprueba
- **Decisión:** en los Zigzagueantes, la nave puede esquivar toda oleada sin eliminar a nadie (solo se permite que no en la
  última de la variante más difícil). `tools/probar.mjs` lo calcula paso a paso con la velocidad real de la nave. En la oleada 3
  tampoco vale quedarse pegado a la pared. Un enemigo de `src/ideas/` puede tener ya `variantes` y `huecos`, y su
  laboratorio enseña el selector y las zonas libres.
- **Porqué:** Berto quiere que se aprenda dónde colocarse; un golpe inevitable, o una esquina siempre segura, lo estropea.
- **Alternativas descartadas:** los primeros cruces de la ficha (en la variante 3, los exactos de la captura): dejaban
  libres las esquinas.
- **Ampliada el mismo día:** el hueco se mide con 15 px de sobra a cada lado de la nave (Berto no podía moverse
  con 12 y dio por buenos 18). Que un jugador perfecto pueda pasar no basta.

## 2027-01-02 — A los enemigos se les tiene que ver venir
- **Decisión:** en los enemigos con laboratorio propio, ninguno puede darte sin llevar antes al menos 0,7 s a la vista. Lo mide
  `tools/probar.mjs` en todas las oleadas. El pico de los Zigzagueantes (0,05 s) se cambia por un embudo que entra por
  debajo de media pantalla (1,1 s). Lo que se prueba sin tocar el juego va en `ZZ_EN_PRUEBAS`.
- **Porqué:** a Berto el pico le parecía injusto: había hueco, pero no tiempo para verlo. El embudo bajo es elección suya.
- **Alternativas descartadas:** espiral, pico del revés y embudo con picos; exigir 1 s (la variante 2, aprobada, da 0,78 s).
