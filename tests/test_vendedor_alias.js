/* (21/12, dueño: «arregla lo del nombre completo») «Carola Patricia Landívar» es Patricia Landivar: marca Heaven,
   misma fila, misma tienda, en la página y en el bot. Se corre: node tests/test_vendedor_alias.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
let ok = 0, mal = 0;
function chk(c, m) { if (c) { ok++; console.log('  ✔ ' + m); } else { mal++; console.log('  ✘ ' + m); } }
const html = fs.readFileSync(path.join(raiz, 'pedidos.html'), 'utf8');
function fn(nombre) {
  const i = html.indexOf('function ' + nombre + '('); if (i < 0) throw new Error('falta ' + nombre);
  let j = html.indexOf('{', i), d = 0;
  for (; j < html.length; j++) { if (html[j] === '{') d++; else if (html[j] === '}') { d--; if (!d) break; } }
  return html.slice(i, j + 1);
}
function varDe(nombre) { const m = html.match(new RegExp('var ' + nombre + '\\s*=\\s*([\\s\\S]*?\\]);')); return m[0]; }
const ctx = {};
vm.createContext(ctx);
const alias = html.match(/var VENDEDOR_ALIAS = \{[^}]*\};/)[0];
vm.runInContext([alias, 'var NORM_NOMBRE_MEMO=null, NORM_NOMBRE_N=0;', fn('normNombre'), fn('vendClave'), fn('mismoVendedor'),
  varDe('VENDEDORES'), fn('nombreCanonico'), html.match(/var MARCAS=\[[\s\S]*?\n\];/)[0], fn('marcaDe')].join('\n'), ctx);
console.log('§1 la página');
chk(ctx.marcaDe('Carola Patricia Landívar') === 'heaven', 'el nombre completo es de Heaven');
chk(ctx.marcaDe('CAROLA PATRICIA LANDIVAR') === 'heaven', 'en mayúsculas y sin tilde, también');
chk(ctx.nombreCanonico('Carola Patricia Landívar') === 'Patricia Landivar', 'se muestra y se agrupa como Patricia Landivar');
chk(ctx.mismoVendedor('Carola Patricia Landívar', 'Patricia Landivar'), 'es la misma vendedora');
chk(!ctx.mismoVendedor('Carola Chavez', 'Patricia Landivar'), 'Carola Chávez sigue siendo otra');
chk(ctx.marcaDe('Carola Chavez') === 'heaven' && ctx.nombreCanonico('Carola Chávez') === 'Carola Chavez', 'Carola Chávez no cambia');
console.log('§2 el bot');
const gs = fs.readFileSync(path.join(raiz, 'google-apps-script.gs'), 'utf8');
const g = {};
vm.createContext(g);
function gfn(nombre) {
  const i = gs.indexOf('function ' + nombre + '('); let j = gs.indexOf('{', i), d = 0;
  for (; j < gs.length; j++) { if (gs[j] === '{') d++; else if (gs[j] === '}') { d--; if (!d) break; } }
  return gs.slice(i, j + 1);
}
vm.runInContext([gs.match(/var WA_MARCAS = \[[\s\S]*?\n\];/)[0], gs.match(/var WA_VEND_ALIAS = \{[^}]*\};/)[0], gfn('waNorm_'), gfn('waMarca_')].join('\n'), g);
chk(g.waMarca_('Carola Patricia Landívar') === 'Heaven Colchones', 'el nombre completo es de Heaven en el bot');
chk(g.waMarca_('Patricia Landivar') === 'Heaven Colchones', 'el corto también');
chk(g.waMarca_('Carola Chavez') === 'Heaven Colchones', 'Carola Chávez sigue igual');
chk(JSON.stringify(g.WA_VEND_ALIAS) === JSON.stringify(ctx.VENDEDOR_ALIAS), 'los alias del bot = los de la página');
console.log(`\n${ok} bien · ${mal} mal`);
process.exit(mal ? 1 : 0);
