// Alat kecil yang dipakai bersama skrip di alat/, tests/, dan .claude/hooks/. Tanpa pustaka luar.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ada = (f) => existsSync(join(AKAR, f));
export const baca = (f) => readFileSync(join(AKAR, f), 'utf8');

/** Jalankan git di folder repo. Mengembalikan null bila gagal. */
export function git(...a) {
  try { return execFileSync('git', a, { cwd: AKAR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 }).replace(/\n$/, ''); } catch { return null; }
}
export function gh(...a) {
  try { return execFileSync('gh', a, { cwd: AKAR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20e3 }).trim(); } catch { return null; }
}
/** Tanggal hari ini di Jakarta, YYYY-MM-DD. SCORES_HARI_INI hanya untuk uji. */
export const hariIni = () => process.env.SCORES_HARI_INI || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

/** Berkas yang ikut repo, termasuk yang belum di-commit, tanpa yang diabaikan. */
export const berkasRepo = () => (git('ls-files', '-co', '--exclude-standard', '-z') || '').split('\0').filter((f) => f && ada(f));

/** Pola sederhana: "a/**" berarti semua di bawah a, selain itu nama persis. */
export const cocokPola = (f, pola) => pola.some((p) => (p.endsWith('/**') ? f.startsWith(p.slice(0, -2)) : f === p));

export const masaBeku = ({ beku }, hari = hariIni()) => hari >= beku.mulai && (!beku.selesai || hari <= beku.selesai);

export const POLA_VERSI = { 'js/app.js': /(APP_VERSION = ')(\d+\.\d+\.\d+)(')/, 'sw.js': /(VERSION = 'v?)(\d+\.\d+\.\d+)(')/ };
export const versiDi = (teks, f) => POLA_VERSI[f].exec(teks || '')?.[2];
export const bandingVersi = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

/** Sidik isi folder kerja (termasuk berkas baru), tanpa mengubah index. Sama dengan tree commit bila semuanya di-commit. */
export function sidikKerja() {
  const indeks = join(resolve(AKAR, git('rev-parse', '--git-dir')), `scores-indeks-${process.pid}`);
  const env = { ...process.env, GIT_INDEX_FILE: indeks };
  try {
    execFileSync('git', ['add', '-A'], { cwd: AKAR, env, stdio: 'ignore' });
    return execFileSync('git', ['write-tree'], { cwd: AKAR, env, encoding: 'utf8' }).trim();
  } catch { return null; } finally { try { execFileSync('rm', ['-f', indeks, `${indeks}.lock`]); } catch { /* sudah tidak ada */ } }
}
export const berkasStempel = () => resolve(AKAR, git('rev-parse', '--git-path', 'scores-uji-lolos'));
