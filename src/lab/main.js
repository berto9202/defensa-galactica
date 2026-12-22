// LABORATORIO: probar cada mecánica por separado con barras de ajuste.
// Usa los mismos módulos que el juego; sus valores iniciales salen de los *_DEFAULTS de cada módulo.
import { W, H, PY, FONT, clamp, rnd } from '../core/base.js';
import { spr, sprRepintar, SPR_PRUEBA } from '../core/sprites.js';
import { snd } from '../core/audio.js';
import { input, setupInput, placeKnob } from '../core/input.js';
import { makeWorld, movePlayer, explode, drawShip } from '../core/world.js';
import { SHOT_DEFAULTS, PATTERNS, SHOT_LEVELS, liveVolleys, firePlayer, stepPlayerShots, prunePlayerShots, drawPlayerShots } from '../core/playerShots.js';
import { ENEMY_SHOT_DEFAULTS, inertiaShot, stepEnemyShots, pruneEnemyShots, drawEnemyShot, shotHitsShip } from '../core/enemyShots.js';
import { spriteHitsShip, spriteMask, drawCollisionZones } from '../core/collision.js';
import { BAT_DEFAULTS, spawnBatWave, updateBat } from '../enemies/murcielago.js';
import { AST_DEFAULTS, AST_CAJAS, AST_SPR, astAparecer, astPaso, astRomper, astDibujar } from '../enemies/asteroide.js';
import { CAMPO_DEFAULTS, CAMPO_NOMBRES, campoNuevo, campoPaso, campoAcabado, campoAparecer } from '../enemies/campo.js';
import { JEFE_DEFAULTS, JEFE_OPTIONS, JEFE_FORMAS, jefeNuevo, jefePaso, jefeDarle, jefeBalas, jefeChoca, jefeAcabado, jefeDibujar, jefeCajaNucleo, jefeCentroCaza } from '../enemies/jefe.js';
import { ENEMIES, shotHitsEnemy } from '../enemies/index.js';
import { FICHA_DEFAULTS, fichaNueva, fichaMorir, fichaOleadaLimpia, fichaSoltar, fichaPaso, fichaDibujar, fichaMenuHTML, fichaMenuAccion } from '../core/fichas.js';

const cv = document.getElementById('g'), x = cv.getContext('2d'), $ = id => document.getElementById(id);

// Enemigos de prueba de los escenarios
const LAB_SPR = {
  dart: spr(["...r...r...", "....rrr....", "..rryyyrr..", ".rrywwwyrr.", "rr.yyyyy.rr", "r...yyy...r", "r....y....r"]),
  crab: spr(["..gg...gg..", ".g..ggg..g.", "...ggggg...", ".ggcgggcgg.", "ggggggggggg", "g.ggg.ggg.g", "g..g...g..g"]),
  eye: spr(["...ppppp...", "..ppppppp..", ".ppwwwwwpp.", "ppwwkkkwwpp", "ppwwkkkwwpp", ".ppwwwwwpp.", "..ppppppp..", ".p.p.p.p.p."]),
  bird: spr(["o.........o", "oo.......oo", ".oo..y..oo.", "..oooyooo..", "...oywyo...", "....oyo....", ".....o....."])
};
// Caja de impacto de las balas: la de la ficha de cada enemigo (la misma que en el juego).
// Los dibujos de prueba no tienen ficha y usan la del murciélago.
const LAB_FICHA = { bat: 'murcielago' };
const labHitBox = e => ENEMIES[LAB_FICHA[e.k]] || ENEMIES.murcielago;
// Fases del laboratorio. g: grupo ('juego' = fases del juego, 'disparo' = pruebas de disparo).
// t: tarjetas propias (ids del HTML); solo se ven esas, y "Copiar ajustes" copia solo sus valores.
// Un enemigo nuevo añade aquí su fase con su tarjeta.
const SC = {
  murcielagos: { g: 'juego', n: 'Murciélagos verdes', t: ['cBat', 'cEnem'], d: 'Cruzan arriba y luego hacen la Λ junto al borde. Se configuran en la tarjeta de abajo.' },
  fichas: { g: 'juego', n: 'Fichas', t: ['cFichas', 'cBat', 'cEnem'], d: 'Murciélagos encadenados. Al limpiar una oleada puede caer una ficha desde arriba (tras la 3, siempre). Cógela con la nave y gástala con el botón FICHAS: con ellas compras y anclas disparos. Aquí el disparo lo marcan las fichas.' },
  asteroides: { g: 'juego', n: 'Asteroides', t: ['cAst'], d: 'Rocas que entran por la mitad superior y siempre bajan, girando. Un golpe las parte; a veces sueltan una ficha. Marca "Con murciélagos de fondo" para verlas mezcladas con una oleada.' },
  campo: { g: 'juego', n: 'Campo de asteroides', t: ['cCampo'], d: 'Sin enemigos: una lluvia de rocas que cae desde arriba durante un tiempo; luego deja de entrar y acaba cuando no queda ninguna. Elige Grava, Pedregal o Rocas gigantes: cada botón empieza el campo de cero.' },
  jefe: { g: 'juego', n: 'Jefe final', t: ['cJefe'], d: 'El Núcleo: sube, baja y va de lado rodeado de orbes que paran tus balas. Cada acierto suelta orbes cazadores que orbitan tu nave. "Darle al núcleo" simula un acierto para ver el rayo.' },
  dianas: { g: 'disparo', n: 'Dianas fijas', t: ['distBox'], d: 'Una fila quieta que aguanta todos los impactos. Acércala o aléjala: cuanto más cerca, antes impactan las balas y más rápido puedes disparar.' },
  embestida: { g: 'disparo', n: 'Embestida', t: [], d: 'Grupos que bajan muy rápido hacia ti. Se pasan quieto y disparando: la cadencia sube sola porque las balas impactan enseguida.' },
  rodeo: { g: 'disparo', n: 'Rodeo por abajo', t: [], d: 'Una cadena baja por un lado, pasa rozando el borde inferior por debajo de tu nave y sube por el otro.' },
  tiradores: { g: 'disparo', n: 'Tiradores con inercia', t: ['cEnem'], d: 'Se mueven a tirones y paran. Si disparan en marcha, la bala sale rápida; si están parados, cae despacio y se acumulan muchas.' }
};
const SC_TARJETAS = [...new Set(Object.values(SC).flatMap(f => f.t))];
const SC_GUARDA = 'dg-lab-fase';   // la última fase elegida se recuerda en el navegador

