// Dibujos en pixel art: cada letra es un color de PAL, el punto es transparente.

export const PAL = {
  r: '#ff5a4e', y: '#ffd23f', w: '#ffffff', g: '#5df28a', c: '#36d6ff', p: '#c77dff', k: '#1a1030',
  b: '#7fb2ff', o: '#ff9a3c', d: '#2a9a55', B: '#3d6bff', m: '#ff4fd8'
};

// Convierte filas de letras en un canvas; s = tamaño de cada píxel
export function spr(rows, s = 3) {
  const c = document.createElement('canvas');
  c.width = rows[0].length * s; c.height = rows.length * s;
  const g = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(i * s, j * s, s, s); } }));
  return c;
}

export const SHIP = spr([".....w.....", ".....w.....", "....bwb....", "....bwb....", "...bbwbb...", "r..bcccb..r", "b.bbbbbbb.b", "bbbbbbbbbbb", "bb.bo.ob.bb", "....o.o...."]);
export const MINI_SHIP = spr([".....w.....", "....bwb....", "...bbwbb...", "b.bbbbbbb.b", "bbbbbbbbbbb"], 2);
