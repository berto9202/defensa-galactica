// Fichas: caen entre oleadas y sirven para comprar disparos y anclarlos (lo anclado no se pierde al morir).
// Reglas en notas/tasks/fichas-disparo.md. Lo usan el juego y el laboratorio.
//  · 9 mejoras: Lento 1-3, Rápido 1-3 y Combinado 1-3. Cada una: 0 bloqueada, 1 comprada, 2 anclada.
//  · Comprar pide la anterior comprada (el Combinado N, además, Lento N y Rápido N). Anclar pide la anterior anclada.
//  · El disparo es { s: balas lentas 0-3, f: balas rápidas 0-3 }; usar las dos pide el Combinado del número mayor.
import { W, H, rnd } from './base.js';
import { spr } from './sprites.js';
import { spriteHitsShip } from './collision.js';

export const FICHA_DEFAULTS = {
  fprob: .35,  // probabilidad de que caiga una ficha al limpiar una oleada (tras la última de un nivel cae siempre)
  fvel: 1.4,   // velocidad de caída, en píxeles por fotograma
  fcom: 1,     // fichas que cuesta comprar una mejora
  fanc: 2      // fichas que cuesta anclarla
};

export const FICHA_TIPOS = [['L', 'Lento'], ['R', 'Rápido'], ['C', 'Combinado']];

// Dibujo propio: moneda dorada con una cruz brillante
export const FICHA_SPR = spr(["...yyy...", ".yyoooyy.", ".yoyyyoy.", "yoyywyyoy", "yoywwwyoy", "yoyywyyoy", ".yoyyyoy.", ".yyoooyy.", "...yyy..."]);

// n: fichas guardadas · own: estado de cada mejora · sel: disparo elegido · drops: fichas cayendo (pueden ser varias)
export function fichaNueva() {
  return { n: 0, own: { L: [2, 0, 0], R: [0, 0, 0], C: [0, 0, 0] }, sel: { s: 1, f: 0 }, drops: [] };
}

const fichaTiene = (F, t, n) => n === 0 || F.own[t][n - 1] > 0;

export function fichaPuedeComprar(F, cfg, t, n) {
  if (F.own[t][n - 1] !== 0 || F.n < cfg.fcom || !fichaTiene(F, t, n - 1)) return false;
  return t !== 'C' || (F.own.L[n - 1] > 0 && F.own.R[n - 1] > 0);
}
export function fichaPuedeAnclar(F, cfg, t, n) {
  return F.own[t][n - 1] === 1 && F.n >= cfg.fanc && (n === 1 || F.own[t][n - 2] === 2);
}
export function fichaComprar(F, cfg, t, n) {
  if (!fichaPuedeComprar(F, cfg, t, n)) return false;
  F.n -= cfg.fcom; F.own[t][n - 1] = 1; return true;
}
export function fichaAnclar(F, cfg, t, n) {
  if (!fichaPuedeAnclar(F, cfg, t, n)) return false;
  F.n -= cfg.fanc; F.own[t][n - 1] = 2; return true;
}

// ¿Se puede disparar s lentas y f rápidas con lo que tienes?
export function fichaPuedeUsar(F, s, f) {
  if (s + f === 0 || !fichaTiene(F, 'L', s) || !fichaTiene(F, 'R', f)) return false;
  return !(s && f) || F.own.C[Math.max(s, f) - 1] > 0;
}
export function fichaElegir(F, s, f) {
  if (!fichaPuedeUsar(F, s, f)) return false;
  F.sel = { s, f }; return true;
}
// El mejor disparo posible: el que más balas suma; si empatan, el que lleva más rápidas
export function fichaMejor(F) {
  let b = null;
  for (let s = 0; s <= 3; s++) for (let f = 0; f <= 3; f++)
    if (fichaPuedeUsar(F, s, f) && (!b || s + f > b.s + b.f || (s + f === b.s + b.f && f > b.f))) b = { s, f };
  return b;
}

// Al morir: se pierde lo no anclado, las fichas guardadas y la que caía; pasas al mejor disparo anclado
export function fichaMorir(F) {
  for (const [t] of FICHA_TIPOS) F.own[t] = F.own[t].map(v => v === 2 ? 2 : 0);
  F.n = 0; F.drops = []; F.sel = fichaMejor(F);
}

