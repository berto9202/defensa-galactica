// Orden de los niveles del juego. Cada nivel usa un enemigo del registro y una de sus variantes;
// el número de oleadas lo marca el enemigo.
// Asteroides: salen en todos los niveles con las rocas por minuto de AST_DEFAULTS.arate. Para cambiarlo en un
// nivel, ponle `ast: <rocas por minuto>` (con `ast: 0`, ninguna).
export const LEVELS = [
  { enemy: 'murcielago', variant: 1 },
  { enemy: 'murcielago', variant: 2 },
  { enemy: 'murcielago', variant: 3 }
];
