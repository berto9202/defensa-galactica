// Pruebas automáticas: construye las páginas y las prueba en un Chromium sin ventana.
// Uso: node tools/probar.mjs [--capturas]
//
// Comprueba:
//  · que el build pasa (imports, nombres repetidos, sintaxis)
//  · que el juego y el laboratorio cargan sin errores en la consola
//  · las reglas de diseño (CLAUDE.md) mientras un bot invulnerable juega todas las oleadas
//  · que morir repite la oleada y devuelve los puntos que había al empezarla
//  · que las colisiones con la nave siguen la forma de los dibujos (mapa píxel a píxel)
//  · que el laboratorio arranca con los mismos valores que los *_DEFAULTS
//  · que cada escenario del laboratorio funciona
//  · que el laboratorio enseña y copia solo lo de la fase elegida, y la recuerda al volver
//  · las reglas de los asteroides (cómo entran, se parten, sueltan fichas, se borran y matan)
//  · las reglas del campo de asteroides (tamaños, entrada, trozos, ficha propia, duración, empezar de cero)
//  · las reglas del jefe final (orbes que paran balas, rayo, cazadores, golpes, zona, formaciones)
//  · que la portada enlaza con todos los laboratorios y que cada laboratorio propio trae solo su enemigo
//  · que los dibujos se repintan si el navegador los vacía con la pestaña en segundo plano
//
// Playwright no es una dependencia del juego: vive fuera del repo, en ~/.local/share/dg-pruebas
// (o en la carpeta que diga DG_PRUEBAS). Las librerías de sistema que le faltan a Chromium
// están en <esa carpeta>/libs/root (ver .claude/skills/verificar/SKILL.md).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LABS, LABS_ESTADOS } from '../src/labs.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOOLS = process.env.DG_PRUEBAS || resolve(homedir(), '.local/share/dg-pruebas');
const LIBS = resolve(TOOLS, 'libs/root/usr/lib/x86_64-linux-gnu');
const CAPTURAS = process.argv.includes('--capturas');
const MAX_FRAMES_OLEADA = 60 * 180;   // 3 minutos de juego para que el bot limpie una oleada
const MAX_FRAMES_JEFE = 60 * 360;     // el jefe es un combate largo (escudo, 24 orbes y sus cazadores): 6 minutos

let fallos = 0;
const ok = m => console.log('  ✔ ' + m);
const mal = m => { fallos++; console.log('  ✘ ' + m); };
const info = m => console.log('    · ' + m);
const check = (cond, m) => cond ? ok(m) : mal(m);

// 1. Build
console.log('Build');
try { execFileSync(process.execPath, [resolve(ROOT, 'tools/build.mjs')], { stdio: 'pipe' }); ok('node tools/build.mjs'); }
catch (e) { mal('node tools/build.mjs\n' + (e.stderr || e.stdout || e.message)); process.exit(1); }

let chromium;
try { ({ chromium } = createRequire(resolve(TOOLS, 'x.js'))('playwright')); }
catch (e) { console.log(`\nNo encuentro Playwright en ${TOOLS}. Mira .claude/skills/verificar/SKILL.md.`); process.exit(2); }
const env = { ...process.env };
if (existsSync(LIBS)) env.LD_LIBRARY_PATH = LIBS + (env.LD_LIBRARY_PATH ? ':' + env.LD_LIBRARY_PATH : '');
const browser = await chromium.launch({ env });
if (CAPTURAS) mkdirSync(resolve(ROOT, '.capturas'), { recursive: true });

// Abre una página y apunta todo lo que salga por consola como error
async function abrir(fichero) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errores.push(m.text()); });
  page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errores.push('No carga ' + r.url()); });
  await page.goto(pathToFileURL(resolve(ROOT, fichero)).href);
  await page.waitForTimeout(300);
  return { page, errores };
}
// Simula que el navegador vacía los dibujos (pestaña en segundo plano) y que se vuelve a la pestaña con el evento ev
async function vaciarYVolver(page, gancho, ev) {
  return page.evaluate(([gancho, ev]) => {
    const S = window[gancho].sprites, antes = S.pixeles(); S.vaciar(); const vacios = S.pixeles();
    if (ev === 'pageshow') dispatchEvent(new Event('pageshow')); else document.dispatchEvent(new Event(ev));
    return { antes, vacios, despues: S.pixeles() };
  }, [gancho, ev]);
}
const dibujosVuelven = (r, ev) => check(r.antes > 0 && r.vacios === 0 && r.despues === r.antes, `los dibujos vaciados por el navegador se repintan con ${ev} (${r.antes} → ${r.vacios} → ${r.despues} píxeles)`);
const capturar = async (page, nombre) => { if (CAPTURAS) await page.locator('canvas#g').screenshot({ path: resolve(ROOT, '.capturas', nombre + '.png') }); };

// Bot invencible que juega todas las oleadas de un enemigo de ideas
async function jugarIdea(page, id) {
  return page.evaluate(([id, max]) => {
    const I = window.__ideas; I.manual(true); I.elegir(id);
    const lista = I.lista.find(e => e.id === id), res = [];
    for (let v = 1; v <= lista.variantes; v++) for (let w = 1; w <= lista.oleadas; w++) {
      if (w === 1) I.variante(v);
      I.empezar(w); let f = 0, maxEn = 0, maxIb = 0, raro = false, foto = false, bajas = 0, ultima = 0; const antes = new Map();
      while (f < max) {
        const G = I.world(), P = G.P; P.inv = Math.max(P.inv, 2);
        // bot: se coloca bajo el enemigo visible más bajo al que se le puede dar, y dispara siempre
        const vis = G.en.filter(e => !e.oculto && !e.intocable && e.y > 0 && e.y < 570 && e.x > 0 && e.x < 480).sort((a, b) => b.y - a.y)[0];
        const k = I.teclas; k[' '] = true;
        // si lleva 20 s sin acertar, apunta por delante: a donde estará cuando llegue la bala
        let tx = vis ? vis.x : 0; const a = vis && antes.get(vis);
        if (a && f - ultima > 1200) tx = Math.max(18, Math.min(462, vis.x + (vis.x - a[0]) * Math.max(0, (P.y || 596) - vis.y) / (11 + vis.y - a[1])));
        antes.clear(); for (const e of G.en) antes.set(e, [e.x, e.y]);
        if (I.state().bajas !== bajas) { bajas = I.state().bajas; ultima = f; }
        k.arrowleft = !!vis && tx < P.x - 6; k.arrowright = !!vis && tx > P.x + 6;
        I.step(1); f++;
        const H = I.world();
        maxEn = Math.max(maxEn, H.en.length); maxIb = Math.max(maxIb, H.ib.length + H.eb.length);
        if (H.en.some(e => !Number.isFinite(e.x + e.y)) || H.ib.some(b => !Number.isFinite(b.x + b.y))) raro = true;
        if (w === 1 && v === 1 && !foto && f >= 240) { I.mosaico.anadir(lista.n); foto = true; }
        if (I.state().pausa) break;
      }
      const s = I.state(); res.push({ w, r: (lista.variantes > 1 ? 'V' + v + ' ' : '') + 'O' + w, f, acaba: f < max, maxEn, maxIb, raro, bajas: s.bajas, escapan: s.escapan });
    }
    const k = I.teclas; for (const t in k) k[t] = false;
    return res;
  }, [id, 60 * 150]);
}

// ¿Se puede esquivar siempre sin eliminar a nadie? Juega la oleada w de la variante v sin disparar y sigue, paso a paso, a qué
// sitios puede llegar la nave (5 px por paso) sin tocar a un enemigo. desfases: retraso del segundo grupo, en píxeles de
// recorrido. Las bombas no cuentan. holgura: píxeles que además deben sobrar a cada lado de la nave (sin holgura solo dice que
// un jugador perfecto puede; Berto no podía moverse con 12 px y dio por buenos 18). tapar: pone una barrera un momento, para ver que la prueba sabe fallar.
async function hayHueco(page, v, w, desfases, tapar = false, holgura = 0) {
  return page.evaluate(([v, w, desfases, tapar, holgura]) => {
    const I = window.__ideas; I.manual(true); let min = 999, falla = null;
    for (const des of desfases) {
      I.variante(v); I.empezar(w);
      for (const e of I.world().en) if (e.g === 1 && w === 3) e.s -= des;
      let alc = new Uint8Array(480); for (let x = 18; x <= 462; x++) alc[x] = 1;
      for (let f = 0; f < 60 * 60 && falla === null; f++) {
        I.world().P.inv = 9999; I.step(1);
        const cerca = I.world().en.filter(e => !e.oculto && Math.abs(e.y - 596) < 40), sig = new Uint8Array(480), choca = new Uint8Array(480); let n = 0;
        for (let x = 18; x <= 462; x++) if (cerca.some(e => Math.abs(e.x - x) < 40 && I.chocaEn(x, e))) for (let k = -holgura; k <= holgura; k++) choca[x + k] = 1;
        for (let x = 18; x <= 462; x++) {
          if (tapar && f === 600) continue;
          let llega = false; for (let k = -5; k <= 5 && !llega; k++) llega = !!alc[x + k];
          if (llega && !choca[x]) { sig[x] = 1; n++; }
        }
        alc = sig; min = Math.min(min, n); if (!n) falla = { des, s: +(f / 60).toFixed(1) };
      }
      if (falla) break;
    }
    return { min, falla };
  }, [v, w, desfases, tapar, holgura]);
}

// ¿Cuánto tiempo se ve a cada enemigo antes de que pueda darte? Juega 50 s la oleada w de la variante v y devuelve el menor, en
// segundos. tercera: cambia antes la barra zz3_pico (para ver que la prueba sabe fallar con el pico).
async function avisoMinimo(page, v, w, tercera = null) {
  return page.evaluate(([v, w, tercera]) => {
    const I = window.__ideas, barra = document.getElementById('zz3_pico'), antes = barra && barra.value; I.manual(true);
    const pon = x => { barra.value = x; barra.dispatchEvent(new Event('input')); };
    if (tercera !== null) pon(tercera);
    I.variante(v); I.empezar(w); const desde = new Map(); let min = 99;
    for (let f = 0; f < 3000; f++) {
      I.world().P.inv = 9999; I.step(1);
      for (const e of I.world().en) {
        if (e.oculto || e.x < -10 || e.x > 490 || e.y < -10 || e.y > 640) { desde.delete(e); continue; }
        if (!desde.has(e)) desde.set(e, f);
        if (desde.get(e) < 0 || Math.abs(e.y - 596) >= 40) continue;
        let toca = false; for (let x = 18; x <= 462 && !toca; x++) toca = Math.abs(e.x - x) < 40 && I.chocaEn(x, e);
        if (toca) { min = Math.min(min, (f - desde.get(e)) / 60); desde.set(e, -1); }
      }
    }
    if (tercera !== null) pon(antes);
    return min;
  }, [v, w, tercera]);
}

