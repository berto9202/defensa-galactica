// LABORATORIO DE IDEAS: banco de pruebas para enemigos nuevos, a modo de lluvia de ideas. No es el juego.
// Arriba: tu disparo e Invencible. Debajo: el selector de enemigos y la tarjeta con las barras del elegido.
// Cada enemigo vive en src/ideas/<nombre>.js (cómo es uno: src/ideas/comun.js) y sus barras salen de su ficha.
import { W, H, PY, FONT, clamp } from '../core/base.js';
import { snd } from '../core/audio.js';
import { input, setupInput, placeKnob } from '../core/input.js';
import { makeWorld, movePlayer, explode, drawShip, stepParticles, drawParticles, stepStars, drawBackground } from '../core/world.js';
import { SHOT_DEFAULTS, PATTERNS, SHOT_LEVELS, firePlayer, stepPlayerShots, prunePlayerShots, drawPlayerShots } from '../core/playerShots.js';
import { ENEMY_SHOT_DEFAULTS, stepEnemyShots, pruneEnemyShots, drawEnemyShot, shotHitsShip } from '../core/enemyShots.js';
import { spriteHitsShip, pointHitsShip } from '../core/collision.js';
import { IDEAS } from './index.js';
import { ideaDanar, ideaAcierta, ideaFuera, ideaPintar } from './comun.js';

const cv = document.getElementById('g'), x = cv.getContext('2d'), $ = id => document.getElementById(id);
const IDL_GUARDA = 'dg-ideas-enemigo';   // el último enemigo elegido se recuerda en el navegador
const IDL_UNICO = IDEAS.length === 1;   // laboratorio propio de un enemigo (src/labs.js): sin selector y sin recordar nada
const IDL_POR_ID = Object.fromEntries(IDEAS.map(d => [d.id, d]));

/* tarjetas y barras: salen de la ficha de cada enemigo; valores iniciales desde sus *_DEFAULTS */
const DEFAULTS = { ...SHOT_DEFAULTS, ...ENEMY_SHOT_DEFAULTS };
for (const d of IDEAS) Object.assign(DEFAULTS, d.D);
$('en').innerHTML = IDEAS.map(d => `<button data-e="${d.id}">${d.n}<small>${d.corto}</small></button>`).join('');
$('tarjetas').innerHTML = IDEAS.map(d => `<section class="card" id="c_${d.id}" hidden><h2>${d.n}</h2>` +
  d.barras.map(([k, t, mn, mx, st, nota, va]) => `<div class="rng"${va ? ` data-va="${va}"` : ''}><span>${t}</span><output id="o_${k}"></output><input type="range" id="${k}" min="${mn}" max="${mx}" step="${st}" value="${d.D[k]}">${nota ? `<small>${nota}</small>` : ''}</div>`).join('') +
  '</section>').join('');
const cfg = { ...SHOT_DEFAULTS, ...ENEMY_SHOT_DEFAULTS };
for (const i of document.querySelectorAll('.rng input[type=range]')) {
  const id = i.id, o = $('o_' + id);
  i.value = DEFAULTS[id];
  const u = () => { cfg[id] = +i.value; o.textContent = i.value; };
  i.addEventListener('input', u); u();
  const mk = (t, dd) => {   // botones − y + junto al valor
    const b = document.createElement('button'); b.type = 'button'; b.className = 'st'; b.textContent = t;
    b.setAttribute('aria-label', (dd < 0 ? 'Bajar ' : 'Subir ') + (i.parentElement.querySelector('span')?.textContent || ''));
    b.addEventListener('click', ev => { ev.stopPropagation(); const s = +i.step || 1, v = clamp(+i.value + dd * s, +i.min, +i.max); i.value = +v.toFixed(4); i.dispatchEvent(new Event('input')); });
    return b;
  };
  o.before(mk('−', -1)); o.after(mk('+', 1));
}
// las barras están bloqueadas para que el scroll no las mueva: se desbloquea la fila que tocas
document.addEventListener('click', e => {
  const r = e.target.closest('.rng'); if (r && e.target.classList.contains('st')) return;
  document.querySelectorAll('.rng.edit').forEach(el => { if (el !== r) el.classList.remove('edit'); });
  if (r && e.target.tagName !== 'INPUT') r.classList.toggle('edit');
});

if (IDL_UNICO) {
  document.title = IDEAS[0].n + ' · Laboratorio'; $('tit').textContent = IDEAS[0].n;
  $('intro').textContent = 'Laboratorio de este enemigo. Cuando te guste cómo queda, copia sus ajustes y pégalos en su tarjeta de Trello.';
  $('en').hidden = true; $('tSel').textContent = 'Cómo es';
}

