// Medidas de la pantalla y utilidades comunes.
// La pantalla lógica mide siempre 480×640; el canvas se escala con CSS.
export const W = 480, H = 640;
export const PY = H - 44;                 // altura fija de la nave del jugador
export const TAU = Math.PI * 2;
export const FONT = '"Press Start 2P",monospace';
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const rnd = (a, b) => a + Math.random() * (b - a);