/* barras de ajuste: valores iniciales desde los módulos */
const DEFAULTS = { ...SHOT_DEFAULTS, ...ENEMY_SHOT_DEFAULTS, ...BAT_DEFAULTS, ...FICHA_DEFAULTS, ...AST_DEFAULTS, ...CAMPO_DEFAULTS, ...JEFE_DEFAULTS };
const cfg = {}, CFG_INI = {};   // CFG_INI: valor de partida de cada barra, para copiar solo los comunes cambiados
const RANGES = [...document.querySelectorAll('.rng input[type=range]')].map(i => i.id);
for (const id of RANGES) {
  const i = $(id), o = $('o_' + id);
  if (id in DEFAULTS) i.value = DEFAULTS[id];
  const u = () => { cfg[id] = +i.value; o.textContent = i.value; };
  i.addEventListener('input', u); u(); CFG_INI[id] = cfg[id];
  // botones − y + junto al valor
  const mk = (t, d) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'st'; b.textContent = t;
    b.setAttribute('aria-label', (d < 0 ? 'Bajar ' : 'Subir ') + (i.parentElement.querySelector('span')?.textContent || ''));
    b.addEventListener('click', ev => { ev.stopPropagation(); const s = +i.step || 1, v = clamp(+i.value + d * s, +i.min, +i.max); i.value = +v.toFixed(4); i.dispatchEvent(new Event('input')); });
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

let G = makeWorld();
let batType = 1, batMode = 'abajo', batExit = 'abajo', wave = 1, batT = 0, batGo = false;
let pS = 1, pF = 0, lvl = 0, scen = 'dianas', shots = [], T = 0, hits = 0, spawnT = 0, deadFlash = 0;
// Fichas (escenario "Fichas"): F estado · fMenu menú abierto (el laboratorio se para) · fOla hay oleada en marcha
let F = fichaNueva(), fMenu = false, fOla = false;
const batScen = () => scen === 'murcielagos' || scen === 'fichas' || (scen === 'asteroides' && $('acon').checked);
const fichaScen = () => scen === 'fichas' || scen === 'asteroides' || scen === 'campo';
// Jefe final: J estado del combate · jefeForma formación elegida · jefeFin fotograma en que se ganó (o null)
let J = null, jefeForma = JEFE_OPTIONS.forma, jefeFin = null;
function jefeEmpezar() { J = jefeNuevo(cfg, jefeForma); jefeFin = null; G.pb = []; G.eb = []; onIn('#jf button', 'f', jefeForma); }   // fases donde caen y se cogen fichas
let rocasRotas = 0;
// Campo de asteroides: campo estado (variante y tiempo) · campoFin fotograma en que acabó (o null)
let campo = campoNuevo(1), campoFin = null;
function campoEmpezar(v) {   // empieza de cero: pantalla vacía y tiempo a 0
  campo = campoNuevo(v); campoFin = null; G.ast = []; G.eb = []; G.pb = []; onIn('#cv button', 'v', v);
}
const batOpts = () => ({ variant: batType, mode: batMode, exit: batExit, open: $('bopen').checked, eyes: $('beye').checked });

/* panel */
const onIn = (sel, attr, v) => document.querySelectorAll(sel).forEach(b => b.classList.toggle('on', b.dataset[attr] === String(v)));
const clickOn = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b.dataset); });
$('lv').innerHTML = SHOT_LEVELS.map((l, i) => `<button data-l="${i}">${i + 1} · ${l[0]}</button>`).join('');
for (const [id, g] of [['scJ', 'juego'], ['scP', 'disparo']]) $(id).innerHTML = Object.entries(SC).filter(([, f]) => f.g === g).map(([k, f]) => `<button data-s="${k}">${f.n}</button>`).join('');
for (const id of ['pS', 'pF']) $(id).insertAdjacentHTML('beforeend', PATTERNS.map((n, i) => `<button data-n="${i}">${n}</button>`).join(''));
function paint() {
  lvl = SHOT_LEVELS.findIndex(l => l[1] === pS && l[2] === pF);
  onIn('#lv button', 'l', lvl); onIn('#pS button', 'n', pS); onIn('#pF button', 'n', pF);
}
function syncShot() { pS = F.sel.s; pF = F.sel.f; paint(); }
function setLv(i) { if (scen === 'fichas') return syncShot(); i = clamp(i, 0, 7); pS = SHOT_LEVELS[i][1]; pF = SHOT_LEVELS[i][2]; paint(); }
clickOn('pS', d => { if (scen === 'fichas') { fichaMenuAccion(F, cfg, { fa: 'sel', k: 's', n: d.n }); return syncShot(); } pS = +d.n; paint(); });
clickOn('pF', d => { if (scen === 'fichas') { fichaMenuAccion(F, cfg, { fa: 'sel', k: 'f', n: d.n }); return syncShot(); } pF = +d.n; paint(); });
clickOn('lv', d => setLv(+d.l));
function setSc(k) {
  scen = k; batGo = false; G.en = []; G.eb = []; G.ast = []; spawnT = 0; onIn('button[data-s]', 's', k); $('desc').textContent = SC[k].d;
  for (const id of SC_TARJETAS) $(id).hidden = !SC[k].t.includes(id);
  try { localStorage.setItem(SC_GUARDA, k); } catch (e) { /* sin almacenamiento: no se recuerda */ }
  if (k === 'campo') campoEmpezar(campo.v);
  if (k === 'jefe') jefeEmpezar();
  $('fbtn').hidden = k !== 'fichas'; cerrarMenu(); F = fichaNueva(); fOla = false; if (k === 'fichas') syncShot();
}
clickOn('scJ', d => setSc(d.s)); clickOn('scP', d => setSc(d.s));
function setType(t) { batType = t; onIn('#bt button', 't', t); }
clickOn('bt', d => { setType(+d.t); if (!batScen()) setSc('murcielagos'); batWave(1); });
function setWave(w) { wave = w; onIn('#bw button', 'w', w); }
function batWave(w) { batGo = true; setWave(w); G.en = G.en.filter(e => e.k !== 'bat'); spawnBatWave(G, w, cfg); fOla = true; }
clickOn('bw', d => { if (!batScen()) setSc('murcielagos'); batWave(+d.w); });