// 2. Juego
console.log('\nJuego (docs/index.html)');
let cajasJuego = {};   // caja de impacto de las balas de cada enemigo en el juego (se compara con el laboratorio)
{
  const { page, errores } = await abrir('docs/index.html');
  cajasJuego = await page.evaluate(() => Object.fromEntries(Object.entries(window.__dg.enemies).map(([k, E]) => [k, { hitW: E.hitW, hitH: E.hitH }])));
  check(await page.evaluate(() => window.__dg?.state().st) === 'menu', 'arranca en el menú');
  for (const ev of ['visibilitychange', 'pageshow']) dibujosVuelven(await vaciarYVolver(page, '__dg', ev), ev);
  await page.click('button[data-a=start]');
  check(await page.evaluate(() => window.__dg.state().st) === 'play', 'el botón Jugar empieza la partida');

  // Barra táctil: el dedo marca el centro del mando y cerca de los bordes la nave va a tope
  {
    const r = await page.locator('#trk').boundingBox(), y = r.y + r.height / 2, W = 480;
    const destino = async px => { await page.mouse.move(px, y); await page.mouse.down(); const t = await page.evaluate(() => window.__dg.input.trkX); await page.mouse.up(); return t; };
    const izq = await destino(r.x + 20), der = await destino(r.x + r.width - 20), centro = await destino(r.x + r.width / 2);
    check(izq === 18 && der === W - 18 && Math.abs(centro - W / 2) < 1, `barra: a 20 px del borde la nave va a tope a cada lado y en el centro va al centro (${izq.toFixed(0)} · ${centro.toFixed(0)} · ${der.toFixed(0)})`);
  }

  // Las pruebas de muerte, colisiones y fichas van sin rocas (una roca al azar podría cambiar el resultado);
  // los asteroides tienen sus pruebas propias y el bot juega con ellos
  await page.evaluate(() => window.__dg.rocas(0));
  // Morir repite la oleada y devuelve los puntos del principio de la oleada
  const muerte = await page.evaluate(() => {
    const d = window.__dg; d.manual(true); d.start();
    for (let i = 0; i < 240; i++) { d.world().P.inv = 2; d.step(1); }   // invulnerable mientras entran
    const G = d.world(), antes = d.state();
    const e = G.en.find(e => e.y > 0);                                  // derriba uno con una bala propia
    if (e) G.pb.push({ x: e.x, y: e.y, vx: 0, vy: 0, slow: true, v: -1 });
    G.P.inv = 2; d.step(1);
    const conPuntos = d.state().score;
    G.eb = []; G.P.inv = 0; G.eb.push({ x: G.P.x, y: 596, vx: 0, vy: 0, a: 1 }); d.step(1);
    const muerto = d.state().st; d.step(200);
    return { antes, conPuntos, muerto, despues: d.state() };
  });
  check(muerte.muerto === 'dead', 'una bala enemiga sobre la nave la mata');
  check(muerte.despues.st === 'play' && muerte.despues.wave === muerte.antes.wave && muerte.despues.lvl === muerte.antes.lvl, 'tras morir se repite la misma oleada');
  check(muerte.despues.lives === muerte.antes.lives - 1, 'se pierde una vida');
  check(muerte.conPuntos > muerte.antes.score && muerte.despues.score === muerte.antes.score, `los puntos vuelven a los del principio de la oleada (${muerte.conPuntos} → ${muerte.despues.score})`);

  // Colisiones con la nave: se pone una bala o un murciélago en cada desplazamiento y se mira si mata.
  // Lo esperado se calcula aquí, leyendo los píxeles de los dibujos, sin usar src/core/collision.js.
  const col = await page.evaluate(() => {
    const d = window.__dg; d.manual(true); d.start();
    const alpha = c => { const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return (i, j) => i >= 0 && j >= 0 && i < c.width && j < c.height && a[(j * c.width + i) * 4 + 3] > 0; };
    d.goto(0, 1); d.step(1); const batSpr = d.world().en[0].spr;
    const ship = d.ship, sOn = alpha(ship), bOn = alpha(batSpr), E = d.enemies.murcielago, upd = E.update;
    const PX = 240, PYc = d.world().P && 596, sL = PX - ship.width / 2, sT = PYc - ship.height / 2;
    const mata = (dx, dy, kind) => {
      d.goto(0, 1); const G = d.world(); G.en = []; G.eb = []; G.P.inv = 0; G.P.x = PX;
      if (kind === 'bat') G.en.push({ k: 'bat', x: PX + dx, y: PYc + dy, spr: batSpr, vx: 0, vy: 0, hp: 1 });
      else G.eb.push({ x: PX + dx, y: PYc + dy, vx: 0, vy: 0, ...(kind === 'bomb' ? { bomb: 1 } : { a: 1 }) });
      E.update = () => { }; d.step(1); E.update = upd;
      return d.state().st === 'dead';
    };
    const r = { errores: { aimed: [], bomb: [], bat: [] }, alaMata: false, huecoMata: true, pixeles: 0, celdasBala: 0 };
    for (let dy = -24; dy <= 24; dy++) for (let dx = -24; dx <= 24; dx++) for (const kind of ['aimed', 'bomb']) {
      const esp = sOn(Math.floor(PX + dx - sL), Math.floor(PYc + dy - sT)), m = mata(dx, dy, kind);
      if (m) r.celdasBala += kind === 'aimed';
      if (m !== esp && r.errores[kind].length < 5) r.errores[kind].push(`(${dx},${dy}) ${m ? 'mata' : 'no mata'}`);
    }
    for (let j = 0; j < ship.height; j++) for (let i = 0; i < ship.width; i++) r.pixeles += sOn(i, j);
    r.alaMata = mata(-15, 1, 'aimed') && mata(15, 1, 'aimed');      // punta de las alas
    r.huecoMata = mata(-12, 1, 'aimed') || mata(12, 1, 'aimed');    // hueco entre ala y cuerpo
    const bw = batSpr.width, bh = batSpr.height;
    for (let dy = -30; dy <= 30; dy++) for (let dx = -40; dx <= 40; dx++) {
      const bl = Math.round(PX + dx - bw / 2), bt = Math.round(PYc + dy - bh / 2), al = Math.round(sL), at = Math.round(sT);
      let esp = false;
      for (let j = 0; j < bh && !esp; j++) for (let i = 0; i < bw && !esp; i++) if (bOn(i, j) && sOn(bl + i - al, bt + j - at)) esp = true;
      const m = mata(dx, dy, 'bat');
      if (m !== esp && r.errores.bat.length < 5) r.errores.bat.push(`(${dx},${dy}) ${m ? 'mata' : 'no mata'}`);
    }
    return r;
  });
  check(!col.errores.aimed.length && !col.errores.bomb.length, `balas y bombas matan justo sobre los ${col.pixeles} píxeles de la nave (medido: ${col.celdasBala})` + (col.errores.aimed.length + col.errores.bomb.length ? ': ' + [...col.errores.aimed, ...col.errores.bomb].join(', ') : ''));
  check(col.alaMata && !col.huecoMata, 'una bala en la punta de un ala mata; en el hueco entre ala y cuerpo, no');
  check(!col.errores.bat.length, 'un murciélago mata solo si algún píxel suyo toca uno de la nave' + (col.errores.bat.length ? ': ' + col.errores.bat.join(', ') : ''));

  // Fichas en el juego
  const fj = await page.evaluate(() => {
    const d = window.__dg, r = {}, ov = document.getElementById('ov');
    d.manual(true); d.start(); for (let i = 0; i < 5; i++) d.step(1);
    const F = () => d.fichas.F(), G = () => d.world();
    r.inicio = F().n === 0 && F().sel.s === 1 && F().sel.f === 0;
    // disparo inicial: 1 lenta
    G().pb = []; G().P.cs = G().P.cf = 0; d.input.keys[' '] = true; d.step(1); d.input.keys[' '] = false;
    r.disparoInicial = G().pb.length === 1 && G().pb[0].slow;
    // tras la última oleada de un nivel cae siempre; tras la última del juego, ninguna
    const limpia = (l, w) => { d.goto(l, w); F().drops = []; d.clearWave(); d.step(1); return F().drops.length > 0; };
    const ult = d.levels.length - 1, olas = d.enemies[d.levels[ult].enemy].waves;
    r.caeFinNivel = limpia(0, d.enemies[d.levels[0].enemy].waves);
    r.noCaeFinJuego = !limpia(ult, olas);
    // cogerla: suma una y el juego sigue (el menú NO se abre solo)
    d.goto(0, 1); G().eb = []; G().P.inv = 9999;   // sin vaciar G.en: vaciarlo cuenta como oleada limpia y soltaría otra ficha
    F().drops = [{ x: G().P.x, y: 540 }]; let k = 0; while (F().drops.length && k++ < 100) d.step(1);
    r.coge = F().n === 1 && d.state().st === 'play' && ov.hidden;
    const fl0 = G().fl; d.step(5); r.sigue = G().fl === fl0 + 5;
    // el menú se abre a mano y para el juego
    d.fichas.abrir(); r.menu = d.state().st === 'fichas' && !ov.hidden && ov.querySelector('.fmejs') !== null;
    const fl = G().fl; d.step(20); r.pausa = G().fl === fl;
    // comprar con el menú: Rápido 1 y pasar a 1 rápida
    ov.querySelector('button[data-fa=buy][data-t=R][data-n="1"]').click();
    ov.querySelector('button[data-fa=sel][data-k=f][data-n="1"]').click();
    r.compra = F().own.R[0] === 1 && F().n === 0 && F().sel.f === 1 && F().sel.s === 0;
    ov.querySelector('button[data-fa=close]').click(); r.cierra = d.state().st === 'play' && ov.hidden;
    G().pb = []; G().P.cs = G().P.cf = 0; d.input.keys[' '] = true; d.step(1); d.input.keys[' '] = false;
    r.disparoComprado = G().pb.length === 1 && !G().pb[0].slow;
    // botón FICHAS bajo FUEGO y desde la pausa
    document.getElementById('fbtn').click(); r.boton = d.state().st === 'fichas';
    document.getElementById('fbtn').click(); r.botonCierra = d.state().st === 'play';
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'p' }));
    const bp = ov.querySelector('button[data-a=fichas]'); bp.click(); r.desdePausa = d.state().st === 'fichas';
    ov.querySelector('button[data-fa=close]').click();
    // morir: se pierde lo comprado sin anclar y las fichas; vuelve al mejor anclado (1 lenta)
    F().n = 2; G().P.inv = 0; G().eb = [{ x: G().P.x, y: 597, vx: 0, vy: 0, a: 1 }]; d.step(1);
    r.muerte = d.state().st === 'dead' && F().own.R[0] === 0 && F().n === 0 && F().sel.s === 1 && F().sel.f === 0;
    return r;
  });
  const fjMal = Object.entries(fj).filter(([, v]) => !v).map(([k]) => k);
  check(!fjMal.length, 'fichas en el juego: cae tras cada nivel y no al final, cogerla suma sin parar el juego, el menú para el juego, comprar cambia el disparo, botón FICHAS y pausa, morir pierde lo no anclado' + (fjMal.length ? ': fallan ' + fjMal.join(', ') : ''));
  {
    const fb = await page.locator('#fb').boundingBox(), bb = await page.locator('#fbtn').boundingBox();
    check(bb && bb.y >= fb.y + fb.height && Math.abs(bb.x + bb.width / 2 - (fb.x + fb.width / 2)) < 2, 'el botón FICHAS está justo debajo de FUEGO');
  }
  await page.evaluate(() => { const d = window.__dg; d.start(); d.manual(true); d.step(5); d.fichas.F().n = 2; d.fichas.abrir(); });
  await capturar(page, 'juego-fichas-menu');
  await page.evaluate(() => window.__dg.fichas.cerrar());

  // Asteroides en el juego (notas/tasks/enemigo-asteroides.md)
  const astJ = await page.evaluate(() => {
    const d = window.__dg, r = {}, A = d.elements.asteroide, G = () => d.world(); d.manual(true); d.rocas(0); d.start(); d.step(1);
    r.ritmoDeLosDefaults = d.cfg().arate === A.defaults.arate;
    // una bala la rompe, se gasta y suma sus puntos (antes de que entren los murciélagos)
    d.goto(0, 1); G().P.inv = 9999; G().ast = [];
    const roca = d.asteroides.aparecer(0); Object.assign(roca, { x: 240, y: 300, vx: 0, vy: .05 });
    const s0 = d.state().score; G().pb = [{ x: 240, y: 300, vx: 0, vy: 0, slow: false }]; d.step(1);
    r.balaRompeYPuntua = roca.dead && G().pb.length === 0 && d.state().score === s0 + A.puntos[0] && G().ast.length === 2;
    // no impiden acabar la oleada: con rocas en pantalla, limpiar los murciélagos pasa a la oleada 2
    const queda = G().ast[0]; Object.assign(queda, { y: 80, vy: .01 });
    for (const e of G().en) e.dead = true; for (let i = 0; i < 120; i++) { G().P.inv = 9999; d.step(1); }
    r.noBloqueanOleada = d.state().wave === 2 && G().ast.includes(queda);
    // tocarla mata, se señala como asteroide y al volver ya no quedan rocas
    G().ast = []; G().eb = []; G().P.inv = 0;
    const c = d.asteroides.aparecer(1); Object.assign(c, { x: G().P.x, y: 598, vx: 0, vy: .01 }); d.step(1);
    r.mata = d.state().st === 'dead' && d.state().killer === 'UN ASTEROIDE';
    d.step(200); r.alVolverSinRocas = d.state().st === 'play' && G().ast.length === 0;
    // salen solas al ritmo marcado: con 40 por minuto, en un minuto unas 40; con ast: 0 en el nivel, ninguna
    const cuenta = () => { const vistas = new Set(); for (let i = 0; i < 3600; i++) { G().P.inv = 9999; d.step(1); for (const a of G().ast) vistas.add(a); } return vistas.size; };
    d.goto(0, 1); G().ast = []; d.rocas(40); r.en1min40 = cuenta(); r.ritmo = r.en1min40 >= 20 && r.en1min40 <= 65;
    d.rocas(null); d.levels[0].ast = 0; d.goto(0, 1); G().ast = []; r.nivelSinRocas = cuenta() === 0; delete d.levels[0].ast;
    d.rocas(0); G().ast = [];
    return r;
  });
  const astJMal = Object.entries(astJ).filter(([k, v]) => v === false).map(([k]) => k);
  check(!astJMal.length, `asteroides en el juego: salen con las rocas por minuto de los defaults (o las del nivel; con 0, ninguna), una bala los rompe y suma, no impiden acabar la oleada, matan y se borran al morir (40/min → ${astJ.en1min40} en un minuto)` + (astJMal.length ? ': fallan ' + astJMal.join(', ') : ''));
  await page.evaluate(() => { const d = window.__dg; d.start(); d.manual(true); d.step(200); for (const [t, x, y] of [[0, 110, 260], [1, 330, 200], [2, 250, 380]]) Object.assign(d.asteroides.aparecer(t), { x, y }); d.world().P.inv = 9999; d.step(20); });
  await capturar(page, 'juego-asteroides');
  // Campo de asteroides en el juego (notas/tasks/enemigo-campo-asteroides.md)
  const cj = await page.evaluate(() => {
    const d = window.__dg, r = {}, G = () => d.world(); d.manual(true); d.rocas(null); d.start(); d.step(1);
    r.ordenIntercalado = d.levels.map(l => l.enemy + l.variant).join(',') === 'murcielago1,zigzag1,campo1,murcielago2,zigzag2,campo2,murcielago3,zigzag3,campo3,jefe1';
    const GRAVA = d.levels.findIndex(l => l.enemy === 'campo'), PEDREGAL = d.levels.findIndex(l => l.enemy === 'campo' && l.variant === 2);
    // Grava: sin murciélagos ni rocas sueltas, y no acaba antes de su tiempo
    d.goto(GRAVA, 1); G().ast = []; const c = d.cfg(); let antes = false, murc = false, sueltas = false, cayo = false;
    const paso = () => { G().P.inv = 9999; const n = d.fichas.F().drops.length; d.step(1); if (d.fichas.F().drops.length > n) cayo = true; if (d.state().lvl !== GRAVA) return; if (G().en.length) murc = true; if (G().ast.some(a => a.origen !== 'campo')) sueltas = true; };   // solo mientras dura el campo
    for (let i = 0; i < c.cdur * 60; i++) { paso(); if (d.state().lvl !== GRAVA || d.state().st !== 'play') antes = true; }
    r.noAcabaAntesDeTiempo = !antes; r.hayRocasAlAcabarElTiempo = G().ast.length > 0;
    // pasado el tiempo y vacía la pantalla, sale su ficha y pasa al nivel siguiente
    let k = 0; while (d.state().lvl === GRAVA && k++ < 9000) paso();
    r.pasaAlSiguiente = d.state().lvl === GRAVA + 1 && d.state().wave === 1; r.sueltaFicha = cayo;
    r.sinMurcielagos = !murc; r.sinRocasSueltas = !sueltas;
    const segundos = (c.cdur * 60 + k) / 60;
    // morir en un campo lo empieza de cero
    d.goto(PEDREGAL, 1); for (let i = 0; i < 600; i++) { G().P.inv = 9999; d.step(1); }
    const t1 = d.state().campo.t;
    G().P.inv = 0; G().eb = [{ x: G().P.x, y: 597, vx: 0, vy: 0, a: 1 }]; d.step(1); r.muere = d.state().st === 'dead';
    let j = 0; while (d.state().st === 'dead' && j++ < 400) d.step(1);
    r.empiezaDeCero = t1 >= 600 && d.state().st === 'play' && d.state().lvl === PEDREGAL && d.state().campo.t <= 1 && G().ast.length <= 1;
    return { r, segundos };
  });
  const cjMal = Object.entries(cj.r).filter(([, v]) => !v).map(([k]) => k);
  check(!cjMal.length, `campo en el juego: orden de los niveles, sin enemigos ni rocas sueltas, no acaba antes de tiempo, acaba al vaciarse con su ficha (Grava: ${cj.segundos.toFixed(0)} s) y morir lo empieza de cero` + (cjMal.length ? ': fallan ' + cjMal.join(', ') : ''));
  await page.evaluate(() => { const d = window.__dg; d.start(); d.goto(d.levels.findIndex(l => l.enemy === 'campo' && l.variant === 2), 1); for (let i = 0; i < 1500; i++) { d.world().P.inv = 9999; d.step(1); } });
  await capturar(page, 'juego-campo');
  // Zigzagueantes en el juego (notas/tasks/enemigo-zigzag.md)
  const zj = await page.evaluate(() => {
    const d = window.__dg, r = {}, G = () => d.world(), dib = new Set(); d.manual(true); d.rocas(0); d.start(); d.step(1);
    d.levels.forEach((l, i) => {
      if (l.enemy !== 'zigzag') return;
      const n = d.enemies.zigzag.defaults[`zz${l.variant}_n`], q = `v${l.variant}_`;
      d.goto(i, 1); dib.add(G().en[0].spr); r[q + 'oleada1Izquierda'] = G().en.length === n && G().en.every(e => e.g === 0);
      d.goto(i, 2); r[q + 'oleada2Derecha'] = G().en.length === n && G().en.every(e => e.g === 1);
      d.goto(i, 3); r[q + 'oleada3Los2'] = G().en.length === 2 * n;
      // ronda de eliminación: en 1 minuto sin disparar no se va ninguno y pasan por la zona de la nave
      let abajo = false; for (let k = 0; k < 3600; k++) { G().P.inv = 9999; d.step(1); if (G().en.some(e => !e.oculto && Math.abs(e.y - 596) < 10)) abajo = true; }
      r[q + 'noSeVan'] = d.state().wave === 3 && G().en.length === 2 * n; r[q + 'bajanATuZona'] = abajo;
    });
    r.unDibujoPorVariante = dib.size === 3;
    // escondido: ni le dan las balas ni choca; a la vista, mata y se dice quién ha sido
    const L = d.levels.findIndex(l => l.enemy === 'zigzag'), E = d.enemies.zigzag, upd = E.update;
    d.goto(L, 1); E.update = () => { }; const e = G().en[0]; Object.assign(e, { x: 240, y: 596, oculto: true });
    G().P.x = 240; G().P.inv = 0; G().pb = [{ x: 240, y: 596, vx: 0, vy: 0, slow: false }]; d.step(1);
    r.escondidoNoCuenta = !e.dead && d.state().st === 'play';
    e.oculto = false; G().pb = []; G().P.inv = 0; d.step(1); E.update = upd;
    r.mataYSeDice = d.state().st === 'dead' && d.state().killer === 'UN ZIGZAGUEANTE';
    // Variante 3: cruzan a la altura del embudo y ninguno asoma por abajo sin haber bajado antes
    d.start(); d.goto(d.levels.findIndex(l => l.enemy === 'zigzag' && l.variant === 3), 1); r.embudo = false; r.sinPico = true;
    const visto = new Map();
    for (let i = 0; i < 900; i++) { G().P.inv = 9985; d.step(1); for (const e of G().en) {
      if (e.oculto) { visto.delete(e); continue; }
      if (!visto.has(e)) { visto.set(e, e.y); if (e.y > 600) r.sinPico = false; }
      if (Math.abs(e.y - d.enemies.zigzag.defaults.zz3_emby) < .5 && e.x > 60 && e.x < 190 && Math.abs(visto.get(e) - e.y) < .5) r.embudo = true;
    } }
    return r;
  });
  const zjMal = Object.entries(zj).filter(([, v]) => !v).map(([k]) => k);
  check(!zjMal.length, 'zigzagueantes en el juego: izquierda, derecha y los dos, un dibujo por variante, no se van en 1 minuto sin disparar, escondidos ni chocan ni reciben balas, la variante 3 cae en embudo y no asoma por abajo, y al matarte se dice quién ha sido' + (zjMal.length ? ': fallan ' + zjMal.join(', ') : ''));
  for (const v of [1, 2, 3]) {
    await page.evaluate(v => { const d = window.__dg; d.start(); d.goto(d.levels.findIndex(l => l.enemy === 'zigzag' && l.variant === v), 3); for (let i = 0; i < [330, 250, 330][v - 1]; i++) { d.world().P.inv = 9985; d.step(1); } if (v === 3) for (let i = 0; i < 900 && !d.world().en.some(e => !e.oculto && Math.abs(e.x - 255) < 1 && e.y > 580); i++) { d.world().P.inv = 9985; d.step(1); } }, v);
    await capturar(page, `juego-zigzag-${v}`);
  }
  // Jefe final en el juego (notas/tasks/enemigo-jefe.md)
  const jj = await page.evaluate(() => {
    const d = window.__dg, r = {}, G = () => d.world(), PY = 596; d.manual(true); d.rocas(null); d.start(); d.step(1);
    const L = d.levels.length - 1; d.goto(L, 1); const c = d.cfg(), J = () => G().jefe;
    r.ultimoNivel = d.levels[L].enemy === 'jefe' && d.enemies.jefe.waves === 1;
    r.empiezaEntero = !!J() && J().orbes.length === c.jn && J().capas === 2 && J().forma === d.enemies.jefe.options.forma;
    let rocas = false; for (let i = 0; i < 900; i++) { G().P.inv = 9999; d.step(1); if (G().ast.length) rocas = true; }
    r.sinRocasSueltas = !rocas;
    // romper una capa suma sus puntos; mientras hay escudo no suelta orbes
    const s0 = d.state().score; let sueltas = false;
    for (let i = 0; i < c.jcapa; i++) { G().P.inv = 9999; G().pb = [{ x: J().x, y: J().y, vx: 0, vy: 0, slow: false }]; d.step(1); if (J().cazadores.length) sueltas = true; }
    r.capaRotaPuntua = J().capas === 1 && d.state().score === s0 + d.enemies.jefe.puntos.capa && !sueltas;
    // tocar un cazador mata y se señala; al volver, el jefe empieza de cero
    G().P.inv = 0; J().cazadores.push({ x: G().P.x, y: PY, vx: 0, vy: 0 }); d.step(1);
    r.cazadorMata = d.state().st === 'dead' && d.state().killer === 'UN ORBE CAZADOR';
    let k = 0; while (d.state().st === 'dead' && k++ < 400) d.step(1);
    r.morirEmpiezaDeCero = d.state().st === 'play' && d.state().lvl === L && J().capas === 2 && J().golpes === 0 && J().orbes.length === c.jn && !J().cazadores.length;
    return { r, jcapa: c.jcapa };
  });
  const jjMal = Object.entries(jj.r).filter(([, v]) => !v).map(([k]) => k);
  check(!jjMal.length, `jefe en el juego: es el último nivel, sin rocas sueltas, empieza con todos los orbes y el escudo entero, romper una capa (${jj.jcapa} golpes) suma puntos sin soltar orbes, un cazador mata y morir lo empieza de cero` + (jjMal.length ? ': fallan ' + jjMal.join(', ') : ''));
  await page.evaluate(() => { const d = window.__dg; d.start(); d.goto(d.levels.length - 1, 1); for (let i = 0; i < 700; i++) { d.world().P.inv = 9985; d.step(1); } });   // tras el paso queda en 9984, que no cae en el parpadeo: la nave se ve
  await capturar(page, 'juego-jefe');
  await page.evaluate(() => window.__dg.rocas(null));   // el bot juega con las rocas de cada nivel

  // Bot invulnerable que juega cada oleada de cada nivel y vigila las reglas de diseño
  const niveles = await page.evaluate(() => window.__dg.levels.map(l => ({ ...l, waves: window.__dg.enemies[l.enemy].waves })));
  for (let l = 0; l < niveles.length; l++) for (let w = 1; w <= niveles[l].waves; w++) {
    const r = await page.evaluate(([l, w, max]) => {
      const d = window.__dg, inp = d.input; d.manual(true); d.goto(l, w);
      const c = d.cfg(), vyPrev = new WeakMap(), problemas = new Set();
      let f = 0, maxEb = 0, maxPb = 0, maxAst = 0, maxCaz = 0, bombas = 0, dirigidas = 0, cogidas = 0, nAntes = d.fichas.F().n, rotas0 = d.world().rotas || 0, enAntes = d.world().en.length, ultima = 0; const antes = new Map();
      const ini = d.state();
      while (f < max) {
        const G = d.world(), P = G.P; P.inv = Math.max(P.inv, 2);   // invulnerable
        // bot: dispara siempre y se coloca bajo el enemigo visible más bajo (en un campo, bajo la roca más baja;
        // con el jefe, bajo el cazador más bajo que esté por encima de la nave y, si no hay, bajo el núcleo)
        const J = G.jefe, cand = J ? [...J.cazadores.filter(h => h.y < 570), ...(J.vivo ? [J] : [])] : G.en.length ? G.en : G.ast.filter(a => a.y < 540);
        const vis = cand.filter(e => e.y > 0 && e.y < 570 && e.x > 0 && e.x < 480).sort((a, b) => b.y - a.y)[0];
        if (J) { maxCaz = Math.max(maxCaz, J.cazadores.length); }
        // si lleva 20 s sin acertar a un enemigo, apunta por delante (como en jugarIdea)
        if (G.en.length !== enAntes) { enAntes = G.en.length; ultima = f; }
        let tx = vis ? vis.x : 0; const a = vis && antes.get(vis);
        if (a && f - ultima > 1200 && G.en.length) tx = Math.max(18, Math.min(462, vis.x + (vis.x - a[0]) * Math.max(0, 596 - vis.y) / (11 + vis.y - a[1])));
        antes.clear(); for (const e of G.en) antes.set(e, [e.x, e.y]);
        inp.keys[' '] = true; inp.keys.arrowleft = vis && tx < P.x - 6; inp.keys.arrowright = vis && tx > P.x + 6;
        d.step(1); f++;
        if (d.fichas.F().n > nAntes) cogidas++; nAntes = d.fichas.F().n;   // coger una ficha no para el juego
        const s = d.state(); if (s.st !== 'play' || s.wave !== ini.wave || s.lvl !== ini.lvl) break;
        const H = d.world();
        maxEb = Math.max(maxEb, H.eb.length); maxPb = Math.max(maxPb, H.pb.length); maxAst = Math.max(maxAst, H.ast.length);
        if (H.pb.length > c.cap) problemas.add(`más de ${c.cap} balas del jugador en pantalla (${H.pb.length})`);
        for (const b of H.eb) {
          if (!Number.isFinite(b.x + b.y + b.vx + b.vy)) problemas.add('bala enemiga con posición no numérica');
          if (vyPrev.has(b)) { if (Math.abs(b.vy - vyPrev.get(b) - c.eg) > 1e-9) problemas.add('una bala enemiga no cae con la gravedad común'); }
          else {
            if (b.bomb) { bombas++; if (b.vy !== 0) problemas.add('una bomba sale con impulso vertical'); }
            else if (b.a) { dirigidas++; if (b.vy < -1e-9) problemas.add('una bala dirigida sale hacia arriba'); }
          }
          vyPrev.set(b, b.vy);
        }
        for (const e of H.en) if (!Number.isFinite(e.x + e.y)) problemas.add('enemigo con posición no numérica');
      }
      for (const k in inp.keys) inp.keys[k] = false;
      const fin = d.state();
      const caz = d.world().jefe ? d.world().jefe.cazadores.map(h => [Math.round(h.x), Math.round(h.y), Math.round(h.vx * 10) / 10, Math.round(h.vy * 10) / 10]) : null;
      return { caz, f, limpia: f < max, fin, maxEb, maxPb, maxAst, maxCaz, rotas: (d.world().rotas || 0) - rotas0, bombas, dirigidas, cogidas, problemas: [...problemas] };
    }, [l, w, niveles[l].enemy === 'jefe' ? MAX_FRAMES_JEFE : MAX_FRAMES_OLEADA]);
    const nombre = `nivel ${l + 1} (${niveles[l].enemy} v${niveles[l].variant}), oleada ${w}`;
    if (r.problemas.length) mal(`${nombre}: ${r.problemas.join('; ')}`);
    else check(r.limpia, `${nombre}: el bot la limpia en ${(r.f / 60).toFixed(1)} s · ` + (niveles[l].enemy === 'campo' ? `máx ${r.maxAst} rocas en pantalla · rompió ${r.rotas}` : niveles[l].enemy === 'jefe' ? `máx ${r.maxCaz} cazadores a la vez` + (r.limpia ? '' : ` · se queda así: ${JSON.stringify(r.fin.jefe)} ${JSON.stringify(r.caz)}`) : `máx ${r.maxEb} balas enemigas · ${r.bombas} bombas, ${r.dirigidas} dirigidas`) + `${r.cogidas ? ` · cogió ${r.cogidas} ficha${r.cogidas > 1 ? 's' : ''}` : ''}`);
    if (l === niveles.length - 1 && w === niveles[l].waves && r.limpia) check(r.fin.st === 'over', 'al acabar la última oleada sale la pantalla de victoria');
  }
  await page.evaluate(() => { window.__dg.goto(0, 1); window.__dg.step(400); });
  await capturar(page, 'juego');
  check(!errores.length, 'sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

// 3. Laboratorio
console.log('\nLaboratorio (docs/lab/inicial.html)');
{
  const { page, errores } = await abrir('docs/lab/inicial.html');
  // los valores iniciales de las barras deben ser los *_DEFAULTS (única fuente de verdad)
  const distintos = await page.evaluate(() => {
    const { defaults, state } = window.__lab, cfg = state().cfg;
    return Object.keys(defaults).filter(k => k in cfg && cfg[k] !== defaults[k]).map(k => `${k}: barra ${cfg[k]} ≠ módulo ${defaults[k]}`);
  });
  check(!distintos.length, 'las barras arrancan con los valores de los *_DEFAULTS' + (distintos.length ? ': ' + distintos.join(', ') : ''));
  const sinBarra = await page.evaluate(() => { const { defaults, state } = window.__lab, cfg = state().cfg; return Object.keys(defaults).filter(k => !(k in cfg)); });
  if (sinBarra.length) info('valores de los módulos sin barra en el laboratorio: ' + sinBarra.join(', '));

  await page.evaluate(() => window.__lab.manual(true));
  // la forma de colisión de un dibujo sale de sus filas de letras: aunque el navegador lo vacíe, sigue entera
  const forma = await page.evaluate(() => window.__lab.formaDeDibujoVaciado());
  check(forma.pintados === 0 && forma.forma === forma.esperada, `la forma de colisión de un dibujo vaciado por el navegador sigue entera (${forma.forma} de ${forma.esperada} píxeles)`);
  // el laboratorio usa la misma colisión que el juego: una bala en la punta de un ala cuenta como golpe
  const golpeAla = await page.evaluate(() => {
    const L = window.__lab, G = L.world(), h0 = L.state().hits; G.en = []; G.eb = []; G.P.inv = 0;
    G.eb.push({ x: G.P.x - 15, y: 597, vx: 0, vy: 0, a: 1 }); L.step(1);
    const h1 = L.state().hits; G.P.inv = 0; G.eb = [{ x: G.P.x - 12, y: 597, vx: 0, vy: 0, a: 1 }]; L.step(1);
    return { ala: h1 - h0, hueco: L.state().hits - h1 };
  });
  check(golpeAla.ala === 1 && golpeAla.hueco === 0, 'en el laboratorio, la punta del ala recibe golpes y el hueco no (misma colisión que el juego)');
  dibujosVuelven(await vaciarYVolver(page, '__lab', 'visibilitychange'), 'visibilitychange en el laboratorio');
  // las balas del jugador aciertan con la caja de la ficha del enemigo (la del juego), no con una propia
  const cajaBat = cajasJuego.murcielago;
  const aciertos = await page.evaluate(({ hitW, hitH }) => {
    const L = window.__lab, G = L.world(), r = {};
    for (const [nombre, dx, dy] of [['dentroX', hitW - .5, 0], ['fueraX', hitW + .5, 0], ['dentroY', 0, hitH - .5], ['fueraY', 0, hitH + .5]]) {
      G.en = [{ k: 'diana', t: 'crab', x: 200, y: 300, vx: 0, vy: 0, hp: 1 }]; G.eb = [];
      G.pb = [{ x: 200 + dx, y: 300 + dy, vx: 0, vy: 0, slow: false }]; L.step(1);
      r[nombre] = G.en[0].fl > 0;   // al acertar se pone a 5 (el dibujo le resta 1 en el mismo paso)
    }
    G.en = []; G.pb = [];
    return r;
  }, cajaBat);
  check(aciertos.dentroX && !aciertos.fueraX && aciertos.dentroY && !aciertos.fueraY,
    `en el laboratorio, una bala acierta justo dentro de la caja del murciélago del juego (${cajaBat.hitW * 2}×${cajaBat.hitH * 2}) y falla justo fuera` + (aciertos.dentroX && !aciertos.fueraX && aciertos.dentroY && !aciertos.fueraY ? '' : ': ' + JSON.stringify(aciertos)));
  // Fichas: reglas de compra, anclaje, elección y muerte, pulsando los botones del menú
  await page.click('button[data-s=fichas]');
  const fr = await page.evaluate(() => {
    const L = window.__lab, Fx = L.fichas, F = () => Fx.F(), r = {}, $ = id => document.getElementById(id);
    const act = (fa, t, n) => { const b = document.querySelector(`#fpn button[data-fa=${fa}][data-t=${t}][data-n="${n}"]`); if (!b || b.disabled) return false; b.click(); return true; };
    const sel = (k, n) => document.querySelector(`#fpn button[data-fa=sel][data-k=${k}][data-n="${n}"]`).click();
    const dar = (k = 1) => { for (let i = 0; i < k; i++) $('fgive').click(); };
    r.inicio = JSON.stringify(F().own) === '{"L":[2,0,0],"R":[0,0,0],"C":[0,0,0]}' && F().sel.s === 1 && F().sel.f === 0 && F().n === 0;
    Fx.abrir(); r.menuAbre = !$('fov').hidden;
    r.sinFichas = !act('buy', 'R', 1);
    dar(); r.compraR1 = act('buy', 'R', 1) && F().n === 0 && F().own.R[0] === 1;
    dar(); r.escalon = !act('buy', 'R', 3) && act('buy', 'R', 2);
    dar(); r.combo1 = act('buy', 'C', 1);
    dar(); r.combo2SinLento2 = !act('buy', 'C', 2) && act('buy', 'L', 2) && F().n === 0;
    sel('f', 1); r.sel11 = F().sel.s === 1 && F().sel.f === 1;          // con Combinado 1
    sel('s', 2); r.sel20 = F().sel.s === 2 && F().sel.f === 0;          // 2 + 1 pediría Combinado 2: cambia a solo lentas
    dar(2); r.anclaEscalon = !act('anc', 'R', 2) && act('anc', 'R', 1) && F().n === 0;
    dar(2); r.anclaR2 = act('anc', 'R', 2);
    dar(2); r.anclaC1 = act('anc', 'C', 1);
    dar(1); r.compraR3 = act('buy', 'R', 3);
    dar(3); sel('f', 3); sel('s', 0);
    r.antes = JSON.stringify(F().own) + ` fichas ${F().n} disparo ${F().sel.s}+${F().sel.f}`;
    Fx.cerrar(); Fx.morir();
    r.despues = JSON.stringify(F().own) + ` fichas ${F().n} disparo ${F().sel.s}+${F().sel.f}`;
    r.ejemplo = r.despues === '{"L":[2,0,0],"R":[2,2,0],"C":[2,0,0]} fichas 0 disparo 0+2';
    return r;
  });
  const frMal = Object.entries(fr).filter(([k, v]) => v === false).map(([k]) => k);
  check(!frMal.length, 'fichas: requisitos y precios de comprar y anclar, combinaciones y elección de disparo' + (frMal.length ? ': fallan ' + frMal.join(', ') : ''));
  check(fr.ejemplo, `fichas: el ejemplo de Berto al morir (${fr.antes} → ${fr.despues})`);
  // el disparo que sale es el elegido (tras morir: 2 rápidas, ninguna lenta)
  await page.evaluate(() => { const G = window.__lab.world(); G.pb = []; G.P.cs = G.P.cf = 0; });
  await page.keyboard.down(' '); await page.evaluate(() => window.__lab.step(1)); await page.keyboard.up(' ');
  const salen = await page.evaluate(() => { const G = window.__lab.world(); return { lentas: G.pb.filter(b => b.slow).length, rapidas: G.pb.filter(b => !b.slow).length }; });
  check(salen.lentas === 0 && salen.rapidas === 2, `fichas: sale el disparo elegido (${salen.lentas} lentas y ${salen.rapidas} rápidas)`);
  // caída: probabilidad 0 en la oleada 1 → nada; probabilidad 1 → cae; tras la oleada 3 cae siempre
  const caida = await page.evaluate(() => {
    const L = window.__lab, F = () => L.fichas.F(), G = L.world(), r = {};
    const barra = (id, v) => { const i = document.getElementById(id); i.value = v; i.dispatchEvent(new Event('input')); };
    const limpia = w => { document.querySelector(`#bw button[data-w="${w}"]`).click(); F().drops = []; for (const e of G.en) e.dead = true; L.step(1); return F().drops.length > 0; };
    barra('fprob', 0); r.ola1prob0 = !limpia(1); r.ola3prob0 = limpia(3);
    barra('fprob', 1); r.ola1prob1 = limpia(1);
    barra('fprob', window.__lab.defaults.fprob);
    // si llega al fondo sin tocar la nave, se pierde
    const n0 = F().n; G.en = []; G.eb = [];
    F().drops = [{ x: G.P.x > 240 ? 60 : 420, y: 600 }]; L.step(60); r.sePierde = !F().drops.length && F().n === n0 && !L.fichas.menu();
    // si cae sobre la nave, suma una y todo sigue; el menú se abre a mano y lo para
    F().drops = [{ x: G.P.x, y: 540 }]; let k = 0; while (F().drops.length && k++ < 100) L.step(1);
    r.coge = F().n === n0 + 1 && !L.fichas.menu() && document.getElementById('fov').hidden;
    const t1 = L.state().T; L.step(5); r.sigue = L.state().T === t1 + 5;
    document.getElementById('fbtn').click(); r.botonAbre = L.fichas.menu();
    const t0 = L.state().T; L.step(30); r.pausa = L.state().T === t0;
    L.fichas.cerrar(); F().drops = [{ x: 300, y: 200 }]; L.step(1);
    return r;
  });
  const caMal = Object.entries(caida).filter(([, v]) => !v).map(([k]) => k);
  check(!caMal.length, 'fichas: caen al limpiar oleada (siempre tras la 3), se pierden si llegan al fondo, cogerlas no para el juego y el botón FICHAS abre el menú en pausa' + (caMal.length ? ': fallan ' + caMal.join(', ') : ''));
  await capturar(page, 'lab-fichas-cae');
  await page.evaluate(() => window.__lab.fichas.abrir());
  await capturar(page, 'lab-fichas-menu');
  await page.evaluate(() => window.__lab.fichas.cerrar());

  await page.click('#comunes > summary');   // la casilla está en los ajustes comunes, plegados al empezar
  await page.check('#hbox');
  await page.evaluate(() => window.__lab.step(240));
  await capturar(page, 'lab-zonas-colision');
  await page.uncheck('#hbox');
  await page.click('#comunes > summary');
  for (const sc of await page.evaluate(() => window.__lab.scenarios)) {
    await page.click(`button[data-s=${sc}]`);
    if (sc === 'asteroides') await page.evaluate(() => { for (const t of [0, 1, 2]) window.__lab.asteroides.aparecer(t); });
    const r = await page.evaluate(() => {
      let maxEn = 0, raro = false;
      const cajas = {};
      for (let i = 0; i < 900; i++) { window.__lab.step(1); const G = window.__lab.world(); maxEn = Math.max(maxEn, G.en.length + G.ast.length + (window.__lab.state().scen === 'jefe' ? window.__lab.jefe.J().orbes.length + 1 : 0)); if ([...G.en, ...G.ast].some(e => !Number.isFinite(e.x + e.y)) || G.eb.some(b => !Number.isFinite(b.x + b.y))) raro = true; for (const e of G.en) cajas[e.k + '/' + e.t] = window.__lab.hitBox(e); }
      return { maxEn, raro, scen: window.__lab.state().scen, cajas };
    });
    check(r.scen === sc && r.maxEn > 0 && !r.raro, `escenario "${sc}": aparecen enemigos (máx ${r.maxEn}) y todo se mueve con números válidos`);
    const malas = Object.entries(r.cajas).filter(([, c]) => c.hitW !== cajaBat.hitW || c.hitH !== cajaBat.hitH).map(([k, c]) => `${k} ${c.hitW}×${c.hitH}`);
    check(!malas.length, `escenario "${sc}": sus enemigos usan la caja de impacto del murciélago del juego` + (malas.length ? ': ' + malas.join(', ') : ''));
    await capturar(page, 'lab-' + sc);
  }
  await page.click('button[data-s=murcielagos]');
  for (const t of [1, 2, 3]) {
    await page.click(`#bt button[data-t="${t}"]`);
    const r = await page.evaluate(() => { window.__lab.step(1500); return window.__lab.state(); });
    check(r.batType === t && r.scen === 'murcielagos', `murciélagos tipo ${t}: ${r.en} en pantalla, ${r.bombs} bombas y ${r.aimed} dirigidas tras 25 s`);
  }
  // Asteroides: reglas de notas/tasks/enemigo-asteroides.md
  await page.click('button[data-s=asteroides]');
  const ast = await page.evaluate(() => {
    const L = window.__lab, A = L.asteroides, G = L.world(), F = L.fichas.F(), cfg = () => L.state().cfg, r = {}, W = 480, H = 640;
    // (la barra de ficha llega a 0,5: para probar con 1, la prueba sube su máximo solo aquí)
    const barra = (id, v) => { const i = document.getElementById(id); if (v > +i.max) i.max = v; i.value = v; i.dispatchEvent(new Event('input')); };
    const m = cfg().aang * Math.PI / 180, baja = a => a.vy > 0 && Math.atan2(a.vy, Math.abs(a.vx)) >= m - 1e-9, vivas = () => G.ast.filter(a => !a.dead);
    barra('arate', 0);   // que no aparezcan rocas solas durante la prueba
    // aparecer: por la mitad superior (arriba o laterales), siempre bajando y, desde un lateral, hacia dentro
    G.ast = []; for (let i = 0; i < 600; i++) A.aparecer();
    r.entranArribaOLados = G.ast.every(a => a.y < 0 || ((a.x < 0 || a.x > W) && a.y <= H / 2));
    r.porLosLados = G.ast.some(a => a.x < 0) && G.ast.some(a => a.x > W) && G.ast.some(a => a.y < 0);
    r.bajan = G.ast.every(baja);
    r.haciaDentro = G.ast.every(a => (a.x >= 0 || a.vx > 0) && (a.x <= W || a.vx < 0));
    r.tresTamanos = [0, 1, 2].every(t => G.ast.some(a => a.t === t));
    // partirse: grande → 2 medianos → 2 pequeños → nada; los trozos también bajan (con el empujón máximo)
    barra('aficha', 0); F.drops = [];
    G.ast = []; for (let i = 0; i < 100; i++) A.aparecer(0);
    for (const a of vivas()) A.romper(a); const med = vivas();
    r.grandeEn2Medianos = med.length === 200 && med.every(a => a.t === 1);
    for (const a of med) A.romper(a); const peq = vivas();
    r.medianoEn2Pequenos = peq.length === 400 && peq.every(a => a.t === 2);
    r.trozosBajan = [...med, ...peq].every(baja);
    // los trozos no heredan la velocidad: la suya está entre la mínima y la máxima, y no siempre se apartan
    const vel = a => Math.hypot(a.vx, a.vy), c0 = cfg();
    r.trozosSinAcelerar = [...med, ...peq].every(a => vel(a) >= c0.avmin - 1e-9 && vel(a) <= c0.avmax + 1e-9);
    r.trozosACualquierLado = med.filter((a, i) => i % 2 === 0).some(a => a.vx > 0) && med.filter((a, i) => i % 2 === 1).some(a => a.vx < 0)
      && med.filter((a, i) => i % 2 === 0).some(a => a.vx < 0);   // el trozo izquierdo también puede ir a la derecha y al revés
    for (const a of peq) A.romper(a); r.pequenoDesaparece = vivas().length === 0;
    r.prob0SinFichas = F.drops.length === 0;
    // fichas: con probabilidad 1, una en cada rotura (y pueden caer varias a la vez)
    barra('aficha', 1); G.ast = [];
    const g = A.aparecer(0); g.x = 240; g.y = 100; A.romper(g); r.fichaAlPartir = F.drops.length === 1;
    for (const a of vivas()) A.romper(a); r.variasALaVez = F.drops.length === 3;
    L.step(1); r.siguenCayendo = F.drops.length === 3;
    // al salir de la pantalla se borra sin soltar ficha, aunque la probabilidad sea 1
    F.drops = []; G.ast = []; const s = A.aparecer(2); Object.assign(s, { x: 240, y: H + 15, vx: 0, vy: 1 }); L.step(2);
    r.saleSinFicha = G.ast.length === 0 && F.drops.length === 0;
    barra('aficha', L.defaults.aficha);
    // una bala del jugador rompe la roca y se gasta; una bala enemiga la atraviesa
    G.ast = []; G.eb = []; const b = A.aparecer(1); Object.assign(b, { x: 240, y: 200, vx: 0, vy: .01 });
    G.eb = [{ x: 240, y: 200, vx: 0, vy: .5, a: 1 }]; L.step(1); r.balaEnemigaAtraviesa = G.eb.length === 1 && !b.dead;
    G.eb = []; G.pb = [{ x: 240, y: 200, vx: 0, vy: 0, slow: false }]; L.step(1);
    r.balaRompe = b.dead && G.pb.length === 0 && vivas().length === 2 && vivas().every(a => a.t === 2);
    // giro: todas las posiciones de un tamaño miden lo mismo, y el dibujo cambia al girar
    r.giroMismoTamano = A.dibujos.every(fs => fs.every(ps => ps.every(c => c.width === fs[0][0].width && c.height === fs[0][0].height)));
    G.ast = []; const gi = A.aparecer(0); Object.assign(gi, { x: 240, y: 100, vx: 0, vy: .01, vgiro: 1 / 60 }); const d0 = gi.spr; L.step(8);
    r.gira = gi.spr !== d0;
    // tocar la nave cuenta como golpe
    G.ast = []; G.P.inv = 0; const h0 = L.state().hits; const c = A.aparecer(1); Object.assign(c, { x: G.P.x, y: 598, vx: 0, vy: .01 }); L.step(1);
    r.mataALaNave = L.state().hits === h0 + 1;
    G.ast = []; F.drops = []; barra('arate', L.defaults.arate);
    return r;
  });
  const astMal = Object.entries(ast).filter(([, v]) => !v).map(([k]) => k);
  check(!astMal.length, 'asteroides: entran por la mitad superior y siempre bajan, se parten (grande → 2 medianos → 2 pequeños → nada) con trozos de dirección y velocidad nuevas, sueltan fichas (varias a la vez), al salir se borran sin ficha, las balas enemigas los atraviesan, giran sin cambiar de tamaño y matan' + (astMal.length ? ': fallan ' + astMal.join(', ') : ''));
  await page.evaluate(() => { const A = window.__lab.asteroides, G = window.__lab.world(); for (const [t, x] of [[0, 120], [1, 250], [2, 360]]) Object.assign(A.aparecer(t), { x, y: 200, vx: 0, vy: .2 }); window.__lab.step(30); });
  await capturar(page, 'lab-asteroides');

  // Campo de asteroides: reglas de notas/tasks/enemigo-campo-asteroides.md
  await page.click('button[data-s=campo]');
  const campo = await page.evaluate(() => {
    const L = window.__lab, C = L.campo, A = L.asteroides, G = L.world(), F = () => L.fichas.F(), r = {}, W = 480, c = L.state().cfg;
    const barra = (id, v) => { const i = document.getElementById(id); if (v > +i.max) i.max = v; if (v < +i.min) i.min = v; i.value = v; i.dispatchEvent(new Event('input')); };
    const ang = a => Math.atan2(a.vy, Math.abs(a.vx)) * 180 / Math.PI;
    // en cada campo predomina su tamaño; entran desde arriba (como mucho clat + margen por los laterales) con al menos cang
    const tamanos = {};
    for (const v of [1, 2, 3]) {
      G.ast = []; for (let i = 0; i < 1000; i++) C.aparecer(v);
      const n = [0, 1, 2].map(t => G.ast.filter(a => a.t === t).length); tamanos[v] = n.join('/');
      r['predomina' + v] = n.indexOf(Math.max(...n)) === 3 - v;   // Grava → pequeñas (2), Pedregal → medianas (1), Gigantes → grandes (0)
      const lat = G.ast.filter(a => a.x < 0 || a.x > W).length / G.ast.length;
      r['lateralesPocas' + v] = lat > 0 && lat <= c.clat + .05;
      r['entranConSuAngulo' + v] = G.ast.every(a => a.vy > 0 && ang(a) >= c.cang - 1e-6);
      r['entranDespacio' + v] = G.ast.every(a => Math.hypot(a.vx, a.vy) >= c.cvmin - 1e-9 && Math.hypot(a.vx, a.vy) <= c.cvmax + 1e-9);
    }
    // trozos: con las reglas de las rocas sueltas (alguno más inclinado que la entrada del campo)
    barra('aficha', 0); barra('cficha', 0);
    G.ast = []; for (let i = 0; i < 200; i++) C.aparecer(3);
    for (const a of [...G.ast]) A.romper(a); const tro = G.ast.filter(a => !a.dead);
    r.trozosReglasSueltas = tro.length > 0 && tro.every(a => a.vy > 0 && ang(a) >= c.aang - 1e-6) && tro.some(a => ang(a) < c.cang - 1);
    r.trozosSonDelCampo = tro.every(a => a.origen === 'campo');
    r.trozosVelocidadSueltas = tro.every(a => Math.hypot(a.vx, a.vy) >= c.avmin - 1e-9 && Math.hypot(a.vx, a.vy) <= c.avmax + 1e-9);
    // ficha: el campo usa la suya (cficha), no la de las rocas sueltas
    barra('aficha', .5); F().drops = []; G.ast = [];
    for (let i = 0; i < 60; i++) A.romper(C.aparecer(1)); r.fichaPropiaCon0 = F().drops.length === 0;
    barra('cficha', 1); for (let i = 0; i < 5; i++) A.romper(C.aparecer(1)); r.fichaPropiaCon1 = F().drops.length === 5;
    barra('cficha', L.defaults.cficha); barra('aficha', L.defaults.aficha); F().drops = []; G.ast = [];
    // duración: no acaba antes; luego no entran más; con rocas en pantalla no acaba; acaba en cuanto se vacía
    barra('cdur', 20); C.empezar(1);
    let antes = false, murcielagos = false, sueltas = false;
    const vigila = () => { G.P.inv = 9999; L.step(1); if (G.en.length) murcielagos = true; if (G.ast.some(a => a.origen !== 'campo')) sueltas = true; };
    for (let i = 0; i < 20 * 60; i++) { vigila(); if (C.estado().fin !== null) antes = true; }
    r.noAcabaAntesDeTiempo = !antes; r.habiaRocasAlAcabarElTiempo = G.ast.length > 0;
    const vistas = new Set(G.ast); let nuevas = 0, k = 0, finConRocas = false;
    while (C.estado().fin === null && k++ < 3000) { vigila(); for (const a of G.ast) if (!vistas.has(a)) { vistas.add(a); nuevas++; } }
    r.yaNoEntran = nuevas === 0; r.acabaAlVaciarse = C.estado().fin !== null && G.ast.length === 0;
    r.sinMurcielagos = !murcielagos; r.sinRocasSueltas = !sueltas;
    const tFin = C.estado().fin;
    // empezar de cero: al elegir un campo y al morir
    barra('cdur', L.defaults.cdur);
    C.empezar(2); for (let i = 0; i < 300; i++) vigila();
    document.querySelector('#cv button[data-v="3"]').click();
    r.botonEmpiezaDeCero = C.estado().t === 0 && C.estado().v === 3 && G.ast.length === 0;
    for (let i = 0; i < 300; i++) vigila(); L.fichas.morir();
    r.morirEmpiezaDeCero = C.estado().t === 0 && C.estado().v === 3 && G.ast.length === 0;
    return { r, tamanos, tFin };
  });
  const caMal2 = Object.entries(campo.r).filter(([, v]) => !v).map(([k]) => k);
  check(!caMal2.length, `campo de asteroides: predomina el tamaño de cada campo (grandes/medianas/pequeñas: Grava ${campo.tamanos[1]}, Pedregal ${campo.tamanos[2]}, Gigantes ${campo.tamanos[3]}), entran despacio desde arriba con su ángulo y pocas por los lados, los trozos siguen las reglas (ángulo y velocidad) de las rocas sueltas, ficha propia, no acaba antes de tiempo ni con rocas (campo de 20 s: acabó a los ${(campo.tFin / 60).toFixed(1)} s), sin murciélagos ni rocas sueltas, y elegir o morir lo empieza de cero` + (caMal2.length ? ': fallan ' + caMal2.join(', ') : ''));
  // (step(n) solo dibuja al final: unos pasos sueltos dejan que se apague el destello rojo de la prueba de morir)
  await page.evaluate(() => { window.__lab.campo.empezar(3); window.__lab.step(850); for (let i = 0; i < 50; i++) window.__lab.step(1); });
  await capturar(page, 'lab-campo-gigantes');
  await page.evaluate(() => { window.__lab.campo.empezar(1); window.__lab.step(850); for (let i = 0; i < 50; i++) window.__lab.step(1); });
  await capturar(page, 'lab-campo-grava');

  // Jefe final: reglas de notas/tasks/enemigo-jefe.md
  await page.click('button[data-s=jefe]');
  const jefe = await page.evaluate(() => {
    const L = window.__lab, Jx = L.jefe, G = L.world(), c = L.state().cfg, r = {}, W = 480, H = 640, PY = 596, rayo = Math.round(c.jrayo * 60) + 1;
    const bala = (x, y) => { G.pb = [{ x, y, vx: 0, vy: 0, slow: false }]; L.step(1); };
    const barra = (id, v) => { const i = document.getElementById(id); i.value = v; i.dispatchEvent(new Event('input')); };
    const escudo = 2 * c.jcapa, romperEscudo = () => { for (let i = 0; i < escudo; i++) Jx.darle(); };
    Jx.empezar('contrarios'); let J = Jx.J(); L.step(1);
    r.empiezaConTodos = J.orbes.length === c.jn && !J.cazadores.length && J.vivo && J.capas === 2;
    // una bala en un orbe que gira se para y el orbe sigue
    const o = J.orbes[0]; bala(o.x, o.y);
    r.orbeParaLaBala = G.pb.length === 0 && J.orbes.length === c.jn && J.golpes === 0;
    // escudo: dos capas de jcapa aciertos; mientras, no suelta orbes; al romperse cada capa el núcleo encoge
    const cajas = [Jx.caja().hitW]; let sueltaConEscudo = false, capas = [];
    for (let i = 0; i < escudo; i++) { bala(J.x, J.y); if (J.rayo || J.orbes.length !== c.jn || J.cazadores.length) sueltaConEscudo = true; capas.push(J.capas); if (capas.length % c.jcapa === 0) cajas.push(Jx.caja().hitW); }
    r.escudoNoSuelta = !sueltaConEscudo && J.golpes === escudo;
    r.capasSeRompen = capas.slice(0, c.jcapa - 1).every(v => v === 2) && capas[c.jcapa - 1] === 1 && capas[escudo - 1] === 0;
    r.nucleoEncoge = cajas.length === 3 && cajas[0] > cajas[1] && cajas[1] > cajas[2];
    // acierto en el núcleo: rayo a jsuelta orbes; durante el rayo no cuenta otro; al acabar se sueltan
    bala(J.x, J.y); r.aciertoLanzaRayo = J.golpes === escudo + 1 && !!J.rayo && J.rayo.orbes.length === c.jsuelta;
    bala(J.x, J.y); r.duranteElRayoNoCuenta = J.golpes === escudo + 1;
    L.step(rayo); r.alAcabarSeSueltan = !J.rayo && J.orbes.length === c.jn - c.jsuelta && J.cazadores.length === c.jsuelta;
    // muere al acierto siguiente a soltar el último orbe; sin victoria mientras queden cazadores
    let k = 0; while (J.orbes.length && k++ < 50) { Jx.darle(); L.step(rayo); }
    r.golpesHastaSinOrbes = J.golpes === escudo + Math.ceil(c.jn / c.jsuelta);
    Jx.darle(); L.step(1); r.muereAlSiguiente = !J.vivo;
    r.noGanaConCazadores = Jx.fin() === null && J.cazadores.length === c.jn;
    // cada cazador muere de una bala; al quitar el último, victoria
    for (let i = 0; i < 80 && J.cazadores.length; i++) { const h = J.cazadores[0]; bala(h.x, h.y); }
    r.cazadorMuereDeUnaBala = J.cazadores.length === 0; r.victoria = Jx.fin() !== null;
    // zona del núcleo; abajo del todo, el anillo de fuera llega al borde de la pantalla; no sale por los lados
    Jx.empezar('contrarios'); J = Jx.J(); let fuera = false, maxY = 0, lados = false;
    for (let i = 0; i < 4000; i++) { L.step(1); if (J.y < c.jymin - 1e-6 || J.y > c.jymax + 1e-6) fuera = true; for (const q of J.orbes) { maxY = Math.max(maxY, q.y); if (q.x < 0 || q.x > W) lados = true; } }
    r.nucleoEnSuZona = !fuera; r.anilloLlegaAbajo = c.jymax + c.jr2 >= H && maxY >= PY; r.orbesNoSalenPorLosLados = !lados;
    // respiración: el anillo de fuera se cierra hasta el de dentro y se abre hasta el de fuera
    Jx.empezar('trenzados'); J = Jx.J(); let abierto = 0, cerrado = 1e9;
    for (let i = 0; i < Math.round(c.jresp * 60) + 5; i++) { L.step(1); const ds = J.orbes.map(q => Math.hypot(q.x - J.x, q.y - J.y)); abierto = Math.max(abierto, ...ds); cerrado = Math.min(cerrado, Math.max(...ds)); }
    r.respira = abierto > c.jr2 - 2 && cerrado < c.jr1 + 2;
    // al soltar orbes, los que quedan se deslizan sin saltos (con jtrans = 0 saltarían)
    const maxPaso = () => {
      Jx.empezar('trenzados'); J = Jx.J(); romperEscudo(); L.step(30);
      let prev = new Map(J.orbes.map(q => [q, [q.x, q.y]])), m = 0; Jx.darle();
      for (let i = 0; i < rayo + 60; i++) { L.step(1); for (const q of J.orbes) { const p = prev.get(q); if (p) m = Math.max(m, Math.hypot(q.x - p[0], q.y - p[1])); } prev = new Map(J.orbes.map(q => [q, [q.x, q.y]])); }
      return Math.round(m * 10) / 10;
    };
    const suave = maxPaso(); barra('jtrans', 0); const deGolpe = maxPaso(); barra('jtrans', c.jtrans);
    r.recolocanSinSaltos = suave < 12 && deGolpe > suave + 5;
    // los cazadores orbitan la nave, no se escapan y siempre suben y bajan (con la nave moviéndose)
    Jx.empezar('contrarios'); J = Jx.J(); romperEscudo(); for (let i = 0; i < 3; i++) { Jx.darle(); L.step(rayo); }
    let maxD = 0, raro = false; const cy = Jx.centroCaza(), viaje = new Map();
    for (let i = 0; i < 3000; i++) {
      G.P.x = 240 + 150 * Math.sin(i / 200); L.step(1);
      for (const h of J.cazadores) {
        if (!Number.isFinite(h.x + h.y)) raro = true; if (i > 300) maxD = Math.max(maxD, Math.hypot(h.x - G.P.x, h.y - cy));   // pasado el lanzamiento
        if (i > 1500) { const v = viaje.get(h) || [1e9, -1e9]; viaje.set(h, [Math.min(v[0], h.y), Math.max(v[1], h.y)]); }
      }
    }
    r.cazadoresNoSeEscapan = J.cazadores.length === 3 * c.jsuelta && maxD < 450 && !raro;
    const viajes = [...viaje.values()];
    r.cazadoresSubenYBajan = viajes.length === 3 * c.jsuelta && viajes.every(([a, b]) => a < PY - c.jsube * .6 && b > PY + c.jbaja * .6);
    // un cazador que se queda plano a la altura de la nave (sin viaje de arriba abajo) vuelve a subir y bajar
    J.cazadores = [{ x: 240, y: cy + .05, vx: .9, vy: .05 }]; const plano = J.cazadores[0]; let pa = 1e9, pb = -1e9;
    for (let i = 0; i < 1500; i++) { L.step(1); if (i > 700) { pa = Math.min(pa, plano.y); pb = Math.max(pb, plano.y); } }
    r.planoVuelveASubirYBajar = pa < PY - c.jsube * .6 && pb > PY + c.jbaja * .6;
    // formaciones (sin respirar: cerrados, los dos anillos se juntan): siguen todos los orbes y nunca se montan dos
    const separacion = {}; barra('jresp', 0);
    for (const f of Jx.formas) {
      Jx.empezar(f); J = Jx.J(); let minD = 1e9;
      for (let i = 0; i < 600; i++) { L.step(1); if (i % 10) continue; const os = J.orbes; for (let a = 0; a < os.length; a++) for (let b = a + 1; b < os.length; b++) minD = Math.min(minD, Math.hypot(os[a].x - os[b].x, os[a].y - os[b].y)); }
      separacion[f] = Math.round(minD); r['formacion_' + f] = J.orbes.length === c.jn && minD > 3;
    }
    barra('jresp', c.jresp);
    // tocar un cazador cuenta como golpe; morir empieza de cero (con el escudo entero)
    Jx.empezar('contrarios'); J = Jx.J(); G.P.inv = 0; const h0 = L.state().hits;
    J.cazadores.push({ x: G.P.x, y: PY, vx: 0, vy: 0 }); L.step(1); r.tocarMata = L.state().hits === h0 + 1;
    romperEscudo(); Jx.darle(); L.step(rayo); L.fichas.morir(); J = Jx.J();
    r.morirEmpiezaDeCero = J.orbes.length === c.jn && !J.cazadores.length && J.golpes === 0 && J.capas === 2;
    return { r, separacion, maxD: Math.round(maxD), suave, deGolpe };
  });
  const jeMal = Object.entries(jefe.r).filter(([, v]) => !v).map(([k]) => k);
  check(!jeMal.length, `jefe final: los orbes paran balas, el escudo de 2 capas no suelta orbes y al romperse el núcleo encoge, luego cada acierto lanza el rayo y suelta los orbes marcados, muere al acierto siguiente al último orbe, sin victoria mientras queden cazadores (uno por bala), el núcleo no sale de su zona y su anillo llega al borde de abajo, el anillo respira, los orbes se recolocan sin saltos (máx ${jefe.suave} px por paso; sin transición ${jefe.deGolpe}), los cazadores no se escapan (pasado el lanzamiento, máx ${jefe.maxD} px) y siempre suben y bajan por la nave, formaciones repartidas (separación mínima: ${Object.entries(jefe.separacion).map(([f, d]) => f + ' ' + d).join(', ')}), tocar mata y morir empieza de cero` + (jeMal.length ? ': fallan ' + jeMal.join(', ') : ''));
  await page.evaluate(() => { const L = window.__lab; L.jefe.empezar('trenzados'); for (let i = 0; i < 6; i++) L.jefe.darle(); L.step(260); L.jefe.darle(); for (let i = 0; i < 9; i++) L.step(1); });
  await capturar(page, 'lab-jefe-rayo');
  await page.evaluate(() => { const L = window.__lab; L.jefe.empezar('trenzados'); for (let i = 0; i < 6; i++) L.jefe.darle(); L.step(600); for (let i = 0; i < 6; i++) { L.jefe.darle(); L.step(40); } for (let i = 0; i < 60; i++) L.step(1); });
  await capturar(page, 'lab-jefe-cazadores');

  // Fases: solo se ven sus tarjetas (la tabla de notas/tasks/laboratorio-fases.md) y se copian solo sus valores
  const TARJETAS_FASE = { murcielagos: ['cBat', 'cEnem'], fichas: ['cBat', 'cFichas', 'cEnem'], asteroides: ['cAst'], campo: ['cCampo'], jefe: ['cJefe'], dianas: ['distBox'], embestida: [], rodeo: [], tiradores: ['cEnem'] };
  for (const [fase, esperadas] of Object.entries(TARJETAS_FASE)) {
    await page.click(`button[data-s=${fase}]`);
    const r = await page.evaluate(() => ({ vis: window.__lab.tarjetas(), aj: window.__lab.ajustes(), abiertos: window.__lab.comunesAbiertos() }));
    const vis = [...r.vis].sort().join(','), esp = [...esperadas].sort().join(',');
    check(vis === esp && !r.abiertos, `fase "${fase}": solo se ven sus tarjetas (${esp || 'ninguna'}) y los comunes plegados` + (vis === esp ? '' : `: se ven ${vis || 'ninguna'}`));
    const debe = { murcielagos: ['bn', 'tfm', 'eh', 'tipo'], fichas: ['fprob', 'bn', 'eh', 'tipo'], asteroides: ['arate', 'aficha', 'acon'], campo: ['cdur', 'crate1', 'cg1', 'cficha'], jefe: ['jn', 'jgiro', 'jgrav', 'forma'], dianas: ['dist'], embestida: [], rodeo: [], tiradores: ['eh'] }[fase];
    const noDebe = ['fprob', 'bn', 'dist', 'eh', 'tipo', 'cap', 'arate'].filter(k => !debe.includes(k));
    const faltan = debe.filter(k => !(k in r.aj)), sobran = noDebe.filter(k => k in r.aj);
    check(r.aj.fase === fase && !faltan.length && !sobran.length && !r.aj.comunesCambiados, `fase "${fase}": copiar lleva sus valores y no los de otras fases` + (faltan.length || sobran.length ? `: faltan ${faltan} · sobran ${sobran}` : ''));
  }
  const cambiado = await page.evaluate(() => {
    const barra = (id, v) => { const i = document.getElementById(id); i.value = v; i.dispatchEvent(new Event('input')); };
    barra('cap', 3); barra('gs', .5); const c = window.__lab.ajustes().comunesCambiados;
    barra('cap', window.__lab.defaults.cap); barra('gs', 1); return c;
  });
  check(cambiado && cambiado.cap === 3 && !('gs' in cambiado) && Object.keys(cambiado).length === 1, 'copiar lleva los ajustes comunes cambiados (y no la velocidad del laboratorio): ' + JSON.stringify(cambiado));
  await page.click('button[data-s=tiradores]');
  await page.reload(); await page.waitForTimeout(300);
  const tras = await page.evaluate(() => ({ scen: window.__lab.state().scen, vis: window.__lab.tarjetas() }));
  check(tras.scen === 'tiradores' && tras.vis.join() === 'cEnem', `al volver a abrir el laboratorio sale la última fase elegida (${tras.scen})`);
  if (CAPTURAS) await page.screenshot({ path: resolve(ROOT, '.capturas', 'lab-panel.png'), fullPage: true });

  check(!errores.length, 'sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

// 4. Laboratorio de ideas (notas/tasks/laboratorio-ideas.md)
console.log('\nLaboratorio de ideas (docs/lab/ideas.html)');
{
  const { page, errores } = await abrir('docs/lab/ideas.html');
  const info0 = await page.evaluate(() => {
    const I = window.__ideas, cfg = I.cfg(), lista = I.lista;
    const claves = lista.flatMap(e => e.claves), repetidas = claves.filter((k, i) => claves.indexOf(k) !== i);
    const sinBarra = lista.flatMap(e => e.claves.filter(k => !e.barras.includes(k)).map(k => e.id + '.' + k));
    const distintos = Object.keys(I.defaults).filter(k => cfg[k] !== I.defaults[k]).map(k => `${k}: barra ${cfg[k]} ≠ módulo ${I.defaults[k]}`);
    // dibujos: ninguno se repite entre enemigos
    const dib = I.dibujos(), dueño = {}, compartidos = [];
    for (const [id, fs] of Object.entries(dib)) for (const f of new Set(fs)) { if (dueño[f] && dueño[f] !== id) compartidos.push(`${dueño[f]} y ${id}`); dueño[f] = id; }
    const sinDibujo = Object.entries(dib).filter(([, fs]) => !fs.length).map(([id]) => id);
    return { n: lista.length, ids: lista.map(e => e.id), olas: lista.reduce((a, e) => a + e.oleadas, 0), repetidas, sinBarra, distintos, compartidos, sinDibujo };
  });
  check(info0.n >= 20 && new Set(info0.ids).size === info0.n, `hay ${info0.n} enemigos de ideas (${info0.olas} oleadas en total)`);
  check(!info0.repetidas.length && !info0.sinBarra.length && !info0.distintos.length, 'cada enemigo tiene sus barras (sin claves repetidas) y arrancan con sus *_DEFAULTS' + (info0.repetidas.length || info0.sinBarra.length || info0.distintos.length ? ': ' + [...info0.repetidas, ...info0.sinBarra, ...info0.distintos].join(', ') : ''));
  check(!info0.compartidos.length && !info0.sinDibujo.length, 'ningún enemigo comparte dibujo con otro' + (info0.compartidos.length || info0.sinDibujo.length ? ': ' + [...info0.compartidos, ...info0.sinDibujo.map(i => i + ' sin dibujo')].join(', ') : ''));

  // Reglas medibles de los ejemplos de Berto
  const ej = await page.evaluate(() => {
    const I = window.__ideas, r = {}; I.manual(true);
    const G = () => I.world(), c = I.cfg(), inv = () => { G().P.inv = 9999; };
    // zigzagueantes: ronda de eliminación, sin disparar no se va ninguno
    I.elegir('zigzag'); for (let k = 0; k < 3600; k++) { inv(); I.step(1); }
    r.zigzagNoSeVan = I.state().escapan === 0 && I.state().en === c.zz1_n && I.state().w === 1;
    // cristal: una bala le quita un golpe y vuelve hacia abajo
    I.elegir('cristal'); I.step(200); const cr = G().en[0], hp0 = cr.hp, ib0 = G().ib.length;
    G().pb = [{ x: cr.x, y: cr.y + 5, vx: 0, vy: -11, slow: false }]; I.step(1);
    const reb = G().ib.find(b => b.rebote);
    r.cristalRebotaYPierdeVida = cr.hp === hp0 - 1 && G().ib.length === ib0 + 1 && !!reb && reb.vy > 0;
    // estorninos: el frente nunca pasa del rincón (dejan libre el hueco junto al borde)
    I.elegir('estornino'); let maxX = 0, k2 = 0;
    while (!I.state().pausa && k2++ < 6000) { inv(); I.step(1); const B = G().ola.bandadas[0]; if (B.fase !== 'sube') maxX = Math.max(maxX, B.f, ...G().en.filter(e => e.B === B).map(e => e.x - 4)); }
    r.estorninosDejanElRincon = maxX <= 480 - c.es_rincon + 1e-6;
    // halcones: al lanzarse aceleran hasta su velocidad máxima
    I.elegir('halcon'); let acelera = true, maxV = 0, lanzados = 0; const vy0 = new Map();
    for (let i = 0; i < 900; i++) { inv(); I.step(1); for (const e of G().en) if (e.lanzado) { if (vy0.has(e) && e.vy < vy0.get(e) - 1e-9) acelera = false; vy0.set(e, e.vy); maxV = Math.max(maxV, e.vy); } lanzados = Math.max(lanzados, vy0.size); }
    r.halconesAceleran = acelera && lanzados >= 3 && Math.abs(maxV - c.ha_vmax) < 1e-6;
    return { r, maxX: Math.round(maxX) };
  });
  const ejMal = Object.entries(ej.r).filter(([, v]) => !v).map(([k]) => k);
  check(!ejMal.length, `ejemplos de Berto: los zigzagueantes no se van en 1 minuto sin disparar, tu bala rebota en el cristal y le baja el contador, los estorninos dejan libre el rincón (frente máx ${ej.maxX} px), los halcones aceleran al lanzarse` + (ejMal.length ? ': fallan ' + ejMal.join(', ') : ''));

  // Bot invencible que juega todas las oleadas de todos los enemigos
  for (const id of info0.ids) {
    const r = await jugarIdea(page, id);
    const nombre = info0.ids.indexOf(id) + 1 + '. ' + id;
    const mal_ = r.filter(o => !o.acaba || o.raro || !o.maxEn);
    check(!mal_.length, `${nombre}: ` + r.map(o => `${o.r} ${(o.f / 60).toFixed(0)} s, ${o.bajas} bajas, ${o.escapan} se van, máx ${o.maxEn} enemigos y ${o.maxIb} balas`).join(' · ') +
      (mal_.length ? ' — falla: ' + mal_.map(o => `${o.r}${!o.acaba ? ' no acaba' : ''}${o.raro ? ' números no válidos' : ''}${!o.maxEn ? ' sin enemigos' : ''}`).join(', ') : ''));
  }
  if (CAPTURAS) {
    const png = await page.evaluate(() => window.__ideas.mosaico.png());
    writeFileSync(resolve(ROOT, '.capturas', 'ideas-mosaico.png'), Buffer.from(png.split(',')[1], 'base64'));
  }

  // Solo se ve la tarjeta del elegido; copiar lleva solo sus valores; sin Invencible, un golpe repite la oleada
  const panel = await page.evaluate(() => {
    const I = window.__ideas, r = {};
    I.elegir('medusa'); const vis = I.tarjetas(), aj = I.ajustes(), propias = I.lista.find(e => e.id === 'medusa').barras;
    r.soloSuTarjeta = vis.length === 1 && vis[0] === 'c_medusa';
    r.copiaSoloLoSuyo = aj.enemigo === 'medusa' && aj.oleada === 1 && Object.keys(aj).filter(k => !['enemigo', 'oleada'].includes(k)).every(k => propias.includes(k)) && propias.every(k => k in aj) && !aj.disparo;
    document.querySelector('#lv button[data-l="3"]').click(); r.copiaElDisparoCambiado = !!I.ajustes().disparo; document.querySelector('#lv button[data-l="0"]').click();
    document.getElementById('god').checked = false;
    I.empezar(2); I.step(400); const t0 = I.state().olaT, h0 = I.state().hits, G = I.world();
    G.P.inv = 0; G.ib.push({ x: G.P.x, y: 597, vx: 0, vy: 0, ax: 0, ay: 0, r: 3, c: '#f00', vida: 99 }); I.step(1);
    const s = I.state(); r.golpeRepiteLaOleada = s.hits === h0 + 1 && s.w === 2 && s.olaT < t0 && t0 > 300;
    document.getElementById('god').checked = true;
    I.elegir('lanza');
    return r;
  });
  const paMal = Object.entries(panel).filter(([, v]) => !v).map(([k]) => k);
  check(!paMal.length, 'solo se ve la tarjeta del enemigo elegido, copiar lleva solo sus valores (y el disparo si se cambia), y sin Invencible un golpe repite la oleada' + (paMal.length ? ': fallan ' + paMal.join(', ') : ''));
  await page.reload(); await page.waitForTimeout(300);
  const tras = await page.evaluate(() => window.__ideas.state().id);
  check(tras === 'lanza', `al volver a abrir el laboratorio de ideas sale el último enemigo elegido (${tras})`);
  if (CAPTURAS) await page.screenshot({ path: resolve(ROOT, '.capturas', 'ideas-panel.png'), fullPage: true });
  check(!errores.length, 'sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

// 5. Portada y laboratorios propios (src/labs.js, notas/tasks/laboratorio-portada.md)
console.log('\nPortada y laboratorios propios (docs/lab/)');
{
  const { page, errores } = await abrir('docs/lab/index.html');
  const c = await page.evaluate(() => [...document.querySelectorAll('#labs a')].map(a => ({
    slug: a.dataset.slug, href: a.href, n: a.querySelector('b').textContent, d: a.querySelector('.d').textContent, est: a.querySelector('.est').textContent,
    dibujo: (() => { const k = a.querySelector('canvas'); return !!k && k.getContext('2d').getImageData(0, 0, k.width, k.height).data.some(v => v); })() })));
  check(c.length === LABS.length && LABS.every(l => c.some(o => o.slug === l.slug)) && !(await page.locator('canvas#g').count()), `un cuadrado por laboratorio y sin pantalla de juego (${c.map(o => o.n).join(', ')})`);
  const cMal = c.filter(o => !o.n || !o.d || !o.dibujo || o.n === 'undefined' || !Object.values(LABS_ESTADOS).includes(o.est));
  check(!cMal.length, 'cada cuadrado tiene dibujo, nombre, frase y estado' + (cMal.length ? ': falla ' + cMal.map(o => o.slug).join(', ') : ''));
  const ests = c.map(o => o.est === LABS_ESTADOS.juego);
  check(ests.every((e, i) => !i || e >= ests[i - 1]), 'los que están por probar salen primero');
  const enlaces = await page.evaluate(() => [...document.querySelectorAll('a')].map(a => a.href));
  const rotos = enlaces.filter(h => !existsSync(fileURLToPath(h)));
  check(!rotos.length, `ningún enlace roto en la portada (${enlaces.length})` + (rotos.length ? ': ' + rotos.join(', ') : ''));
  if (CAPTURAS) {
    await page.screenshot({ path: resolve(ROOT, '.capturas', 'portada.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 800 }); await page.screenshot({ path: resolve(ROOT, '.capturas', 'portada-movil.png'), fullPage: true });
  }
  check(!errores.length, 'portada sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));

  const sinVuelta = [];
  for (const l of LABS) {
    await page.goto(pathToFileURL(resolve(ROOT, `docs/lab/${l.slug}.html`)).href);
    await page.locator('a', { hasText: 'Todos los laboratorios' }).click(); await page.waitForTimeout(100);
    if (!page.url().endsWith('/docs/lab/index.html')) sinVuelta.push(l.slug);
  }
  check(!sinVuelta.length, 'todos los laboratorios vuelven a la portada' + (sinVuelta.length ? ': fallan ' + sinVuelta.join(', ') : ''));
  for (const [de, a] of [['laboratorio', 'inicial'], ['ideas', 'ideas']]) {
    await page.goto(pathToFileURL(resolve(ROOT, `docs/${de}.html`)).href);
    await page.waitForURL(`**/docs/lab/${a}.html`, { timeout: 5000 }).catch(() => {});
    check(page.url().endsWith(`/docs/lab/${a}.html`), `la dirección antigua ${de}.html lleva a lab/${a}.html`);
  }
  await page.close();
}
for (const l of LABS.filter(l => l.modulo)) {
  const { page, errores } = await abrir(`docs/lab/${l.slug}.html`);
  const r = await page.evaluate(() => {
    const I = window.__ideas, e = I.lista[0], cfg = I.cfg(), barras = [...document.querySelectorAll('.rng input')].map(i => i.id);
    return { n: I.lista.length, id: e.id, nombre: e.n, titulo: document.getElementById('tit').textContent,
      selector: document.getElementById('en').offsetParent !== null, tarjetas: I.tarjetas().length,
      barras: barras.length === e.barras.length && barras.every(b => e.barras.includes(b)),
      valores: e.claves.every(k => cfg[k] === I.defaults[k]), copia: I.ajustes().enemigo === e.id };
  });
  check(r.n === 1 && !r.selector && r.tarjetas === 1 && r.barras && r.titulo === r.nombre, `${l.slug}: solo sale ${r.nombre}, con sus barras y sin selector`);
  check(r.valores && r.copia, `${l.slug}: las barras arrancan con sus *_DEFAULTS y copia sus ajustes`);
  if (CAPTURAS) await page.screenshot({ path: resolve(ROOT, '.capturas', l.slug + '.png'), fullPage: true });
  const o = await jugarIdea(page, r.id);
  check(o.length && o.every(w => w.acaba && !w.raro && w.maxEn), `${l.slug}: el bot acaba sus oleadas (${o.map(w => `${w.r} ${(w.f / 60).toFixed(0)} s`).join(', ')})`);
  // Regla de los huecos (notas/tasks/enemigo-zigzag.md): siempre se puede esquivar, salvo en la última oleada de la última variante
  if (await page.evaluate(() => window.__ideas.lista[0].huecos)) {
    const { variantes: nv, oleadas: no } = await page.evaluate(() => window.__ideas.lista[0]);
    for (let v = 1; v <= nv; v++) {
      const h = [];
      for (let w = 1; w <= no; w++) h.push({ w, ...await hayHueco(page, v, w, w === 3 ? [0, 150, 300, 450, 600, 750, 900] : [0]), zonas: await page.evaluate(([v, w]) => window.__ideas.huecos(v, w), [v, w]) });
      const txt = h.map(o => `O${o.w} ${o.falla ? `sin salida a los ${o.falla.s} s (desfase ${o.falla.des})` : `mín ${o.min} px`}, fijas ${o.zonas.map(z => z.join('–')).join(' y ') || 'ninguna'}`).join(' · ');
      check(h.every(o => !o.falla || (v === nv && o.w === no)), `${l.slug} variante ${v}: se puede esquivar sin eliminar a nadie (${txt})`);
      const justas = []; for (let w = 1; w <= no; w++) if ((await hayHueco(page, v, w, [0], false, 15)).falla) justas.push('O' + w);
      check(!justas.length, `${l.slug} variante ${v}: se puede esquivar con 15 px de sobra a cada lado de la nave` + (justas.length ? ': no en ' + justas.join(', ') : ''));
      const avisos = []; for (let w = 1; w <= no; w++) avisos.push(await avisoMinimo(page, v, w));
      check(avisos.every(a => a >= .7), `${l.slug} variante ${v}: a todos se les ve venir al menos 0,7 s antes de que puedan darte (${avisos.map((a, i) => `O${i + 1} ${a.toFixed(2)} s`).join(', ')})`);
      check(!h.some(o => o.w === no && o.zonas.some(([a, b]) => a === 18 || b === 462)), `${l.slug} variante ${v}: en la última oleada no vale pegarse a la pared`);
      if (v < nv) check(h.every(o => o.zonas.some(([a, b]) => b - a >= 20)), `${l.slug} variante ${v}: todas sus oleadas dejan una zona fija libre de 20 px o más`);
    }
    if (l.slug === 'enemigo-zigzag') { const a = await avisoMinimo(page, 3, 1, 1); check(a < .7, `${l.slug}: la prueba de verlos venir falla con el pico (${a.toFixed(2)} s)`); }
    check(!!(await hayHueco(page, 1, 1, [0], true)).falla, `${l.slug}: la prueba de los huecos falla si se tapa toda la pantalla`);
    if (CAPTURAS) for (let v = 1; v <= nv; v++) {
      await page.evaluate(v => { const I = window.__ideas; document.getElementById('hue').checked = true; I.variante(v); I.empezar(3); I.step(v === 1 ? 420 : 300); if (v === 3) for (let k = 0; k < 900 && !I.world().en.some(e => !e.oculto && Math.abs(e.x - 255) < 1 && e.y > 560); k++) { I.world().P.inv = 9999; I.step(1); } }, v);
      await capturar(page, `${l.slug}-v${v}`);
    }
  }
  check(!errores.length, `${l.slug}: sin errores en la consola` + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

await browser.close();
if (CAPTURAS) console.log('\nCapturas en .capturas/');
console.log(fallos ? `\n✘ ${fallos} comprobación(es) fallida(s)` : '\n✔ Todo correcto');
process.exit(fallos ? 1 : 0);