/* estado */
let G = null, def = IDEAS[0], w = 1, va = 1, T = 0, hits = 0, bajas = 0, escapan = 0, pausa = 0, superadas = 0, deadFlash = 0;
let pS = 1, pF = 0, lvl = 0;
const onIn = (sel, attr, v) => document.querySelectorAll(sel).forEach(b => b.classList.toggle('on', b.dataset[attr] === String(v)));
const clickOn = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b.dataset); });

/* tu disparo */
$('lv').innerHTML = SHOT_LEVELS.map((l, i) => `<button data-l="${i}">${i + 1} · ${l[0]}</button>`).join('');
for (const id of ['pS', 'pF']) $(id).insertAdjacentHTML('beforeend', PATTERNS.map((n, i) => `<button data-n="${i}">${n}</button>`).join(''));
function pintarDisparo() {
  lvl = SHOT_LEVELS.findIndex(l => l[1] === pS && l[2] === pF);
  onIn('#lv button', 'l', lvl); onIn('#pS button', 'n', pS); onIn('#pF button', 'n', pF);
}
function ponNivel(i) { i = clamp(i, 0, 7); pS = SHOT_LEVELS[i][1]; pF = SHOT_LEVELS[i][2]; pintarDisparo(); }
clickOn('lv', d => ponNivel(+d.l));
clickOn('pS', d => { pS = +d.n; pintarDisparo(); });
clickOn('pF', d => { pF = +d.n; pintarDisparo(); });

/* enemigos y oleadas */
function empezar(wn) {
  const P = G ? G.P : null;
  G = makeWorld(); if (P) G.P.x = P.x;
  G.ib = []; w = wn; G.ola = { w, v: va, t: 0 }; pausa = 0; bajas = 0; escapan = 0;
  def.crear(G, w, cfg);
  onIn('#ol button', 'w', w);
}
// Variante del enemigo elegido: solo se ven sus barras y las comunes
function ponVariante(v) {
  va = def.variantes ? clamp(v, 1, def.variantes.length) : 1;
  onIn('#va button', 'v', va);
  document.querySelectorAll(`#c_${def.id} .rng[data-va]`).forEach(r => { r.hidden = +r.dataset.va !== va; });
  empezar(1);
}
// Huecos: se calculan solo cuando cambia algo
let huecosDe = '', huecos = [];
function pintarHuecos() {
  const clave = def.id + va + w + JSON.stringify(def.barras.map(([k]) => cfg[k]));
  if (clave !== huecosDe) { huecosDe = clave; huecos = def.huecos(cfg, va, w); }
  x.fillStyle = '#5df28a55'; for (const [a, b] of huecos) x.fillRect(a, PY - 24, b - a + 1, 48);
  if (!huecos.length) { x.fillStyle = '#ff5a4e'; x.font = '9px ' + FONT; x.textAlign = 'center'; x.fillText('SIN ZONA FIJA LIBRE', W / 2, PY - 34); }
}
function elegir(id) {
  def = IDL_POR_ID[id] || IDEAS[0];
  onIn('#en button', 'e', def.id);
  $('desc').textContent = def.d;
  $('ol').innerHTML = def.olas.map((t, i) => `<button data-w="${i + 1}">Oleada ${i + 1}<small>${t}</small></button>`).join('');
  $('ol').className = 'lv w' + def.oleadas;
  for (const d of IDEAS) $('c_' + d.id).hidden = d !== def;
  $('cVar').hidden = !def.variantes; $('lHue').hidden = !def.huecos;
  $('va').innerHTML = (def.variantes || []).map((t, i) => `<button data-v="${i + 1}">Variante ${i + 1}<small>${t}</small></button>`).join('');
  if (!IDL_UNICO) try { localStorage.setItem(IDL_GUARDA, def.id); } catch (e) { /* sin almacenamiento: no se recuerda */ }
  ponVariante(1);
}
clickOn('en', d => elegir(d.e));
clickOn('va', d => ponVariante(+d.v));
clickOn('ol', d => empezar(+d.w));
$('reset').onclick = () => empezar(w);
// Ajustes del enemigo elegido: sus barras, la oleada y el disparo si no es el de partida
function ajustes() {
  const o = { enemigo: def.id, ...(def.variantes ? { variante: va } : {}), oleada: w };
  for (const [k] of def.barras) o[k] = cfg[k];
  if (pS !== 1 || pF !== 0) o.disparo = { lentos: PATTERNS[pS], rapidos: PATTERNS[pF] };
  return o;
}
$('copy').onclick = async () => {
  const t = `Ajustes del laboratorio${IDL_UNICO ? '' : ' de ideas'} (${def.n}): ` + JSON.stringify(ajustes());
  try { await navigator.clipboard.writeText(t); $('copy').textContent = '¡Copiado! Pégamelo en el chat'; } catch (e) { $('copy').textContent = t; }
  setTimeout(() => $('copy').textContent = 'Copiar ajustes para Claude', 4000);
};