/* menú de fichas: se abre con el botón FICHAS (bajo FUEGO) o con F; mientras está abierto, todo se para */
function pintarMenu() { $('fpn').innerHTML = fichaMenuHTML(F, cfg); }
function abrirMenu() { fMenu = true; pintarMenu(); $('fov').hidden = false; $('fov').scrollTop = 0; $('fpn').querySelector('button.main').focus({ preventScroll: true }); }
function cerrarMenu() { fMenu = false; $('fov').hidden = true; }
$('fpn').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.fa === 'close') return cerrarMenu();
  fichaMenuAccion(F, cfg, b.dataset); syncShot(); pintarMenu(); snd(700, .08, 'triangle');
});
$('fbtn').onclick = () => { if (scen === 'fichas') abrirMenu(); };
$('fgive').onclick = () => { if (scen !== 'fichas') setSc('fichas'); F.n++; if (fMenu) pintarMenu(); };
$('fdrop').onclick = () => { if (scen !== 'fichas') setSc('fichas'); fichaOleadaLimpia(F, cfg, true); };
/* jefe final */
clickOn('jf', d => { jefeForma = d.f; if (scen !== 'jefe') setSc('jefe'); else { J.forma = jefeForma; onIn('#jf button', 'f', jefeForma); } });
$('jReset').onclick = () => { if (scen !== 'jefe') setSc('jefe'); else jefeEmpezar(); };
$('jDar').onclick = () => { if (scen !== 'jefe') setSc('jefe'); jefeGolpe(jefeDarle(J, cfg, G.P)); };
$('jn').addEventListener('change', () => { if (scen === 'jefe') jefeEmpezar(); });   // otro número de orbes: de cero
function jefeGolpe(r) {   // sonido y explosión de un acierto al núcleo
  if (r === 'escudo') snd(260, .08, 'square', .04, -80);
  if (r === 'capa') { for (let i = 0; i < 3; i++) explode(G, J.x + rnd(-10, 10), J.y + rnd(-10, 10), i % 2 ? '#c77dff' : '#ff4fd8', 18); snd(180, .4, 'sawtooth', .05, -120); }
  if (r === 'rayo') snd(1200, .35, 'sawtooth', .03, -900);
  if (r === 'muere') { for (let i = 0; i < 4; i++) explode(G, J.x + rnd(-15, 15), J.y + rnd(-15, 15), i % 2 ? '#ff4fd8' : '#c77dff', 30); snd(90, 1, 'sawtooth', .06, -60); }
}

