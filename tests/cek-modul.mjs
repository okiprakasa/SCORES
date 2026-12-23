// Pemeriksaan statis modul js/, diadaptasi dari SMARTS:
// - setiap nama yang diimpor benar-benar diekspor, dan tidak diimpor dua kali;
// - setiap berkas yang dimuat terdaftar di ASSETS sw.js, isi ASSETS benar-benar ada, dan audio/ tidak ikut;
// - APP_VERSION (js/app.js) sama dengan VERSION (sw.js);
// - kunci teks sama di js/teks-id.js dan js/teks-en.js, dan setiap t('kunci') ada isinya.
import * as acorn from 'acorn';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AKAR, ada, baca, versiDi } from '../alat/umum.mjs';

const JS = join(AKAR, 'js');
const galat = [];
const pohon = new Map();
const rel = (f) => relative(AKAR, f);
const urai = (f) => {
  if (!pohon.has(f)) pohon.set(f, acorn.parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }));
  return pohon.get(f);
};
function ekspor(f) {
  const nama = new Set();
  for (const n of urai(f).body) {
    if (n.type === 'ExportDefaultDeclaration') nama.add('default');
    if (n.type === 'ExportAllDeclaration' && n.source.value.startsWith('.')) ekspor(resolve(dirname(f), n.source.value)).forEach((x) => nama.add(x));
    if (n.type !== 'ExportNamedDeclaration') continue;
    if (n.declaration?.id) nama.add(n.declaration.id.name);
    n.declaration?.declarations?.forEach((v) => {
      if (v.id.type === 'Identifier') nama.add(v.id.name);
      if (v.id.type === 'ObjectPattern') v.id.properties.forEach((p) => p.value?.name && nama.add(p.value.name));
    });
    n.specifiers.forEach((s) => nama.add(s.exported.name));
  }
  return nama;
}

const berkas = readdirSync(JS).filter((f) => f.endsWith('.js')).map((f) => join(JS, f));
const dimuat = new Set([join(JS, 'app.js')]);
const kunciDipakai = new Map();
for (const f of berkas) {
  let ast;
  try { ast = urai(f); } catch (e) { galat.push(`${rel(f)}: ${e.message}`); continue; }
  const teks = readFileSync(f, 'utf8');
  const lokal = new Set();
  for (const n of ast.body) {
    if (n.type !== 'ImportDeclaration' || !n.source.value.startsWith('.')) continue;
    const tuju = resolve(dirname(f), n.source.value);
    dimuat.add(tuju);
    let nama;
    try { nama = ekspor(tuju); } catch (e) { galat.push(`${rel(f)}: tidak dapat membaca ${n.source.value} (${e.message})`); continue; }
    for (const s of n.specifiers) {
      if (lokal.has(s.local.name)) galat.push(`${rel(f)}: ${s.local.name} diimpor dua kali`);
      lokal.add(s.local.name);
      if (s.type === 'ImportSpecifier' && !nama.has(s.imported.name)) galat.push(`${rel(f)}: ${s.imported.name} tidak diekspor oleh ${n.source.value}`);
    }
  }
  for (const m of teks.matchAll(/import\(\s*['"`](\.\/[^'"`$]+)['"`]\s*\)/g)) dimuat.add(resolve(dirname(f), m[1]));
  if (/import\(`\.\/fitur-\$\{/.test(teks)) berkas.filter((x) => /fitur-[^/]+\.js$/.test(x)).forEach((x) => dimuat.add(x));
  for (const m of teks.matchAll(/(?<![\w.$])t\(\s*(['"`])([\w.-]+)\1/g)) if (!kunciDipakai.has(m[2])) kunciDipakai.set(m[2], rel(f));
}

if (!ada('sw.js')) galat.push('sw.js belum ada');
else {
  const sw = baca('sw.js');
  for (const f of dimuat) if (!sw.includes(`./${rel(f)}'`)) galat.push(`sw.js: './${rel(f)}' belum ada di ASSETS (tidak tersedia offline)`);
  const daftar = /ASSETS\s*=\s*\[([\s\S]*?)\]/.exec(sw)?.[1];
  if (daftar === undefined) galat.push('sw.js: daftar ASSETS tidak ditemukan');
  for (const m of (daftar || '').matchAll(/'\.\/([^'?]*)'/g)) {
    if (m[1] && !existsSync(join(AKAR, m[1]))) galat.push(`sw.js: ./${m[1]} terdaftar tetapi berkasnya tidak ada`);
    if (m[1].startsWith('audio/')) galat.push(`sw.js: ./${m[1]} tidak boleh di ASSETS, audio diunduh per paket`);
  }
  const [a, b] = [versiDi(baca('js/app.js'), 'js/app.js'), versiDi(sw, 'sw.js')];
  if (!a || a !== b) galat.push(`versi berbeda: APP_VERSION ${a} di js/app.js, VERSION ${b} di sw.js`);
}

const ratakan = (o, awal = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? ratakan(v, `${awal}${k}.`) : [`${awal}${k}`]));
const kunci = {};
for (const b of ['id', 'en']) {
  const f = join(JS, `teks-${b}.js`);
  if (!existsSync(f)) { galat.push(`js/teks-${b}.js belum ada`); continue; }
  const m = await import(pathToFileURL(f));
  kunci[b] = new Set(ratakan(m.default || Object.values(m).find((x) => x && typeof x === 'object') || {}));
}
if (kunci.id && kunci.en) {
  for (const k of kunci.id) if (!kunci.en.has(k)) galat.push(`js/teks-en.js: kunci "${k}" belum ada`);
  for (const k of kunci.en) if (!kunci.id.has(k)) galat.push(`js/teks-id.js: kunci "${k}" belum ada`);
  for (const [k, f] of kunciDipakai) if (!kunci.id.has(k)) galat.push(`${f}: t('${k}') tidak ada di js/teks-id.js`);
}

if (galat.length) { console.error(galat.map((g) => `✗ ${g}`).join('\n')); process.exit(1); }
console.log(`OK: ${berkas.length} modul, ${kunci.id?.size || 0} kunci teks, semua cocok dan terdaftar di sw.js`);
