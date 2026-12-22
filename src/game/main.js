// JUEGO: niveles de LEVELS, cada uno con las oleadas de su enemigo.
// Al morir se congela la escena señalando lo que te mató y se repite la oleada en la que estabas.
// El disparo lo marcan las fichas (src/core/fichas.js): caen entre oleadas y sirven para comprar y anclar disparos.
import { W, H, PY, FONT, clamp } from '../core/base.js';
import { MINI_SHIP, SHIP, SPR_PRUEBA } from '../core/sprites.js';
import { audio, audioCtx, snd, boom } from '../core/audio.js';
import { input, setupInput, placeKnob, firePressed } from '../core/input.js';
import { makeWorld, movePlayer, explode, stepParticles, drawParticles, stepStars, drawBackground, drawShip } from '../core/world.js';
import { SHOT_DEFAULTS, firePlayer, stepPlayerShots, prunePlayerShots, drawPlayerShots } from '../core/playerShots.js';
import { ENEMY_SHOT_DEFAULTS, stepEnemyShots, pruneEnemyShots, drawEnemyShot, shotHitsShip } from '../core/enemyShots.js';
import { spriteHitsShip } from '../core/collision.js';
import { astAparecer, astPaso, astRomper, astDibujar } from '../enemies/asteroide.js';
import { ENEMIES, ELEMENTS, shotHitsEnemy } from '../enemies/index.js';
import { LEVELS } from '../levels.js';
import { FICHA_DEFAULTS, fichaNueva, fichaMorir, fichaOleadaLimpia, fichaSoltar, fichaPaso, fichaDibujar, fichaMenuHTML, fichaMenuAccion } from '../core/fichas.js';

const cv = document.getElementById('g'), x = cv.getContext('2d'), $ = id => document.getElementById(id);
const ov = $('ov'), pn = $('pn');
const SHOT = { ...SHOT_DEFAULTS, ...ENEMY_SHOT_DEFAULTS, ...FICHA_DEFAULTS, ...ELEMENTS.asteroide.defaults };
const LIVES = 3;

let hi = 0; try { hi = +localStorage.getItem('dg2-hi') || 0; } catch (e) { }
let G = makeWorld(), st = 'menu', lvl = 0, wave = 1, score = 0, waveScore = 0, lives = LIVES;
let msgT = 0, clearT = -1, deadT = 0, killer = null, F = fichaNueva();
let rocasPrueba = null;   // solo tools/probar.mjs: fija las rocas por minuto (null = las del nivel)

const level = () => LEVELS[lvl];
const enemy = () => ENEMIES[level().enemy];
const cfg = () => ({ ...SHOT, ...enemy().defaults });
const opts = () => ({ ...enemy().options, variant: level().variant });
// Rocas por minuto de este nivel: las suyas (ast) o las de AST_DEFAULTS
// (en un campo de asteroides no salen rocas sueltas: solo las del campo)
const ritmoRocas = c => enemy().campo ? 0 : rocasPrueba ?? level().ast ?? c.arate;

setupInput({
  track: $('trk'), fireBtn: $('fb'),
  onKey: (k, first) => {
    if (!first) return;
    if (k === 'p' || k === 'escape') { if (st === 'play') pause(); else if (st === 'pause' || st === 'fichas') resume(); }
    if (k === 'f') { if (st === 'fichas') resume(); else abrirFichas(); }
    if (k === 'm') audio.muted = !audio.muted;
  },
  onBlur: () => { if (st === 'play') pause(); }
});
pn.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.fa) { if (b.dataset.fa === 'close') resume(); else { fichaMenuAccion(F, cfg(), b.dataset); pintarFichas(); snd(700, .08, 'triangle'); } return; }
  const a = b.dataset.a;
  if (a === 'fichas') return abrirFichas();
  if (a === 'start') start(); else if (a === 'resume') resume(); else if (a === 'menu') showMenu();
});