/* campo de asteroides */
clickOn('cv', d => { if (scen !== 'campo') setSc('campo'); campoEmpezar(+d.v); });

/* asteroides */
$('acon').addEventListener('change', () => { if (!$('acon').checked && scen === 'asteroides') { G.en = []; G.eb = []; batGo = false; } });
for (const [id, t] of [['aG', 0], ['aM', 1], ['aP', 2]]) $(id).onclick = () => { if (scen !== 'asteroides') setSc('asteroides'); astAparecer(G, cfg, t); };
// Una bala (o el bot) rompe la roca a: trozos, puntos y quizá una ficha que cae desde ahí
function romperRoca(a) {
  const r = astRomper(G, a, cfg); rocasRotas++;
  explode(G, a.x, a.y, '#a39d8f', 8 + (2 - a.t) * 6); snd(220 - a.t * 40, .12, 'square', .03, -60);
  if (r.ficha) fichaSoltar(F, a.x, a.y);
  return r;
}
function segUI() { onIn('#bm button', 'm', batMode); onIn('#bex button', 'e', batExit); }
clickOn('bm', d => { batMode = d.m; segUI(); });
clickOn('bex', d => { batExit = d.e; segUI(); });
$('up').onclick = () => { setLv(lvl < 0 ? 0 : lvl + 1); snd(780, .15, 'triangle'); };
$('die').onclick = () => die();
// Ajustes de la fase: sus tarjetas y, de los comunes, solo lo que se ha cambiado (sin la velocidad del laboratorio)
function ajustesFase() {
  const o = { fase: scen };
  for (const id of SC[scen].t) for (const i of $(id).querySelectorAll('input')) o[i.id] = i.type === 'checkbox' ? i.checked : cfg[i.id];
  if (batScen()) Object.assign(o, { tipo: batType, oleada: wave, patron: batMode, salida: batExit });
  if (scen === 'jefe') o.forma = jefeForma;
  const com = {};
  for (const i of $('comunes').querySelectorAll('input[type=range]')) if (i.id !== 'gs' && cfg[i.id] !== CFG_INI[i.id]) com[i.id] = cfg[i.id];
  if (scen !== 'fichas' && (pS !== 1 || pF !== 0)) Object.assign(com, { lentos: PATTERNS[pS], rapidos: PATTERNS[pF] });
  if (Object.keys(com).length) o.comunesCambiados = com;
  return o;
}
$('copy').onclick = async () => {
  const t = `Ajustes del laboratorio (${SC[scen].n}): ` + JSON.stringify(ajustesFase());
  try { await navigator.clipboard.writeText(t); $('copy').textContent = '¡Copiado! Pégamelo en el chat'; } catch (e) { $('copy').textContent = t; }
  setTimeout(() => $('copy').textContent = 'Copiar ajustes para Claude', 4000);
};

