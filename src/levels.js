// Orden de los niveles del juego. Cada nivel usa un enemigo del registro y una de sus variantes;
// el número de oleadas lo marca el enemigo.
// Asteroides: salen en todos los niveles con las rocas por minuto de AST_DEFAULTS.arate. Para cambiarlo en un
// nivel, ponle `ast: <rocas por minuto>` (con `ast: 0`, ninguna).
// Campos de asteroides (enemy: 'campo'): 1 Grava, 2 Pedregal, 3 Rocas gigantes; en ellos no salen rocas sueltas.
// Jefe final (enemy: 'jefe'): el Núcleo, el último nivel, sin rocas sueltas.
// Orden de Berto: murciélagos, zigzagueantes de la misma variante y campo, tres veces, y el jefe al final.
export const LEVELS = [
  { enemy: 'murcielago', variant: 1 },
  { enemy: 'zigzag', variant: 1 },
  { enemy: 'campo', variant: 1 },
  { enemy: 'murcielago', variant: 2 },
  { enemy: 'zigzag', variant: 2 },
  { enemy: 'campo', variant: 2 },
  { enemy: 'murcielago', variant: 3 },
  { enemy: 'zigzag', variant: 3 },
  { enemy: 'campo', variant: 3 },
  { enemy: 'jefe', variant: 1, ast: 0 }
];