setupInput({
  track: $('trk'), fireBtn: $('fb'), buttonSpace: false,
  onKey: (k, first) => { if (first && k >= '1' && k <= '8') ponNivel(+k - 1); }
});

/* un golpe: con Invencible se cuenta; sin él, se repite la oleada desde cero */
function tocado() {
  hits++;
  if ($('god').checked) { G.P.inv = 40; explode(G, G.P.x, PY, '#36d6ff', 10); snd(250, .2, 'triangle', .04); return; }
  explode(G, G.P.x, PY, '#7fb2ff', 30); snd(120, .5, 'sawtooth', .05, -60); deadFlash = 40;
  const parts = G.parts; empezar(w); G.parts = parts; G.P.inv = 120;
}

function update() {
  T++; G.fl++; stepStars();
  const P = G.P;
  movePlayer(G);
  if (input.keys[' '] || input.keys.z || input.fire || input.tap) firePlayer(G, cfg, pS, pF);
  input.tap = false;
  stepPlayerShots(G, cfg);
  if (pausa > 0 && --pausa === 0) { empezar(w % def.oleadas + 1); return; }
  G.ola.t++;
  if (def.paso) def.paso(G, cfg);
  for (const e of G.en) {
    e.t++; if (e.fl > 0) e.fl--;
    def.mover(G, e, cfg);
    if (!e.dead && e.t > 20 && ideaFuera(e, e.margen ?? 60)) e.dead = e.fuera = true;
  }
  // tus balas contra los enemigos
  for (const b of G.pb) {
    if (b.dead) continue;
    for (const e of G.en) {
      if (b.dead) break;
      if (e.dead || e.oculto || e.intocable || e.y < -8 || !ideaAcierta(b, e)) continue;
      if (def.golpe) def.golpe(G, e, b, cfg); else { b.dead = true; ideaDanar(G, e); }
    }
  }
  // balas enemigas
  let golpe = false;
  for (const b of G.ib) {
    b.vx += b.ax; b.vy += b.ay; b.x += b.vx; b.y += b.vy; b.vida--;
    if (P.inv <= 0 && pointHitsShip(P, b.x, b.y)) { b.dead = true; golpe = true; }
  }
  stepEnemyShots(G, cfg);
  for (const b of G.eb) if (P.inv <= 0 && shotHitsShip(b, P)) { b.dead = true; golpe = true; }
  // choques con la nave: su dibujo o sus peligros propios (un rayo, una onda…)
  for (const e of G.en) {
    if (e.dead || e.oculto || P.inv > 0) continue;
    if ((!e.intocable && e.spr && spriteHitsShip(P, e.spr, e.x, e.y)) || (def.choca && def.choca(G, e, cfg))) golpe = true;
  }
  for (const e of G.en) if (e.dead) { if (e.muerto) bajas++; else if (e.fuera) escapan++; }
  G.en = G.en.filter(e => !e.dead);
  G.ib = G.ib.filter(b => !b.dead && b.vida > 0 && b.y < H + 30 && b.y > -60 && b.x > -40 && b.x < W + 40);
  pruneEnemyShots(G); prunePlayerShots(G, W); stepParticles(G);
  if (golpe) return tocado();
  if (!pausa && !G.en.length && !(G.ola.pend > 0)) { pausa = 90; superadas++; snd(660, .15, 'triangle', .05); setTimeout(() => snd(990, .25, 'triangle', .05), 130); }
}