setupInput({
  track: $('trk'), fireBtn: $('fb'), buttonSpace: false,
  onKey: (k, first) => {
    if (!first) return;
    if (scen === 'fichas' && (k === 'f' || (k === 'escape' && fMenu))) return fMenu ? cerrarMenu() : abrirMenu();
    if (fMenu) return;
    if (k >= '1' && k <= '8') setLv(+k - 1); if (k === 'u') $('up').click(); if (k === 'k') die();
  }
});

function die() {
  explode(G, G.P.x, PY, '#7fb2ff', 30); snd(120, .5, 'sawtooth', .05, -60); G.P.inv = 120; deadFlash = 40;
  if (scen === 'fichas') { fichaMorir(F); syncShot(); } else if (scen === 'campo') campoEmpezar(campo.v); else if (scen === 'jefe') jefeEmpezar(); else setLv(0);
}
function hitMe(e) {
  if (G.P.inv > 0) return; hits++; if (e) e.dead = true;
  if ($('god').checked) { G.P.inv = 40; explode(G, G.P.x, PY, '#36d6ff', 10); snd(250, .2, 'triangle', .04); } else die();
}

/* enemigos de cada escenario */
function rodeoPos(s) {
  const L = 40, Rr = W - 40, top = -40, bot = H - 14, seg = [bot - top, Rr - L, bot - top]; let d = s % (seg[0] + seg[1] + seg[2] + 200);
  if (d < seg[0]) return [L, top + d]; d -= seg[0]; if (d < seg[1]) return [L + d, bot]; d -= seg[1]; if (d < seg[2]) return [Rr, bot - d]; return [Rr, top - (d - seg[2])];
}
function spawn() {
  const P = G.P, en = G.en;
  if (batScen() && !en.length && --batT <= 0) { batT = 70; if ($('brep').checked || !batGo) { if (batGo && wave === 3 && $('btn').checked) setType(batType % 3 + 1); batWave(batGo ? wave % 3 + 1 : 1); } }
  if (scen === 'dianas') { const ty = H - 44 - cfg.dist; if (en.length < 8 && --spawnT <= 0) { spawnT = 40; const used = en.map(e => e.slot); for (let i = 0; i < 8; i++) if (!used.includes(i)) { en.push({ k: 'diana', t: 'crab', slot: i, x: 135 + i * 30, y: ty, vx: 0, vy: 0, hp: 1 }); break; } } for (const e of en) e.y = ty; }
  if (scen === 'embestida' && --spawnT <= 0) { spawnT = 150; const cx = clamp(P.x + rnd(-60, 60), 70, W - 70); for (let i = 0; i < 5; i++) en.push({ k: 'emb', t: i % 2 ? 'bird' : 'dart', x: cx + (i - 2) * 30, y: -20 - Math.abs(i - 2) * 18, vx: 0, vy: 1, hp: 1 }); }
  if (scen === 'rodeo' && --spawnT <= 0) { spawnT = 900; for (const m of [0, 1]) for (let i = 0; i < 9; i++) en.push({ k: 'rodeo', t: m ? 'eye' : 'crab', i, m, s: -i * 34, x: -99, y: -99, vx: 0, vy: 0, hp: 1 }); }
  if (scen === 'tiradores' && en.length < 4 && --spawnT <= 0) { spawnT = 60; en.push({ k: 'tir', t: 'bird', x: rnd(60, W - 60), y: -20, vx: 0, vy: 0, tx: rnd(50, W - 50), ty: rnd(60, 300), pause: 0, cool: rnd(20, 60), hp: 2 }); }
}

