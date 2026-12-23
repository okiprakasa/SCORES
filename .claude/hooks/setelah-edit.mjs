// Hook PostToolUse (Edit, Write): periksa berkas yang baru diubah. Diam bila baik, jadi tidak memakai token.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const masuk = JSON.parse(readFileSync(0, 'utf8'));
const berkas = masuk.tool_input?.file_path && resolve(masuk.cwd || '.', masuk.tool_input.file_path);
if (!berkas || !existsSync(berkas)) process.exit(0);
let akar;
try { akar = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dirname(berkas), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { process.exit(0); }
if (!existsSync(resolve(akar, 'agen/batas.json'))) process.exit(0); // bukan repo SCORES
const jalur = relative(akar, berkas).replaceAll('\\', '/');
const isi = readFileSync(berkas, 'utf8');
const galat = [];

if (/\.m?js$/.test(jalur)) {
  try { execFileSync(process.execPath, ['--check', berkas], { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' }); } catch (e) { galat.push(`${jalur}: ${e.stderr.split('\n').slice(0, 5).join(' ').slice(0, 300)}`); }
}
const muat = (f) => import(pathToFileURL(resolve(akar, f)));
galat.push(...(await muat('tests/cek-larangan.mjs')).periksa(jalur, isi));
if (/\.(json|webmanifest)$/.test(jalur)) {
  try {
    const data = JSON.parse(isi);
    const paket = /^soal\/((?!kata\/)[^/]+\/[^/]+\/[^/]+\.json)$/.exec(jalur);
    if (paket) galat.push(...(await muat('tests/cek-soal.mjs')).periksaPaket(paket[1], data).map((g) => `${jalur}: ${g}`));
  } catch (e) { galat.push(`${jalur}: JSON rusak (${e.message})`); }
}
if (galat.length) { console.error(`Perlu diperbaiki:\n${galat.slice(0, 15).join('\n')}`); process.exit(2); }