/* pantallas */
function panel(h, fichas = false) { pn.innerHTML = h; pn.classList.toggle('fp', fichas); ov.hidden = false; ov.scrollTop = 0; const b = pn.querySelector('button.main'); if (b) b.focus({ preventScroll: true }); }
function showMenu() {
  st = 'menu';
  panel(`<h2>Defensa Galáctica</h2><p>Murciélagos y campos de asteroides. Los murciélagos cruzan arriba, desaparecen y vuelven desde abajo. Usa la inercia de tu disparo: si disparas moviéndote, la bala se curva.</p><p>En los campos de asteroides tienes que abrirte paso hasta salir. Al romper una roca se parte en trozos y, a veces, suelta una ficha.</p>
<div class="btns"><button data-a="start" class="main">Jugar</button></div><p class="hint">${LIVES} vidas · Récord: ${hi}</p>`);
}
function pause() { st = 'pause'; panel(`<h2>Pausa</h2><div class="btns"><button data-a="resume" class="main">Continuar</button><button data-a="fichas">Fichas (${F.n})</button><button data-a="menu">Salir al menú</button></div>`); }
// Menú de fichas: con el juego parado. Se abre con el botón FICHAS, con F o desde la pausa.
function abrirFichas() { if (st !== 'play' && st !== 'pause') return; st = 'fichas'; panel(fichaMenuHTML(F, cfg()), true); }
function pintarFichas() { pn.innerHTML = fichaMenuHTML(F, cfg()); }
$('fbtn').addEventListener('click', () => { if (st === 'fichas') resume(); else abrirFichas(); });
function resume() { ov.hidden = true; st = 'play'; }
function endScreen(won) {
  st = 'over'; const rec = score > hi;
  if (rec) { hi = score; try { localStorage.setItem('dg2-hi', hi); } catch (e) { } }
  panel(`<h2>${won ? '¡Lo has conseguido!' : 'Fin de la partida'}</h2><p>${won ? `Has superado los ${LEVELS.length} niveles.` : `Llegaste al nivel ${lvl + 1}, oleada ${wave}.`}</p><p class="big">${score} puntos</p><p class="hint">${rec ? '¡Nuevo récord!' : 'Récord: ' + hi}</p>
 <div class="btns"><button data-a="start" class="main">Jugar otra vez</button></div>`);
  snd(won ? 660 : 220, .6, 'triangle', .06, won ? 400 : -120);
}
function start() {
  score = 0; waveScore = 0; lives = LIVES; lvl = 0; G = makeWorld(); F = fichaNueva();
  ov.hidden = true; audioCtx(); startWave(1); st = 'play';
  snd(440, .15); setTimeout(() => snd(660, .2), 120);
}
function startWave(w) {
  wave = w; G.en = []; G.eb = []; G.pb = []; clearT = -1; msgT = w === 1 ? 190 : 110;
  const E = enemy();
  if (E.campo) G.campo = E.campo.nuevo(level().variant);   // un campo empieza de cero (también al morir)
  else { G.campo = null; E.spawnWave(G, w, cfg(), w === 1 ? 140 : 40); }
}

/* el jugador muere: la escena se congela y se señala lo que le ha dado */
function die(what, obj) {
  if (G.P.inv > 0 || st !== 'play') return;
  lives--; st = 'dead'; deadT = 170; killer = { what, obj }; fichaMorir(F);   // se pierde lo no anclado
  explode(G, G.P.x, PY, '#7fb2ff', 36); explode(G, G.P.x, PY, '#ff9a3c', 18);
  boom(.3, .9); snd(160, .8, 'sawtooth', .04, -100);
}
function afterDeath() {
  if (lives <= 0) { endScreen(false); return; }
  killer = null; G.P.x = W / 2; G.P.inv = 90; score = waveScore; G.ast = []; startWave(wave); st = 'play';   // al morir se borran las rocas
}