function update() {
  if (fMenu) return;   // con el menú de fichas abierto, el laboratorio se para
  T++; G.fl++; spawn();
  const P = G.P;
  movePlayer(G);
  if (((input.keys[' '] || input.keys.z) && $('auto').checked) || input.fire || input.tap) { if (firePlayer(G, cfg, ...(scen === 'fichas' ? [F.sel.s, F.sel.f] : [pS, pF]))) shots.push(T); }
  input.tap = false;
  stepPlayerShots(G, cfg);
  stepEnemyShots(G, cfg);
  const o = batOpts();
  for (const e of G.en) {
    const px0 = e.x, py0 = e.y;
    if (e.k === 'bat') updateBat(G, e, cfg, o);
    if (e.k === 'emb') { e.vy = Math.min(7, e.vy + .12); e.y += e.vy; e.x += clamp(P.x - e.x, -1, 1) * .6; if (e.y > H + 20) e.dead = true; }
    if (e.k === 'rodeo') { e.s += 3.2; [e.x, e.y] = rodeoPos(Math.max(0, e.s)); if (e.m) e.x = W - e.x; if (e.s < 0) e.y = -60; if (e.s > 2600) e.dead = true; }
    if (e.k === 'tir') {
      if (e.pause > 0) { e.pause--; e.vx *= .8; e.vy *= .8; }
      else { const ddx = e.tx - e.x, ddy = e.ty - e.y, d = Math.hypot(ddx, ddy); if (d < 6) { e.pause = rnd(50, 110); e.tx = rnd(50, W - 50); e.ty = rnd(50, 360); } else { e.vx += (ddx / d * 5 - e.vx) * .12; e.vy += (ddy / d * 5 - e.vy) * .12; } }
      e.x += e.vx; e.y += e.vy; if (--e.cool <= 0) { e.cool = e.pause > 0 ? rnd(14, 26) : rnd(30, 60); inertiaShot(G, e, cfg); }
    }
    if (e.k !== 'tir' && e.k !== 'bat') { e.vx = e.x - px0; e.vy = e.y - py0; }
    const es = e.spr || LAB_SPR[e.t];
    if (e.k !== 'diana' && es && spriteHitsShip(P, es, e.x, e.y)) hitMe(e);
  }
  for (const b of G.pb) for (const e of G.en) {
    if (b.dead || e.dead || e.y < 0 || (e.k === 'bat' && !b.slow && $('bonly').checked)) continue;
    if (shotHitsEnemy(b, e, labHitBox(e))) { b.dead = true; e.fl = 5; if (e.k !== 'diana' && --e.hp <= 0) { e.dead = true; explode(G, e.x, e.y, '#ff9a3c'); snd(160, .15, 'sawtooth', .03, -80); } }
  }
  for (const b of G.pb) for (const a of G.ast) {   // las balas del jugador se gastan contra las rocas
    if (b.dead || a.dead) continue;
    if (shotHitsEnemy(b, a, AST_CAJAS[a.t])) { b.dead = true; romperRoca(a); }
  }
  if (scen === 'asteroides') astPaso(G, cfg, cfg.arate);
  if (scen === 'jefe' && J) {
    const rb = jefeBalas(J, cfg, G, shotHitsEnemy);
    if (rb.paradas) snd(900, .05, 'square', .02);
    jefeGolpe(rb.nucleo);
    for (const c of rb.cazadores) { explode(G, c.x, c.y, '#ff4fd8', 14); snd(500, .12, 'square', .03, -200); }
    jefePaso(J, cfg, P);
    const toca = jefeChoca(J, (s, ex, ey) => spriteHitsShip(P, s, ex, ey));
    if (toca) hitMe();
    if (jefeFin === null && jefeAcabado(J)) { jefeFin = T; snd(660, .3, 'triangle', .05); }
  }
  if (scen === 'campo') {   // solo rocas del campo (sin rocas sueltas); al acabar se queda parado hasta pulsar un campo
    if (campoFin === null) campoPaso(G, cfg, campo);
    astPaso(G, cfg, 0);
    if (campoFin === null && campoAcabado(G, cfg, campo)) { campoFin = campo.t; snd(660, .15, 'triangle', .05); }
  }
  for (const a of G.ast) if (spriteHitsShip(P, a.spr, a.x, a.y)) hitMe(a);   // las balas enemigas y los enemigos las atraviesan
  for (const b of G.eb) if (shotHitsShip(b, P)) { b.dead = true; hitMe(); }
  for (const p of G.parts) { p.x += p.vx; p.y += p.vy; p.l--; }
  prunePlayerShots(G, W); pruneEnemyShots(G);
  G.en = G.en.filter(e => !e.dead); G.parts = G.parts.filter(p => p.l > 0);
  shots = shots.filter(t => T - t < 120);
  if (fichaScen()) {
    if (scen === 'fichas' && fOla && !G.en.length) { fOla = false; fichaOleadaLimpia(F, cfg, wave === 3); }
    if (fichaPaso(F, G, cfg)) { snd(880, .12, 'triangle', .05); setTimeout(() => snd(1320, .18, 'triangle', .05), 90); }   // no abre el menú
  }
}

