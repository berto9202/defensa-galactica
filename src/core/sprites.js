// Dibujos en pixel art: cada letra es un color de PAL, el punto es transparente.

export const PAL = {
  r: '#ff5a4e', y: '#ffd23f', w: '#ffffff', g: '#5df28a', c: '#36d6ff', p: '#c77dff', k: '#1a1030',
  b: '#7fb2ff', o: '#ff9a3c', d: '#2a9a55', B: '#3d6bff', m: '#ff4fd8',
  // rocas: gris (a), gris oscuro (A), brillo (l), marrón (n), marrón oscuro (N), marrón claro (q)
  a: '#8a8496', A: '#56506a', l: '#c4bfd0', n: '#8f6b4c', N: '#5a4231', q: '#b8916a'
};

// Los dibujos se pintan una vez en un canvas aparte y luego se copian en cada fotograma. Al dejar la pestaña
// en segundo plano, el navegador puede vaciar esos canvas para ahorrar memoria (la nave, los enemigos y las
// fichas desaparecían, pero no las balas, que se pintan de cero cada fotograma). Por eso cada dibujo apunta
// cómo pintarse y se repinta al volver a la pestaña o cuando el navegador avisa de que ha recuperado el canvas.
const SPR_TODOS = [];   // { c: canvas, repinta: función que lo vuelve a pintar }
export function sprCanvas(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  // willReadFrequently: el canvas vive en memoria normal y no en la tarjeta gráfica, que es la que se vacía
  const g = c.getContext('2d', { willReadFrequently: true });
  const repinta = () => { g.clearRect(0, 0, w, h); pintar(g); };
  c.addEventListener('contextrestored', repinta);
  SPR_TODOS.push({ c, repinta }); repinta();
  return c;
}
export function sprRepintar() { for (const d of SPR_TODOS) d.repinta(); }
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sprRepintar(); });
  addEventListener('pageshow', sprRepintar);
}

// Convierte filas de letras en un canvas; s = tamaño de cada píxel. Guarda las filas en c.filas
// para que la colisión no dependa de los píxeles del canvas.
export function spr(rows, s = 3) {
  const c = sprCanvas(rows[0].length * s, rows.length * s, g =>
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(i * s, j * s, s, s); } })));
  c.filas = rows; c.escala = s;
  return c;
}

// Solo para tools/probar.mjs: vaciar todos los dibujos (como hace el navegador) y contar sus píxeles pintados
export const SPR_PRUEBA = {
  vaciar: () => { for (const { c } of SPR_TODOS) c.getContext('2d').clearRect(0, 0, c.width, c.height); },
  pixeles: () => SPR_TODOS.reduce((n, { c }) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }, 0)
};

export const SHIP = spr([".....w.....", ".....w.....", "....bwb....", "....bwb....", "...bbwbb...", "r..bcccb..r", "b.bbbbbbb.b", "bbbbbbbbbbb", "bb.bo.ob.bb", "....o.o...."]);
export const MINI_SHIP = spr([".....w.....", "....bwb....", "...bbwbb...", "b.bbbbbbb.b", "bbbbbbbbbbb"], 2);