// Suelta una ficha en (x, y) que cae hacia abajo (la usan los asteroides al romperse)
export function fichaSoltar(F, x, y) { F.drops.push({ x, y }); }
// Al limpiar una oleada puede caer una ficha desde arriba (siempre si seguro = true)
export function fichaOleadaLimpia(F, cfg, seguro) {
  if (seguro || Math.random() < cfg.fprob) fichaSoltar(F, rnd(60, W - 60), -FICHA_SPR.height);
}
// Mueve las fichas que caen. Devuelve true si la nave acaba de coger alguna.
export function fichaPaso(F, G, cfg) {
  let coge = false;
  for (const d of F.drops) {
    d.y += cfg.fvel;
    if (spriteHitsShip(G.P, FICHA_SPR, d.x, d.y)) { F.n++; d.fin = true; coge = true; }
    else if (d.y > H + FICHA_SPR.height) d.fin = true;
  }
  F.drops = F.drops.filter(d => !d.fin);
  return coge;
}
export function fichaDibujar(x, F, fl) {
  for (const d of F.drops) {
    x.save(); x.translate(d.x, d.y); x.scale(Math.max(.2, Math.abs(Math.cos(fl * .08))), 1);
    x.drawImage(FICHA_SPR, -FICHA_SPR.width / 2, -FICHA_SPR.height / 2); x.restore();
  }
}

/* menú de fichas (HTML). Los botones llevan data-fa: sel, buy, anc o close. */
export function fichaMenuHTML(F, cfg) {
  const { s, f } = F.sel;
  const selector = (nom, k) => `<div class="fsel"><span>${nom}</span>` + [0, 1, 2, 3].map(n => {
    const ns = k === 's' ? n : s, nf = k === 'f' ? n : f;
    const ok = fichaPuedeUsar(F, ns, nf) || fichaPuedeUsar(F, k === 's' ? n : 0, k === 'f' ? n : 0);
    return `<button data-fa="sel" data-k="${k}" data-n="${n}" class="${(k === 's' ? s : f) === n ? 'on' : ''}"${ok ? '' : ' disabled'}>${n}</button>`;
  }).join('') + '</div>';
  // Tabla 3×3 de mejoras: cada casilla es un botón con el paso siguiente (comprar, anclar o ya anclada)
  const casilla = (t, n) => {
    const v = F.own[t][n - 1];
    if (v === 2) return `<button class="e2" disabled title="anclada">⚓<small>anclada</small></button>`;
    if (v === 1) return `<button class="e1" data-fa="anc" data-t="${t}" data-n="${n}"${fichaPuedeAnclar(F, cfg, t, n) ? '' : ' disabled'}>Anclar<small>${cfg.fanc} fichas</small></button>`;
    return `<button class="e0" data-fa="buy" data-t="${t}" data-n="${n}"${fichaPuedeComprar(F, cfg, t, n) ? '' : ' disabled'}>Comprar<small>${cfg.fcom} ficha${cfg.fcom > 1 ? 's' : ''}</small></button>`;
  };
  const tabla = '<div class="fmejs"><span></span><b>1</b><b>2</b><b>3</b>' +
    FICHA_TIPOS.map(([t, nom]) => `<span>${nom}</span>` + [1, 2, 3].map(n => casilla(t, n)).join('')).join('') + '</div>';
  return `<h2>Fichas: ${F.n}</h2><p class="fsub">Tu disparo</p>${selector('Lentas', 's')}${selector('Rápidas', 'f')}` +
    `<p class="fnota">Para usar las dos a la vez hace falta el Combinado del número mayor.</p>` +
    `<p class="fsub">Mejoras</p>${tabla}<p class="fnota"><i class="c1">■</i> comprada (se pierde al morir) · <i class="c2">■</i> anclada</p><div class="btns"><button data-fa="close" class="main">Continuar</button></div>`;
}
// Aplica un botón del menú. Si la combinación pedida no se puede, cambia de tipo (la otra a 0).
export function fichaMenuAccion(F, cfg, d) {
  const n = +d.n;
  if (d.fa === 'buy') fichaComprar(F, cfg, d.t, n);
  if (d.fa === 'anc') fichaAnclar(F, cfg, d.t, n);
  if (d.fa === 'sel') {
    const s = d.k === 's' ? n : F.sel.s, f = d.k === 'f' ? n : F.sel.f;
    if (!fichaElegir(F, s, f)) fichaElegir(F, d.k === 's' ? n : 0, d.k === 'f' ? n : 0);
  }
}
