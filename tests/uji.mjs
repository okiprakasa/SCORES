// Menjalankan semua uji bersamaan dan hanya menampilkan yang gagal. Keluaran lengkapnya disimpan ke berkas.
//   node tests/uji.mjs             semua uji yang bagiannya sudah ada (wajib sebelum push)
//   node tests/uji.mjs --cepat     tanpa browser dan tanpa uji alat, beberapa detik
//   node tests/uji.mjs --server    ditambah aturan Firestore di emulator (butuh Java 21); otomatis bila berkas server berubah
// Bagian aplikasi yang belum dibuat dilewati dan disebutkan. Begitu bagiannya ada, ujinya wajib ada.
// Uji lengkap yang lolos meninggalkan stempel, supaya .githooks/pre-push tidak mengulang uji yang sama.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AKAR, ada, berkasStempel, git, sidikKerja } from '../alat/umum.mjs';

const arg = process.argv.slice(2);
const asing = arg.find((a) => !['--cepat', '--server'].includes(a));
if (asing) { console.error(`Pilihan tidak dikenal: ${asing}`); process.exit(2); }
const cepat = arg.includes('--cepat');
const berubah = `${git('diff', '--name-only', 'origin/main') ?? ''}\n${git('ls-files', '-o', '--exclude-standard') ?? ''}`;
const server = arg.includes('--server') || !!process.env.CI || (!cepat && /^(firestore\.rules|js\/sync\.js|alat\/izin\.mjs|tests\/aturan\.mjs)$/m.test(berubah));
const LOGIKA = ['rencana', 'ulang', 'nilai', 'konversi', 'prompt', 'baca-hasil'].map((n) => `js/${n}.js`);

const UJI = [
  { nama: 'larangan', berkas: 'tests/cek-larangan.mjs', bila: true },
  { nama: 'rahasia', berkas: 'alat/cek-rahasia.mjs', bila: true },
  { nama: 'modul', berkas: 'tests/cek-modul.mjs', bila: ada('js/app.js'), paket: true },
  { nama: 'soal', berkas: 'tests/cek-soal.mjs', bila: ada('soal') },
  { nama: 'logika', berkas: 'tests/logika.mjs', bila: LOGIKA.some(ada) },
  { nama: 'alat', berkas: 'tests/alat.mjs', bila: !process.env.SCORES_UJI_ALAT, lambat: true },
  { nama: 'e2e', berkas: 'tests/e2e.mjs', bila: ada('js/app.js'), paket: true, lambat: true },
  { nama: 'aturan', berkas: 'tests/aturan.mjs', bila: ada('firestore.rules') && server, paket: true, lambat: true, perintah: ['npm', '--prefix', 'tests', 'run', '--silent', 'aturan'] },
];

const FOLDER = mkdtempSync(join(tmpdir(), 'scores-uji-'));
const BATAS = 12 * 60e3;
const anak = new Set();
const hentikan = (p) => { try { process.kill(-p.pid, 'SIGTERM'); } catch { /* sudah selesai */ } };
process.on('exit', () => anak.forEach(hentikan));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));

/** Jalankan di grup proses sendiri, supaya Chrome dan emulator ikut berhenti bila macet. */
function jalan({ nama, berkas, paket, perintah }) {
  if (!ada(berkas)) return { nama, lolos: false, detik: 0, teks: `${berkas} belum dibuat, padahal bagian yang diujinya sudah ada` };
  if (paket && !existsSync(join(AKAR, 'tests/node_modules'))) return { nama, lolos: false, detik: 0, teks: 'Alat uji belum terpasang. Jalankan: npm --prefix tests install' };
  const [cmd, ...a] = perintah || [process.execPath, berkas];
  const t0 = Date.now();
  return new Promise((ok) => {
    let teks = '', macet = false;
    const p = spawn(cmd, a, { cwd: AKAR, detached: true });
    anak.add(p);
    const jam = setTimeout(() => { macet = true; hentikan(p); }, BATAS);
    for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { teks += d; });
    p.on('error', (e) => { teks += e.message; });
    p.on('close', (kode) => {
      clearTimeout(jam);
      anak.delete(p);
      if (macet) teks += `\nDihentikan setelah ${BATAS / 60e3} menit`;
      writeFileSync(join(FOLDER, `${nama}.txt`), teks);
      ok({ nama, lolos: kode === 0 && !macet, detik: Math.round((Date.now() - t0) / 1000), teks });
    });
  });
}

const sebelum = cepat ? null : sidikKerja();
const pakai = UJI.filter((u) => u.bila && !(cepat && u.lambat));
const lewat = UJI.filter((u) => !u.bila && u.nama !== 'alat').map((u) => u.nama);
const hasil = await Promise.all(pakai.map(jalan));
for (const h of hasil.filter((x) => !x.lolos)) {
  process.exitCode = 1;
  const baris = h.teks.split('\n').filter((b) => b.trim() && !/^\s*(✓|OK\b)/.test(b)).map((b) => b.slice(0, 300));
  const mulai = baris.findIndex((b) => /^\s*✗/.test(b)); // yang gagal didahulukan; bila skripnya sendiri rusak, tampilkan akhirnya
  console.log(`✗ ${h.nama} (${h.detik} detik)`);
  console.log((mulai < 0 ? baris.slice(-12) : baris.slice(mulai, mulai + 25)).map((b) => `    ${b}`).join('\n'));
}
const lolos = hasil.filter((h) => h.lolos).map((h) => h.nama).join(', ');
console.log(process.exitCode ? `GAGAL. Lolos: ${lolos || 'tidak ada'}. Keluaran lengkap: ${FOLDER}` : `Semua lolos: ${lolos}${lewat.length ? `. Dilewati (bagiannya belum ada atau tidak berubah): ${lewat.join(', ')}` : ''}`);
if (!process.exitCode) {
  rmSync(FOLDER, { recursive: true, force: true });
  if (sebelum && sebelum === sidikKerja()) writeFileSync(berkasStempel(), sebelum); // berkas yang berubah selagi diuji tidak mendapat stempel
}
