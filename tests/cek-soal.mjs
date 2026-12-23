// Uji mesin paket soal (SPEC 5.3 langkah 2). Bentuk berkasnya di SPEC 5.2.
//   node tests/cek-soal.mjs                 semua paket dan soal/daftar.json
//   node tests/cek-soal.mjs ielts-ac-r-001  satu paket saja
//   node tests/cek-soal.mjs --daftar        tulis ulang soal/daftar.json dari isi folder, lalu periksa
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AKAR } from '../alat/umum.mjs';
import { banyakKata } from '../js/nilai.js';
import { periksaAudio } from './bentuk-audio.mjs';
import { periksaBerkunci } from './bentuk-berkunci.mjs';
import { periksaKata } from './bentuk-kata.mjs';
import { periksaTugas } from './bentuk-tugas.mjs';

const TES = ['ielts-ac', 'ielts-gt', 'ibt', 'itp'];
const BAGIAN = ['listening', 'reading', 'writing', 'speaking', 'structure'];
const TETAP = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'], galat: ['A', 'B', 'C', 'D'] };
const SOAL = join(AKAR, 'soal');
const rapi = (s) => String(s).replace(/\s+/g, ' ').trim();
const terisi = (s) => typeof s === 'string' && s.trim() !== '';

/** Sidik bagian yang menentukan jawaban. Berubah setelah uji buta berarti harus diuji lagi. */
export const sidikSoal = (p) => createHash('sha256').update(JSON.stringify([p.teks?.map(({ detik, waktu, ...x }) => x), p.soal?.map(({ bahas, ...s }) => s), ...(p.kelompok ? [p.kelompok] : [])])).digest('hex').slice(0, 16);