function draw() {
  const P = G.P, fl = G.fl;
  x.fillStyle = '#04061a'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const sx = (i * 97) % W, sy = (i * 53 + fl * (1 + i % 3) * .4) % H; x.fillStyle = ['#4a5296', '#a7b0ff', '#fff'][i % 3]; x.fillRect(sx, sy, 1 + i % 3, 1 + i % 3); }
  if (scen === 'dianas') { x.strokeStyle = '#ffffff22'; x.setLineDash([4, 6]); x.beginPath(); x.moveTo(0, PY - cfg.dist); x.lineTo(W, PY - cfg.dist); x.stroke(); x.setLineDash([]); }
  if (scen === 'murcielagos' && $('tcirc').checked) {
    x.setLineDash([4, 6]); x.font = '8px ' + FONT; x.textAlign = 'center';
    for (const [m, a, l] of [[1, '55', '50%'], [2, '30', '25%']]) for (const sg of [-1, 1]) {
      const lx = P.x + sg * m * cfg.trng; if (lx < 0 || lx > W) continue;
      x.strokeStyle = '#ff5a4e' + a; x.beginPath(); x.moveTo(lx, 28); x.lineTo(lx, H); x.stroke();
      x.fillStyle = '#ff5a4e' + (a === '55' ? 'cc' : '88'); x.fillText(l, lx, PY + 28);
    }
    x.setLineDash([]);
  }
  if (scen === 'murcielagos' && batType > 1) { x.strokeStyle = '#ffd23f33'; x.setLineDash([3, 7]); x.beginPath(); x.moveTo(0, cfg.bline); x.lineTo(W, cfg.bline); x.stroke(); x.setLineDash([]); }
  if (scen === 'rodeo') { x.fillStyle = '#ff5a4e14'; x.fillRect(0, H - 28, W, 28); }
  for (const e of G.en) {
    const s = e.spr || LAB_SPR[e.t]; if (!s || e.y < -30) continue;
    x.save(); x.translate(e.x, e.y); if (e.t === 'bird') x.scale((fl >> 3) % 2 ? 1 : .8, 1);
    x.drawImage(s, -s.width / 2, -s.height / 2);
    if (e.fl > 0) { e.fl--; x.globalCompositeOperation = 'lighter'; x.drawImage(s, -s.width / 2, -s.height / 2); }
    x.restore();
  }
  astDibujar(x, G);
  if (scen === 'jefe' && J) jefeDibujar(x, J, fl);
  fichaDibujar(x, F, fl);
  drawPlayerShots(x, G);
  for (const b of G.eb) drawEnemyShot(x, b, fl, $('bbomb').checked);
  drawShip(x, G);
  if ($('hbox').checked) drawCollisionZones(x, G, e => e.spr || LAB_SPR[e.t]);
  for (const p of G.parts) { x.globalAlpha = Math.min(1, p.l / 18); x.fillStyle = p.c; x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } x.globalAlpha = 1;
  if (deadFlash > 0) { x.fillStyle = `rgba(255,90,78,${deadFlash / 120})`; x.fillRect(0, 0, W, H); deadFlash--; }
  x.font = '9px ' + FONT; x.textAlign = 'left'; x.fillStyle = '#ffd23f';
  if (scen === 'fichas') x.fillText(`FICHAS ${F.n} · LENTAS ${F.sel.s} · RÁPIDAS ${F.sel.f}`, 8, 16);
  else if (scen === 'asteroides') x.fillText(`FICHAS ${F.n} · ROCAS ${G.ast.length} · ROTAS ${rocasRotas}`, 8, 16);
  else if (scen === 'jefe' && J) {
    x.fillText(`${J.vivo ? 'ESCUDO ' + J.capas : 'DERRIBADO'} · ORBES ${J.orbes.length} · CAZA ${J.cazadores.length} · ACIERTOS ${J.golpes}`, 8, 16);
    if (jefeFin !== null) { x.textAlign = 'center'; x.fillStyle = '#5df28a'; x.font = '12px ' + FONT; x.fillText('¡VICTORIA!', W / 2, H / 2); x.font = '9px ' + FONT; x.textAlign = 'left'; }
  }
  else if (scen === 'campo') {
    const seg = Math.floor(campo.t / 60), entra = campo.t <= cfg.cdur * 60;
    x.fillText(`${CAMPO_NOMBRES[campo.v].toUpperCase()} · ${seg} S${entra ? '' : ' · YA NO ENTRAN'} · ROCAS ${G.ast.length}`, 8, 16);
    x.fillStyle = '#5df28a'; x.fillText(`FICHAS ${F.n}`, 8, H - 10); x.fillStyle = '#ffd23f';
    if (campoFin !== null) { x.textAlign = 'center'; x.fillStyle = '#5df28a'; x.font = '12px ' + FONT; x.fillText(`¡CAMPO SUPERADO! (${Math.round(campoFin / 60)} S)`, W / 2, H / 2); x.font = '9px ' + FONT; x.textAlign = 'left'; }
  }
  else x.fillText(lvl < 0 ? `LENTOS: ${PATTERNS[pS].toUpperCase()} · RÁPIDOS: ${PATTERNS[pF].toUpperCase()}` : `NIVEL ${lvl + 1}: ${SHOT_LEVELS[lvl][0].toUpperCase()}`, 8, 16);
  x.textAlign = 'right'; x.fillStyle = '#ff5a4e'; x.fillText(`GOLPES ${hits}`, W - 8, 16);
  if (batScen()) { x.textAlign = 'left'; x.fillStyle = '#5df28a'; x.fillText(`OLEADA ${wave}`, 8, H - 10); }
}

