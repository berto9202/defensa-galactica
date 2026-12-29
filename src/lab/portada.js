// PORTADA DE LOS LABORATORIOS (docs/lab/index.html): un cuadrado por laboratorio de src/labs.js. Primero los de probar.
// Al construir esta página, tools/build.mjs cambia el registro de ideas por las fichas de los laboratorios propios,
// en el orden de LABS: así IDEAS[i] es la ficha del i-ésimo laboratorio con módulo.
import { LABS, LABS_ESTADOS } from '../labs.js';
import { IDEAS } from '../ideas/index.js';
import { IDEA_CRISTAL } from '../ideas/cristal.js';
import { SHIP } from '../core/sprites.js';

const PORT_DIBUJOS = { inicial: SHIP, ideas: IDEA_CRISTAL.dibujos[0] };
const portPropios = LABS.filter(l => l.modulo);
const portLista = LABS.map(l => {
  const f = l.modulo ? IDEAS[portPropios.indexOf(l)] : null;
  return { ...l, n: f ? f.n : l.n, d: f ? f.corto : l.d, dibujo: f ? f.dibujos[0] : PORT_DIBUJOS[l.slug] };
}).sort((a, b) => (a.estado === 'juego') - (b.estado === 'juego'));

const portCaja = document.getElementById('labs');
for (const l of portLista) {
  const a = document.createElement('a');
  a.className = 'lab ' + l.estado; a.href = l.slug + '.html'; a.dataset.slug = l.slug;
  a.innerHTML = `<span class="dib"></span><b>${l.n}</b><span class="d">${l.d}</span><span class="est">${LABS_ESTADOS[l.estado]}</span>`;
  a.querySelector('.dib').append(l.dibujo);
  portCaja.append(a);
}
