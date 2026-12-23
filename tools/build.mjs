// Junta los módulos de src/ en páginas HTML de un solo archivo (sin dependencias).
// Uso: node tools/build.mjs   →   docs/index.html (juego), docs/laboratorio.html y docs/ideas.html (laboratorio de ideas)
//
// Reglas para los módulos (las comprueba este script):
//  · imports de una sola línea:  import { a, b } from './otro.js';
//  · exports con "export" delante de const, let, function o class (sin export default)
//  · los nombres de primer nivel no se pueden repetir entre módulos de una misma página
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [
  { template: 'pages/juego.html', entry: 'src/game/main.js', out: 'docs/index.html' },
  { template: 'pages/laboratorio.html', entry: 'src/lab/main.js', out: 'docs/laboratorio.html' },
  { template: 'pages/ideas.html', entry: 'src/ideas/main.js', out: 'docs/ideas.html' }
];
const IMPORT = /^\s*import\s*\{[^}]*\}\s*from\s*['"](.+?)['"];?\s*$/;

function bundle(entry) {
  const order = [], seen = new Set(), stack = new Set();
  const visit = file => {
    if (seen.has(file)) return;
    if (stack.has(file)) throw new Error(`Import circular en ${relative(ROOT, file)}`);
    stack.add(file);
    const src = readFileSync(file, 'utf8');
    for (const line of src.split('\n')) {
      if (/^\s*import\b/.test(line)) {
        const m = line.match(IMPORT);
        if (!m) throw new Error(`${relative(ROOT, file)}: import no admitido (debe ser de una línea con llaves):\n  ${line}`);
        visit(resolve(dirname(file), m[1]));
      }
    }
    stack.delete(file); seen.add(file); order.push({ file, src });
  };
  visit(resolve(ROOT, entry));

  const fnNames = new Map();
  const parts = order.map(({ file, src }) => {
    const rel = relative(ROOT, file);
    const body = src.split('\n').filter(l => !/^\s*import\b/.test(l)).map(l => {
      if (/^export\s+(default|\{)/.test(l)) throw new Error(`${rel}: usa "export const/function", no "${l.trim()}"`);
      const m = l.match(/^(?:export\s+)?function\s+(\w+)/);
      if (m) { if (fnNames.has(m[1])) throw new Error(`Función repetida "${m[1]}" en ${rel} y ${fnNames.get(m[1])}`); fnNames.set(m[1], rel); }
      return l.replace(/^export\s+/, '');
    }).join('\n');
    return `// ── ${rel} ──\n${body}`;
  });
  const code = `(() => {\n'use strict';\n${parts.join('\n')}\n})();`;
  new vm.Script(code, { filename: entry });   // falla si hay errores de sintaxis o nombres repetidos
  return { code, files: order.map(o => relative(ROOT, o.file)) };
}

for (const p of PAGES) {
  const tpl = readFileSync(resolve(ROOT, p.template), 'utf8');
  if (!tpl.includes('<!--SCRIPT-->')) throw new Error(`${p.template} no tiene <!--SCRIPT-->`);
  const { code, files } = bundle(p.entry);
  const html = tpl.replace('<!--SCRIPT-->', () => `<script>\n// Generado por tools/build.mjs a partir de src/. No editar a mano.\n${code}\n</script>`);
  mkdirSync(dirname(resolve(ROOT, p.out)), { recursive: true });
  writeFileSync(resolve(ROOT, p.out), html);
  console.log(`✔ ${p.out}  (${files.length} módulos, ${(html.length / 1024).toFixed(1)} KB)`);
}
