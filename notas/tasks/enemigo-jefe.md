# Enemigo: jefe final (el Núcleo)

**Estado:** ficha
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
- **Movimiento:**
  - El núcleo sube y baja despacio por la pantalla, sin moverse de lado, entre una altura mínima y una máxima.
    Al empezar, de 90 px a 330 px desde arriba: nunca baja a la altura de la nave.
  - Los orbes lo rodean y giran a su alrededor, repartidos por igual (al empezar, 8 orbes en un círculo de 55 px).
- **Defensa:**
  - Los orbes que giran paran tus balas y no se rompen: hay que colar la bala por un hueco entre dos.
  - Cuando se suelta un orbe, los que quedan se vuelven a repartir por igual: el anillo se cierra, pero con menos
    orbes los huecos son más grandes.
  - El giro va algo más rápido por cada orbe perdido (barra; con 0 no acelera).
- **Al acertar al núcleo:**
  1. Sale un **rayo** (una línea quebrada que parpadea) del núcleo al orbe más cercano a tu nave. Dura medio
     segundo; mientras, el núcleo no recibe más golpes y ese orbe cambia de color.
  2. El orbe se suelta y se convierte en **orbe cazador**.
- **Orbe cazador:**
  - No te apunta directamente: sigue girando como cuando orbitaba, pero alrededor de un centro propio.
  - Ese centro baja por la pantalla y se va acercando poco a poco a tu posición horizontal.
  - Al salir por abajo vuelve a entrar por arriba, una y otra vez, hasta que le aciertas.
  - Muere con una bala.
- **Cómo se gana:**
  - Con N orbes, el núcleo aguanta N + 1 golpes: cada uno de los N primeros suelta un orbe, y el siguiente lo mata
    (con una explosión grande).
  - El nivel acaba cuando el núcleo ha muerto y no queda ningún orbe cazador. Entonces sale "¡VICTORIA!".
- **Disparo:** ninguno aparte de los orbes cazadores (propuesta).
- **Qué mata:** tocar el núcleo, un orbe que gira o un orbe cazador.
- **En el juego:** nivel 7, el último, después de Rocas gigantes. En este nivel no salen rocas sueltas (propuesta).
  Al morir se repite el nivel desde el principio, con todos los orbes (la regla de siempre: se repite la oleada).
  Antes del jefe cae la ficha de final de nivel de Rocas gigantes, como en cualquier otro nivel.
- **Laboratorio:** fase "Jefe final" en *Fases del juego*. Tiene un botón "Empezar de cero" y otro "Darle al núcleo",
  que simula un acierto para ver el rayo sin apuntar. Barras (prefijo `JEFE_`):

  | Barra | Inicial | Rango |
  |---|---|---|
  | Número de orbes | 8 | 2 – 16 |
  | Radio de la órbita | 55 | 35 – 120 |
  | Velocidad de giro (vueltas por segundo) | 0,35 | 0,05 – 1,5 |
  | Aceleración del giro por orbe perdido | 0,08 | 0 – 0,3 |
  | Velocidad de subida y bajada | 0,5 | 0,1 – 2 |
  | Altura mínima / máxima del núcleo | 90 / 330 | 40 – 480 |
  | Duración del rayo (s) | 0,5 | 0,1 – 1,5 |
  | Orbe cazador: velocidad de bajada | 1,2 | 0,3 – 4 |
  | Orbe cazador: radio de su giro | 45 | 0 – 120 |
  | Orbe cazador: velocidad de su giro (vueltas por segundo) | 0,5 | 0 – 2 |
  | Orbe cazador: cuánto se acerca a tu posición | 0,02 | 0 – 0,1 |

- **Riesgos:**
  - Con muchos orbes girando rápido puede no haber hueco nunca: el número de orbes, el radio y el giro se ajustan.
  - Varios cazadores a la vez pueden ser demasiados. Solo sale uno por golpe, así que tú marcas el ritmo: si le das
    rápido, tendrás muchos sueltos.
  - Un cazador que vuelve a entrar por arriba justo encima de ti: entra por arriba, con tiempo de verlo.
- **Cómo se comprueba con el bot** (`tools/probar.mjs`):
  - Las balas que dan en un orbe que gira se paran y el orbe sigue.
  - Cada acierto al núcleo suelta exactamente un orbe, con rayo; durante el rayo no recibe más golpes.
  - Con N orbes muere al golpe N + 1. El nivel no acaba mientras quede un cazador, y acaba al derribar el último.
  - El núcleo nunca sale de sus alturas; los cazadores que salen por abajo vuelven a entrar por arriba.
  - Tocar el núcleo, un orbe o un cazador mata. Al morir se empieza de cero, con todos los orbes.
  - El bot gana al jefe siendo invulnerable. Apunto cuánto tarda.
  - La fase solo enseña su tarjeta y copia sus valores.
  Si es difícil pero justo, y si el rayo se ve bien, lo decides tú en el laboratorio.
- **Aprobada:** ☐

## Checklist
- [ ] `src/enemies/jefe.js` con `JEFE_DEFAULTS`, registrado en `src/enemies/index.js` (con su regla de fin de oleada)
- [ ] Fase "Jefe final" y tarjeta en el laboratorio; las barras arrancan con los `JEFE_DEFAULTS`
- [ ] `node tools/probar.mjs --capturas` en verde con las comprobaciones de arriba
- [ ] Berto pega los ajustes y pasan a `JEFE_DEFAULTS`
- [ ] Nivel 7 en `src/levels.js`; el bot gana el juego entero
- [ ] `node tools/probar.mjs` en verde al final

## Ajustes de Berto
<!-- Pega aquí el texto de "Copiar ajustes para Claude" y la fecha. -->

## Pruebas
```
<salida>
```

## Fuera de alcance
- Los dos enemigos nuevos que quiere Berto (specs aparte).
- Fases del jefe (que cambie de comportamiento a mitad de combate) o un segundo jefe.

## Siguiente paso
Que Berto apruebe la ficha (o cambie las propuestas: nombre, sin disparo propio, sin rocas sueltas, alturas).