function draw() {
  drawBackground(x);
  if (def.huecos && $('hue').checked) pintarHuecos();
  for (const e of G.en) {
    if (e.oculto) continue;
    if (def.dibujar) def.dibujar(x, e, G.fl, G, cfg); else ideaPintar(x, e);
    if (e.hp0 > 1 && e.hp < e.hp0 && !e.sinBarra && e.spr) {   // vida que le queda
      const a = Math.max(24, e.spr.width * .8), y = e.y - e.spr.height / 2 - 7;
      x.fillStyle = '#0008'; x.fillRect(e.x - a / 2, y, a, 4); x.fillStyle = '#5df28a'; x.fillRect(e.x - a / 2, y, a * e.hp / e.hp0, 4);
    }
  }
  drawPlayerShots(x, G);
  for (const b of G.ib) { x.fillStyle = G.fl % 8 < 4 ? b.c : '#fff'; x.beginPath(); x.arc(b.x, b.y, b.r, 0, Math.PI * 2); x.fill(); }
  for (const b of G.eb) drawEnemyShot(x, b, G.fl);
  drawShip(x, G);
  drawParticles(x, G);
  if (deadFlash > 0) { x.fillStyle = `rgba(255,90,78,${deadFlash / 120})`; x.fillRect(0, 0, W, H); deadFlash--; }
  x.font = '9px ' + FONT; x.textAlign = 'left'; x.fillStyle = '#ffd23f';
  x.fillText(`${def.n.toUpperCase()} ${def.variantes ? va + ' ' : ''}· OLEADA ${w}/${def.oleadas}`, 8, 16);
  x.fillStyle = '#9aa3d6'; x.fillText(`BAJAS ${bajas} · SE ESCAPAN ${escapan}`, 8, 30);
  x.textAlign = 'right'; x.fillStyle = '#ff5a4e'; x.fillText(`GOLPES ${hits}`, W - 8, 16);
  if (pausa > 0) { x.textAlign = 'center'; x.fillStyle = '#5df28a'; x.font = '12px ' + FONT; x.fillText('¡OLEADA SUPERADA!', W / 2, H / 2); }
  x.textAlign = 'left';
}

let last = performance.now(), acc = 0, manual = false;
function loop(now) {
  acc += Math.min(100, now - last); last = now;
  if (manual) acc = 0;   // en modo manual solo avanza con __ideas.step()
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  draw(); placeKnob($('knob'), G.P.x);
  requestAnimationFrame(loop);
}

// Mosaico de capturas (solo tools/probar.mjs): una miniatura de la pantalla por enemigo
const IDL_MOSAICO = { c: null, n: 0 };
// Ganchos para pruebas automáticas (tools/probar.mjs). No afectan al laboratorio.
window.__ideas = {
  lista: IDEAS.map(d => ({ id: d.id, n: d.n, oleadas: d.oleadas, variantes: d.variantes ? d.variantes.length : 1, huecos: !!d.huecos, claves: Object.keys(d.D), barras: d.barras.map(b => b[0]) })),
  defaults: DEFAULTS, cfg: () => ({ ...cfg }),
  elegir, empezar, ajustes, variante: ponVariante,
  huecos: (v, wn) => def.huecos(cfg, v, wn),
  chocaEn: (nave, e) => !e.oculto && !!e.spr && spriteHitsShip({ x: nave }, e.spr, e.x, e.y),   // ¿la nave en esa x tocaría a e?
  state: () => ({ T, id: def.id, w, va, hits, bajas, escapan, pausa, superadas, en: G.en.length, ib: G.ib.length + G.eb.length, olaT: G.ola.t, pend: G.ola.pend || 0 }),
  world: () => G, manual: on => { manual = on; }, teclas: input.keys,
  step: (n = 1) => { for (let i = 0; i < n; i++) update(); draw(); },
  tarjetas: () => [...document.querySelectorAll('#tarjetas > section')].filter(s => !s.hidden).map(s => s.id),
  // filas de letras de los dibujos de cada enemigo (para comprobar que ninguno usa el de otro)
  dibujos: () => Object.fromEntries(IDEAS.map(d => [d.id, d.dibujos.map(s => s.filas.join('/'))])),
  mosaico: {
    anadir: rot => {
      const M = IDL_MOSAICO, cw = 160, ch = 213, cols = 6;
      if (!M.c) { M.c = document.createElement('canvas'); M.c.width = cw * cols; M.c.height = ch * Math.ceil(IDEAS.length / cols); M.g = M.c.getContext('2d'); M.g.fillStyle = '#000'; M.g.fillRect(0, 0, M.c.width, M.c.height); }
      const i = M.n++, cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
      M.g.drawImage(cv, cx, cy, cw, ch); M.g.fillStyle = '#ffd23f'; M.g.font = '10px sans-serif'; M.g.fillText(rot, cx + 4, cy + ch - 6);
      M.g.strokeStyle = '#2a3180'; M.g.strokeRect(cx + .5, cy + .5, cw - 1, ch - 1);
    },
    png: () => IDL_MOSAICO.c.toDataURL('image/png')
  }
};
let guardado = null; if (!IDL_UNICO) try { guardado = localStorage.getItem(IDL_GUARDA); } catch (e) { /* sin almacenamiento */ }
ponNivel(0); elegir(guardado in IDL_POR_ID ? guardado : IDEAS[0].id); requestAnimationFrame(loop);