export function semuaPaket() {
  if (!existsSync(SOAL)) return [];
  return readdirSync(SOAL, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.json') && !f.startsWith('kata/') && !['daftar.json', 'kata.json'].includes(f)).sort();
}
export const cariPaket = (id) => { const f = semuaPaket().find((x) => x.endsWith(`/${id}.json`)); if (!f) throw new Error(`paket ${id} tidak ada`); return join(SOAL, f); };

const beraudio = (p) => p.bagian === 'listening' || p.soal?.[0]?.jenis === 'ulang';

/** Kesalahan satu paket. jalur dihitung dari folder soal/, mis. ielts-ac/reading/ielts-ac-r-001.json. */
export function periksaPaket(jalur, p) {
  const g = [];
  const [folder, bagian, nama] = jalur.split('/');
  if (p.skema !== 1) g.push('skema harus 1');
  if (`${p.id}.json` !== nama) g.push(`id "${p.id}" harus sama dengan nama berkas`);
  if (p.bagian !== bagian || !BAGIAN.includes(p.bagian)) g.push(`bagian "${p.bagian}" tidak cocok dengan foldernya`);
  if (!Array.isArray(p.tes) || !p.tes.length || p.tes.some((t) => !TES.includes(t))) g.push(`tes harus berisi ${TES.join(', ')}`);
  else if (folder === 'ielts' ? p.tes.some((t) => !t.startsWith('ielts-')) : p.tes.length !== 1 || p.tes[0] !== folder) g.push(`tes ${p.tes} tidak cocok dengan folder ${folder}`);
  if (!terisi(p.judul)) g.push('judul kosong');
  if (!(p.tingkat >= 1 && p.tingkat <= 5)) g.push('tingkat harus 1 sampai 5');
  if (!(p.menit > 0)) g.push('menit harus lebih dari 0');
  if (!['draf', 'tayang'].includes(p.status)) g.push('status harus draf atau tayang');
  if (p.bagian === 'reading' && ['ielts-ac', 'itp'].includes(p.tes?.[0]) && !p.sumber?.length) g.push('sumber fakta kosong');
  if (p.bagian === 'reading' && p.tes?.[0] === 'ielts-gt' && p.ke === 3 && !p.sumber?.length) g.push('sumber fakta kosong');
  if (p.sumber?.some((s) => !/^https:\/\//.test(s))) g.push('sumber harus tautan https');
  if (!Array.isArray(p.soal) || !p.soal.length) return [...g, 'soal kosong'];

  const teks = new Map((p.teks || []).map((x) => [x.p, rapi(x.isi)]));
  if (teks.size !== (p.teks || []).length) g.push('nama paragraf ganda di teks');
  if (['reading', 'listening'].includes(p.bagian) && !teks.size) g.push('teks atau transkrip kosong');
  const semua = [...teks.values()].join('\n').toLowerCase();
  const nomor = new Set();
  for (const s of p.soal) {
    const salah = (pesan) => g.push(`soal ${s.id}: ${pesan}`);
    if (nomor.has(s.id)) salah('id ganda');
    nomor.add(s.id);
    if (!terisi(s.jenis)) salah('jenis kosong');
    if (!terisi(s.tanya)) salah('tanya kosong');
    if (s.jawab === undefined) {
      if (!['writing', 'speaking'].includes(p.bagian)) salah('jawab tidak ada');
      continue;
    }
    if (!Array.isArray(s.jawab) || !s.jawab.length || !s.jawab.every(terisi)) { salah('jawab harus daftar teks yang terisi'); continue; }
    const pilihan = s.pilihan ?? TETAP[s.jenis] ?? p.kelompok?.find((k) => k.id === s.kelompok)?.pilihan;
    if (pilihan) {
      if (pilihan.length < 2 || new Set(pilihan.map(rapi)).size !== pilihan.length) salah('pilihan kurang dari dua atau ada yang sama');
      for (const j of s.jawab) if (!pilihan.includes(j)) salah(`kunci "${j}" tidak ada di pilihan`);
      if (s.jawab.length !== (s.pilih ?? 1)) salah(`jumlah kunci ${s.jawab.length}, seharusnya ${s.pilih ?? 1} (kolom pilih)`);
    }
    if (s.batasKata) {
      for (const j of s.jawab) if (banyakKata(j, s.angka) > s.batasKata) salah(`kunci "${j}" melebihi ${s.batasKata} kata`);
      if (teks.size && !s.jawab.some((j) => semua.includes(rapi(j).toLowerCase()))) salah('tidak satu pun kunci isian ada di teks');
    }
    if (teks.size && s.jenis !== 'lengkapi') {
      if (!terisi(s.bukti?.kutip)) salah('kutipan bukti kosong');
      else if (!teks.get(s.bukti.p)?.includes(rapi(s.bukti.kutip))) salah(`kutipan bukti tidak ada di paragraf ${s.bukti.p}`);
    }
    for (const b of ['id', 'en']) if (!terisi(s.bahas?.[b])) salah(`pembahasan ${b} kosong`);
  }
  periksaTugas(p, (pesan) => g.push(pesan));
  if (['reading', 'listening', 'structure'].includes(p.bagian)) periksaBerkunci(p, (pesan) => g.push(pesan));
  if (beraudio(p)) periksaAudio(p, (pesan) => g.push(pesan));
  if (p.status === 'tayang') {
    const t = p.tinjau || {};
    if (t.cocok !== true || !terisi(t.oleh) || !terisi(t.tanggal)) g.push('tayang tanpa uji buta yang cocok');
    else if (t.sidik !== sidikSoal(p)) g.push('soal berubah setelah uji buta, ulangi ujinya');
    if (beraudio(p) && !terisi(t.didengar)) g.push('tayang tanpa audionya diperiksa (tinjau.didengar)');
  }
  return g;
}

/** Jenis latihan satu paket, dipakai rencana.js: task1, email, susun, interview, set (Speaking IELTS), atau latihan. */
export const jenisPaket = (p) => (['writing', 'speaking'].includes(p.bagian) ? { part1: 'set' }[p.soal[0].jenis] || p.soal[0].jenis : 'latihan');
export function susunDaftar() {
  const paket = semuaPaket().map((jalur) => {
    const p = JSON.parse(readFileSync(join(SOAL, jalur), 'utf8'));
    const { id, tes, bagian, judul, tingkat, menit, status, ke, audio } = p;
    return { id, tes, bagian, jenis: jenisPaket(p), judul, tingkat, menit, status, ...(ke && { ke }), ...(audio && { kb: audio.kb }), jalur };
  });
  return `{ "skema": 1, "paket": [\n${paket.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n] }\n`;
}
export const tulisDaftar = () => writeFileSync(join(SOAL, 'daftar.json'), susunDaftar());

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = process.argv.slice(2);
  const galat = [];
  const id = new Map();
  const hitung = { draf: 0, tayang: 0 };
  for (const jalur of semuaPaket()) {
    let p;
    try { p = JSON.parse(readFileSync(join(SOAL, jalur), 'utf8')); } catch (e) { galat.push(`${jalur}: bukan JSON (${e.message})`); continue; }
    if (id.has(p.id)) galat.push(`${jalur}: id sama dengan ${id.get(p.id)}`);
    id.set(p.id, jalur);
    hitung[p.status]++;
    const pilih = arg.filter((a) => !a.startsWith('--'));
    if (!pilih.length || pilih.includes(p.id)) galat.push(...periksaPaket(jalur, p).map((x) => `${p.id}: ${x}`));
  }
  if (!galat.length && existsSync(SOAL)) {
    if (arg.includes('--daftar')) tulisDaftar();
    const daftar = join(SOAL, 'daftar.json');
    if (!existsSync(daftar) || readFileSync(daftar, 'utf8') !== susunDaftar()) galat.push('soal/daftar.json tidak sesuai isi folder. Jalankan: node tests/cek-soal.mjs --daftar');
  }
  galat.push(...periksaKata({ tulis: arg.includes('--daftar') }));
  if (galat.length) { console.error(galat.map((x) => `✗ ${x}`).join('\n')); process.exit(1); }
  console.log(`OK: ${id.size} paket (${hitung.tayang} tayang, ${hitung.draf} draf).`);
}