let last = performance.now(), acc = 0, uiT = 0, manual = false;
function loop(now) {
  const dt = Math.min(100, now - last); last = now; acc += dt * cfg.gs;
  if (manual) acc = 0;   // en modo manual solo avanza con __lab.step()
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  draw();
  if ((uiT += dt) > 200) {
    uiT = 0; $('sRate').textContent = (shots.length / 2).toFixed(1);
    $('sSlow').textContent = `${liveVolleys(G, true)}/${pS ? cfg.cap : 0}`;
    $('sFast').textContent = `${liveVolleys(G, false)}/${pF ? cfg.cap : 0}`;
  }
  placeKnob($('knob'), G.P.x);
  requestAnimationFrame(loop);
}
// Ganchos para pruebas automáticas (tools/probar.mjs). No afectan al laboratorio.
window.__lab = {
  state: () => ({ T, scen, wave, batType, hits, ast: G.ast.length, en: G.en.length, eb: G.eb.length, bombs: G.eb.filter(b => b.bomb).length, aimed: G.eb.filter(b => b.a).length, cfg: { ...cfg } }),
  defaults: DEFAULTS, scenarios: Object.keys(SC),
  ajustes: ajustesFase, tarjetas: () => SC_TARJETAS.filter(id => !$(id).hidden), comunesAbiertos: () => $('comunes').open,
  manual: on => { manual = on; },
  step: (n = 1) => { for (let i = 0; i < n; i++) update(); draw(); },
  world: () => G, sprites: SPR_PRUEBA,
  jefe: { J: () => J, empezar: f => { if (f) jefeForma = f; jefeEmpezar(); }, darle: () => jefeDarle(J, cfg, G.P), caja: () => jefeCajaNucleo(J), centroCaza: () => jefeCentroCaza(cfg), fin: () => jefeFin, formas: Object.keys(JEFE_FORMAS) },
  campo: { estado: () => ({ v: campo.v, t: campo.t, fin: campoFin }), empezar: v => campoEmpezar(v), aparecer: v => campoAparecer(G, cfg, v) },
  asteroides: { aparecer: t => astAparecer(G, cfg, t), romper: a => romperRoca(a), cajas: AST_CAJAS, dibujos: AST_SPR },
  formaDeDibujoVaciado: () => {
    const c = spr(['.w.', 'www']); c.getContext('2d').clearRect(0, 0, c.width, c.height);
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let pintados = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) pintados++;
    const r = { pintados, forma: spriteMask(c).on.reduce((a, b) => a + b, 0), esperada: 4 * 9 }; sprRepintar(); return r;
  },
  hitBox: e => { const { hitW, hitH } = labHitBox(e); return { hitW, hitH }; },
  fichas: { F: () => F, menu: () => fMenu, abrir: abrirMenu, cerrar: cerrarMenu, morir: die, sync: syncShot }
};
let faseGuardada = null; try { faseGuardada = localStorage.getItem(SC_GUARDA); } catch (e) { /* sin almacenamiento */ }
segUI(); setType(1); setLv(0); setSc(faseGuardada in SC ? faseGuardada : 'murcielagos'); requestAnimationFrame(loop);
