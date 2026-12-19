// Pruebas automáticas: construye las páginas y las prueba en un Chromium sin ventana.
// Uso: node tools/probar.mjs [--capturas]
//
// Comprueba:
//  · que el build pasa (imports, nombres repetidos, sintaxis)
//  · que el juego y el laboratorio cargan sin errores en la consola
//  · las reglas de diseño (CLAUDE.md) mientras un bot invulnerable juega todas las oleadas
//  · que morir repite la oleada y devuelve los puntos que había al empezarla
//  · que el laboratorio arranca con los mismos valores que los *_DEFAULTS
//  · que cada escenario del laboratorio funciona
//
// Playwright no es una dependencia del juego: vive fuera del repo, en ~/.local/share/dg-pruebas
// (o en la carpeta que diga DG_PRUEBAS). Las librerías de sistema que le faltan a Chromium
// están en <esa carpeta>/libs/root (ver .claude/skills/verificar/SKILL.md).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOOLS = process.env.DG_PRUEBAS || resolve(homedir(), '.local/share/dg-pruebas');
const LIBS = resolve(TOOLS, 'libs/root/usr/lib/x86_64-linux-gnu');
const CAPTURAS = process.argv.includes('--capturas');
const MAX_FRAMES_OLEADA = 60 * 180;   // 3 minutos de juego para que el bot limpie una oleada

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
const capturar = async (page, nombre) => { if (CAPTURAS) await page.locator('canvas#g').screenshot({ path: resolve(ROOT, '.capturas', nombre + '.png') }); };

// 2. Juego
console.log('\nJuego (docs/index.html)');
{
  const { page, errores } = await abrir('docs/index.html');
  check(await page.evaluate(() => window.__dg?.state().st) === 'menu', 'arranca en el menú');
  await page.click('button[data-a=start]');
  check(await page.evaluate(() => window.__dg.state().st) === 'play', 'el botón Jugar empieza la partida');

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

  // Bot invulnerable que juega cada oleada de cada nivel y vigila las reglas de diseño
  const niveles = await page.evaluate(() => window.__dg.levels.map(l => ({ ...l, waves: window.__dg.enemies[l.enemy].waves })));
  for (let l = 0; l < niveles.length; l++) for (let w = 1; w <= niveles[l].waves; w++) {
    const r = await page.evaluate(([l, w, max]) => {
      const d = window.__dg, inp = d.input; d.manual(true); d.goto(l, w);
      const c = d.cfg(), vyPrev = new WeakMap(), problemas = new Set();
      let f = 0, maxEb = 0, maxPb = 0, bombas = 0, dirigidas = 0;
      const ini = d.state();
      while (f < max) {
        const G = d.world(), P = G.P; P.inv = Math.max(P.inv, 2);   // invulnerable
        // bot: dispara siempre y se coloca bajo el enemigo visible más bajo
        const vis = G.en.filter(e => e.y > 0 && e.y < 560 && e.x > 0 && e.x < 480).sort((a, b) => b.y - a.y)[0];
        inp.keys[' '] = true; inp.keys.arrowleft = vis && vis.x < P.x - 6; inp.keys.arrowright = vis && vis.x > P.x + 6;
        d.step(1); f++;
        const s = d.state(); if (s.st !== 'play' || s.wave !== ini.wave || s.lvl !== ini.lvl) break;
        const H = d.world();
        maxEb = Math.max(maxEb, H.eb.length); maxPb = Math.max(maxPb, H.pb.length);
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
      return { f, limpia: f < max, fin, maxEb, maxPb, bombas, dirigidas, problemas: [...problemas] };
    }, [l, w, MAX_FRAMES_OLEADA]);
    const nombre = `nivel ${l + 1} (${niveles[l].enemy} v${niveles[l].variant}), oleada ${w}`;
    if (r.problemas.length) mal(`${nombre}: ${r.problemas.join('; ')}`);
    else check(r.limpia, `${nombre}: el bot la limpia en ${(r.f / 60).toFixed(1)} s · máx ${r.maxEb} balas enemigas · ${r.bombas} bombas, ${r.dirigidas} dirigidas`);
    if (l === niveles.length - 1 && w === niveles[l].waves && r.limpia) check(r.fin.st === 'over', 'al acabar la última oleada sale la pantalla de victoria');
  }
  await page.evaluate(() => { window.__dg.goto(0, 1); window.__dg.step(400); });
  await capturar(page, 'juego');
  check(!errores.length, 'sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

// 3. Laboratorio
console.log('\nLaboratorio (docs/laboratorio.html)');
{
  const { page, errores } = await abrir('docs/laboratorio.html');
  // los valores iniciales de las barras deben ser los *_DEFAULTS (única fuente de verdad)
  const distintos = await page.evaluate(() => {
    const { defaults, state } = window.__lab, cfg = state().cfg;
    return Object.keys(defaults).filter(k => k in cfg && cfg[k] !== defaults[k]).map(k => `${k}: barra ${cfg[k]} ≠ módulo ${defaults[k]}`);
  });
  check(!distintos.length, 'las barras arrancan con los valores de los *_DEFAULTS' + (distintos.length ? ': ' + distintos.join(', ') : ''));
  const sinBarra = await page.evaluate(() => { const { defaults, state } = window.__lab, cfg = state().cfg; return Object.keys(defaults).filter(k => !(k in cfg)); });
  if (sinBarra.length) info('valores de los módulos sin barra en el laboratorio: ' + sinBarra.join(', '));

  await page.evaluate(() => window.__lab.manual(true));
  for (const sc of await page.evaluate(() => window.__lab.scenarios)) {
    await page.click(`#sc button[data-s=${sc}]`);
    const r = await page.evaluate(() => {
      let maxEn = 0, raro = false;
      for (let i = 0; i < 900; i++) { window.__lab.step(1); const G = window.__lab.world(); maxEn = Math.max(maxEn, G.en.length); if (G.en.some(e => !Number.isFinite(e.x + e.y)) || G.eb.some(b => !Number.isFinite(b.x + b.y))) raro = true; }
      return { maxEn, raro, scen: window.__lab.state().scen };
    });
    check(r.scen === sc && r.maxEn > 0 && !r.raro, `escenario "${sc}": aparecen enemigos (máx ${r.maxEn}) y todo se mueve con números válidos`);
    await capturar(page, 'lab-' + sc);
  }
  for (const t of [1, 2, 3]) {
    await page.click(`#bt button[data-t="${t}"]`);
    const r = await page.evaluate(() => { window.__lab.step(1500); return window.__lab.state(); });
    check(r.batType === t && r.scen === 'murcielagos', `murciélagos tipo ${t}: ${r.en} en pantalla, ${r.bombs} bombas y ${r.aimed} dirigidas tras 25 s`);
  }
  check(!errores.length, 'sin errores en la consola' + (errores.length ? ':\n      ' + errores.join('\n      ') : ''));
  await page.close();
}

await browser.close();
if (CAPTURAS) console.log('\nCapturas en .capturas/');
console.log(fallos ? `\n✘ ${fallos} comprobación(es) fallida(s)` : '\n✔ Todo correcto');
process.exit(fallos ? 1 : 0);
