// Lista de laboratorios: de aquí salen los cuadrados de la portada (docs/lab/index.html) y las páginas de docs/lab/.
// La leen tools/build.mjs y tools/probar.mjs además de la portada, así que aquí solo van datos (nada de imports).
//
// Para dar a un enemigo su propio laboratorio, añade una línea:
//   { slug: 'enemigo-<nombre>', modulo: 'src/ideas/<nombre>.js', ficha: 'IDEA_<NOMBRE>', estado: 'probar' }
//   slug: su dirección (/lab/enemigo-<nombre>) · modulo y ficha: dónde está el enemigo (cómo es uno: src/ideas/comun.js);
//   al pasar al juego, el módulo se muda a src/enemies/
//   estado: 'probar' (Berto aún lo está probando) o 'juego' (ya está en el juego)
// El nombre, la frase y el dibujo del cuadrado salen de su ficha. Los fijos no tienen ficha y los llevan aquí.
export const LABS = [
  { slug: 'enemigo-zigzag', modulo: 'src/enemies/zigzag.js', ficha: 'IDEA_ZIGZAG', estado: 'probar' },
  { slug: 'ideas', n: 'Lluvia de ideas', d: '22 enemigos nuevos para probar y elegir', estado: 'probar' },
  { slug: 'inicial', n: 'Inicial', d: 'las fases del juego y las pruebas de disparo, con todas sus barras', estado: 'juego' }
];
export const LABS_ESTADOS = { probar: 'Para probar', juego: 'En el juego' };