function update() {
  const c = cfg(), o = opts(), E = enemy(), P = G.P;
  G.fl++; if (msgT > 0) msgT--;
  movePlayer(G);
  if (firePressed()) firePlayer(G, c, F.sel.s, F.sel.f);
  input.tap = false;
  stepPlayerShots(G, c);
  stepEnemyShots(G, c);
  for (const e of G.en) {
    E.update(G, e, c, o);
    if (P.inv <= 0 && e.spr && spriteHitsShip(P, e.spr, e.x, e.y)) { die('UN MURCIÉLAGO', e); return; }
  }
  for (const b of G.pb) for (const e of G.en) {
    if (b.dead || e.dead || e.y < 0) continue;
    if (shotHitsEnemy(b, e, E)) { b.dead = e.dead = true; score += 100 * (lvl + 1); explode(G, e.x, e.y, '#5df28a'); boom(.1, .3); }
  }
  // asteroides: no cuentan para acabar la oleada; paran tus balas, las enemigas los atraviesan
  const A = ELEMENTS.asteroide;
  for (const b of G.pb) for (const a of G.ast) {
    if (b.dead || a.dead || !shotHitsEnemy(b, a, A.cajas[a.t])) continue;
    b.dead = true; const r = astRomper(G, a, c); score += r.puntos; G.rotas = (G.rotas || 0) + 1;
    explode(G, a.x, a.y, '#a39d8f', 8 + (2 - a.t) * 6); boom(.06, .2);
    if (r.ficha) fichaSoltar(F, a.x, a.y);
  }
  if (G.campo) E.campo.paso(G, c, G.campo);
  astPaso(G, c, ritmoRocas(c));
  for (const a of G.ast) if (P.inv <= 0 && spriteHitsShip(P, a.spr, a.x, a.y)) { die('UN ASTEROIDE', a); return; }
  for (const b of G.eb) if (P.inv <= 0 && shotHitsShip(b, P)) { die(b.bomb ? 'UNA BOMBA' : 'UNA BALA DIRIGIDA', b); return; }
  prunePlayerShots(G, W); pruneEnemyShots(G); G.en = G.en.filter(e => !e.dead);
  stepParticles(G);
  // ¿acabó la oleada? Por defecto, cuando no quedan enemigos; un campo, cuando pasa su tiempo y no quedan rocas
  const acabada = G.campo ? E.campo.acabado(G, c, G.campo) : !G.en.length;
  if (acabada && clearT < 0) {
    clearT = 100; score += 500; snd(660, .15, 'triangle', .05); setTimeout(() => snd(990, .25, 'triangle', .05), 130);
    // ficha: tras la última oleada de un nivel cae siempre; tras la última del juego, ninguna
    const ultima = wave === E.waves;
    if (!(ultima && lvl === LEVELS.length - 1)) fichaOleadaLimpia(F, c, ultima);
  }
  // coger una ficha no abre el menú (rompía el ritmo): suena y se suma al contador; el menú se abre con FICHAS, F o la pausa
  if (fichaPaso(F, G, c)) { snd(880, .12, 'triangle', .05); setTimeout(() => snd(1320, .18, 'triangle', .05), 90); }
  if (clearT > 0 && --clearT === 0) {
    waveScore = score;
    if (wave < E.waves) startWave(wave + 1);
    else if (lvl < LEVELS.length - 1) { lvl++; startWave(1); }
    else endScreen(true);
  }
}

