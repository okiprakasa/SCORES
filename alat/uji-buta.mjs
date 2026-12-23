// Uji buta paket soal (SPEC 5.3 langkah 3 dan 4). Kunci tidak pernah masuk ke berkas yang dibaca penguji.
//   node alat/uji-buta.mjs siapkan <id…>   tulis salinan tanpa kunci ke .buta/<id>.json
//   node alat/uji-buta.mjs banding <id…>   cocokkan .buta/<id>.jawaban.json dengan kunci, tampilkan yang berbeda, catat di tinjau
//   node alat/uji-buta.mjs tayang <id…>    ubah status menjadi tayang bila uji buta cocok dan uji mesin lolos
// Bentuk jawaban: { "jawab": { "1": "NOT GIVEN", "2": ["A", "C"] }, "catatan": { "5": "dua pilihan bisa benar" } }
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cariPaket, periksaPaket, sidikSoal, tulisDaftar } from '../tests/cek-soal.mjs';
import { nilaiSoal } from '../js/nilai.js';
import { AKAR, hariIni } from './umum.mjs';

const BUTA = join(AKAR, '.buta');
const KOLOM = ['id', 'jenis', 'tanya', 'pilihan', 'pilih', 'batasKata', 'petunjuk', 'potongan', 'kelompok', 'data', 'gambar', 'poin', 'tema', 'kepada', 'perihal', 'guru', 'teman', 'nama', 'p', 'awal', 'angka', 'bab']; // selain ini tidak ikut
const TAHU = [...KOLOM, 'jawab', 'betul', 'bukti', 'bahas', 'contoh', 'tipe', 'periksa'];
const [mode, ...id] = process.argv.slice(2);
if (!['siapkan', 'banding', 'tayang'].includes(mode) || !id.length) { console.error('Pemakaian: node alat/uji-buta.mjs siapkan|banding|tayang <id…>'); process.exit(2); }

const baca = (f) => JSON.parse(readFileSync(f, 'utf8'));
const simpan = (f, p) => writeFileSync(f, `${JSON.stringify(p, null, 2)}\n`);
const samakan = (s) => String(s).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
/** jawab berisi semua jawaban yang diterima, kecuali pilih > 1: semuanya harus dipilih. */
const benar = (s, j) => {
  if (['isian', 'lengkapi'].includes(s.jenis)) return [j].flat().every((x) => nilaiSoal(s, x).benar); // penilai yang sama dengan aplikasi. Beberapa jawaban berarti semuanya harus diterima
  const isi = [j].flat().map(samakan);
  const kunci = s.jawab.map(samakan);
  return s.pilih > 1 ? isi.length === kunci.length && kunci.every((k) => isi.includes(k)) : isi.length === 1 && kunci.includes(isi[0]);
};

mkdirSync(BUTA, { recursive: true });
for (const i of id) {
  const f = cariPaket(i);
  const p = baca(f);
  const salinan = join(BUTA, `${i}.json`);
  const jawaban = join(BUTA, `${i}.jawaban.json`);
  if (mode === 'siapkan') {
    const asing = [...new Set(p.soal.flatMap((s) => Object.keys(s)))].filter((k) => !TAHU.includes(k));
    simpan(salinan, { id: p.id, tes: p.tes, bagian: p.bagian, judul: p.judul, pengantar: p.pengantar, kelompok: p.kelompok, teks: p.teks, soal: p.soal.map((s) => Object.fromEntries(KOLOM.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]))) });
    rmSync(jawaban, { force: true });
    console.log(`${salinan}${asing.length ? ` (kolom tidak diikutkan: ${asing.join(', ')})` : ''}`);
  } else if (mode === 'banding') {
    if (!existsSync(jawaban)) { console.log(`✗ ${i}: penguji belum menulis ${jawaban}`); process.exitCode = 1; continue; }
    const { jawab = {}, catatan = {} } = baca(jawaban);
    const berkunci = p.soal.filter((s) => s.jawab);
    const beda = berkunci.filter((s) => jawab[s.id] === undefined || !benar(s, jawab[s.id]));
    const cocok = !beda.length && !Object.keys(catatan).length;
    console.log(`${cocok ? '✓' : '✗'} ${i}: ${berkunci.length - beda.length}/${berkunci.length} sama${Object.keys(catatan).length ? `, ${Object.keys(catatan).length} catatan` : ''}`);
    for (const s of beda) console.log(`  soal ${s.id}: kunci ${JSON.stringify(s.jawab)}, penguji ${JSON.stringify(jawab[s.id] ?? null)}`);
    for (const [n, c] of Object.entries(catatan)) console.log(`  soal ${n}: ${String(c).slice(0, 240)}`);
    p.tinjau = { ...p.tinjau, oleh: 'penguji-buta', tanggal: hariIni(), cocok, sidik: sidikSoal(p) };
    if (!cocok) { p.status = 'draf'; process.exitCode = 1; }
    simpan(f, p);
  } else {
    const calon = { ...p, status: 'tayang' };
    const galat = periksaPaket(f.slice(join(AKAR, 'soal').length + 1), calon);
    if (galat.length) { console.log(galat.map((g) => `✗ ${i}: ${g}`).join('\n')); process.exitCode = 1; continue; }
    simpan(f, calon);
    console.log(`✓ ${i}: tayang`);
  }
}
if (mode !== 'siapkan') tulisDaftar();