/* dibujo */
function drawEnemy(e) { if (e.spr && e.y > -30 && e.y < H + 30) x.drawImage(e.spr, e.x - e.spr.width / 2, e.y - e.spr.height / 2); }
function draw() {
  drawBackground(x);
  if (st === 'menu') return;
  astDibujar(x, G);
  G.en.forEach(drawEnemy);
  fichaDibujar(x, F, G.fl);
  drawPlayerShots(x, G);
  for (const b of G.eb) drawEnemyShot(x, b, G.fl, false);
  if (st !== 'dead') drawShip(x, G);
  if (st === 'dead' && killer) {   // oscurece todo menos lo que te ha matado
    x.fillStyle = '#04061ab8'; x.fillRect(0, 0, W, H);
    const o = killer.obj, dibujo = !!o.spr;   // murciélago o asteroide: se pinta su dibujo
    if (dibujo) drawEnemy(o); else drawEnemyShot(x, o, G.fl, false);
    const r = dibujo ? Math.max(16, o.spr.width / 2 + 8) : 16;
    x.strokeStyle = G.fl % 16 < 8 ? '#ff5a4e' : '#ffd23f'; x.lineWidth = 3;
    x.beginPath(); x.arc(o.x, o.y, r + Math.sin(G.fl * .2) * 3, 0, Math.PI * 2); x.stroke(); x.lineWidth = 1;
    const ty = clamp(o.y > H / 2 ? o.y - r - 18 : o.y + r + 26, 80, H - 90);
    x.textAlign = 'center'; x.font = '11px ' + FONT; x.fillStyle = '#fff'; x.fillText('TE HA DADO', W / 2, ty);
    x.fillStyle = '#ffd23f'; x.fillText(killer.what, W / 2, ty + 18);
  }
  drawParticles(x, G);
  hud();
}
function hud() {
  const E = enemy(), name = E.names[level().variant];
  x.fillStyle = '#04061ab0'; x.fillRect(0, 0, W, 28);
  x.font = '10px ' + FONT; x.textAlign = 'left'; x.fillStyle = '#ffd23f'; x.fillText('PUNTOS', 8, 12);
  x.fillStyle = '#fff'; x.fillText(String(score).padStart(6, '0'), 8, 25);
  x.textAlign = 'center'; x.fillStyle = '#ff5a4e'; x.fillText('RÉCORD', W / 2, 12);
  x.fillStyle = '#fff'; x.fillText(String(Math.max(hi, score)).padStart(6, '0'), W / 2, 25);
  for (let i = 0; i < Math.min(lives, 7); i++) x.drawImage(MINI_SHIP, W - 30 - i * 26, 6);
  x.textAlign = 'left'; x.font = '8px ' + FONT; x.fillStyle = '#9aa3d6';
  // en un campo, su nombre en vez de la oleada (no se enseña cuánto falta)
  x.fillText(`NIVEL ${lvl + 1} · ${E.campo ? name.toUpperCase() : `OLEADA ${wave}/${E.waves}`}${audio.muted ? ' · SIN SONIDO' : ''}`, 8, H - 8);
  x.textAlign = 'right'; x.fillStyle = '#ffd23f'; x.fillText(`FICHAS ${F.n} · DISPARO ${F.sel.s}+${F.sel.f}`, W - 8, H - 8);
  if (msgT > 0 && st === 'play') {
    x.globalAlpha = Math.min(1, msgT / 30); x.textAlign = 'center';
    if (wave === 1) { x.fillStyle = '#ffd23f'; x.font = '18px ' + FONT; x.fillText(`NIVEL ${lvl + 1}`, W / 2, H / 2 - 24); x.fillStyle = '#fff'; x.font = '9px ' + FONT; x.fillText(name.toUpperCase(), W / 2, H / 2 + 2); }
    if (!E.campo) { x.fillStyle = '#5df28a'; x.font = '12px ' + FONT; x.fillText(`OLEADA ${wave}`, W / 2, H / 2 + (wave === 1 ? 32 : 0)); }
    x.globalAlpha = 1;
  }
  if (clearT > 0 && clearT < 90) {
    x.textAlign = 'center'; x.fillStyle = '#5df28a'; x.font = '12px ' + FONT;
    x.fillText(wave === E.waves ? (lvl < LEVELS.length - 1 ? '¡NIVEL SUPERADO!' : '¡VICTORIA!') : '¡OLEADA SUPERADA! +500', W / 2, H / 2);
  }
}

function step() {
  stepStars();
  if (st === 'play') update();
  else if (st === 'dead') { G.fl++; stepParticles(G); if (--deadT <= 0) afterDeath(); }
}
let last = performance.now(), acc = 0, manual = false;
function loop(now) {
  acc += Math.min(100, now - last); last = now;
  if (manual) acc = 0;   // en modo manual solo avanza con __dg.step()
  while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
  draw(); placeKnob($('knob'), G.P.x);
  requestAnimationFrame(loop);
}
// Ganchos para pruebas automáticas (tools/probar.mjs). No afectan al juego.
window.__dg = {
  state: () => ({ st, lvl, wave, lives, score, en: G.en.length, eb: G.eb.length, ast: G.ast.length, killer: killer && killer.what, campo: G.campo ? { ...G.campo } : null }),
  rocas: n => { rocasPrueba = n; },                     // fija las rocas por minuto (null = las del nivel)
  asteroides: { aparecer: t => astAparecer(G, cfg(), t) },
  clearWave: () => { for (const e of G.en) e.dead = true; if (G.campo) { G.campo.t = 1e9; G.ast = []; } },   // en un campo: tiempo pasado y sin rocas
  manual: on => { manual = on; },                        // detiene el reloj: solo avanza con step()
  step: (n = 1) => { for (let i = 0; i < n; i++) step(); draw(); },
  start: () => start(),
  goto: (l, w = 1) => { lvl = l; startWave(w); st = 'play'; ov.hidden = true; },
  world: () => G, input, cfg, levels: LEVELS, enemies: ENEMIES, elements: ELEMENTS, ship: SHIP, sprites: SPR_PRUEBA,
  fichas: { F: () => F, abrir: abrirFichas, cerrar: () => { if (st === 'fichas') resume(); } }
};
showMenu(); requestAnimationFrame(loop);
