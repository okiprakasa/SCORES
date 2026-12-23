// Pemeriksaan paket kata dan soal/kata.json. Bentuknya di SPEC 5.2.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AKAR } from '../alat/umum.mjs';

const FOLDER = join(AKAR, 'soal/kata'), DAFTAR = join(AKAR, 'soal/kata.json');
const JENIS = ['n', 'v', 'adj', 'adv', 'prep', 'conj', 'frasa'];
const terisi = (s) => typeof s === 'string' && s.trim() !== '';
/** Kata itu atau bentuk turunannya ada di kalimat: "assess" cocok dengan "assessed", "study" dengan "studies". */
export const memuat = (kalimat, k) => { const akar = k.toLowerCase().split(' ').map((x) => (x.length > 4 ? x.replace(/(?:e|y)$/, '') : x)); const s = ` ${kalimat.toLowerCase().replace(/[^a-z' -]/g, ' ')}`; return akar.every((x) => s.includes(` ${x}`)); };

export function periksaPaketKata(nama, p, dipakai = new Map()) {
  const g = [];
  if (p.skema !== 1) g.push('skema harus 1');
  if (`${p.id}.json` !== nama) g.push(`id "${p.id}" harus sama dengan nama berkas`);
  if (!terisi(p.judul?.id) || !terisi(p.judul?.en)) g.push('judul dua bahasa kosong');
  if (!p.tes?.length) g.push('tes kosong');
  if (!['draf', 'tayang'].includes(p.status)) g.push('status harus draf atau tayang');
  if (!(p.kata?.length >= 20 && p.kata.length <= 60)) g.push(`${p.kata?.length} kata, seharusnya 20 sampai 60`);
  for (const x of p.kata || []) {
    const di = (s) => g.push(`${x.k}: ${s}`);
    if (!terisi(x.k) || x.k !== x.k.toLowerCase().trim()) di('k harus huruf kecil');
    if (dipakai.has(x.k)) di(`sudah ada di ${dipakai.get(x.k)}`);
    dipakai.set(x.k, p.id);
    if (!JENIS.includes(x.jenis)) di(`jenis "${x.jenis}" harus ${JENIS.join(', ')}`);
    if (!/^\/.+\/$/.test(x.ipa || '')) di('ipa harus diapit garis miring');
    if (!terisi(x.arti)) di('arti kosong');
    if (!terisi(x.contoh) || !memuat(x.contoh, x.k)) di('contoh tidak memuat katanya');
    if (!(x.pasangan?.length >= 2 && x.pasangan.length <= 4 && x.pasangan.every((y) => terisi(y) && memuat(y, x.k)))) di('pasangan harus dua sampai empat dan memuat katanya');
  }
  if (p.status === 'tayang' && !(p.tinjau?.cocok === true && terisi(p.tinjau.oleh))) g.push('tayang tanpa ditinjau');
  return g;
}
/** Semua paket kata. tulis: buat ulang soal/kata.json. */
export function periksaKata({ tulis = false } = {}) {
  if (!existsSync(FOLDER)) return [];
  const galat = [], dipakai = new Map(), daftar = [];
  for (const f of readdirSync(FOLDER).filter((x) => x.endsWith('.json')).sort()) {
    let p;
    try { p = JSON.parse(readFileSync(join(FOLDER, f), 'utf8')); } catch (e) { galat.push(`kata/${f}: bukan JSON (${e.message})`); continue; }
    galat.push(...periksaPaketKata(f, p, dipakai).map((x) => `kata/${p.id}: ${x}`));
    daftar.push({ id: p.id, judul: p.judul, tes: p.tes, tingkat: p.tingkat, status: p.status, jumlah: p.kata?.length || 0 });
  }
  const isi = `{ "skema": 1, "paket": [\n${daftar.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n] }\n`;
  if (tulis && !galat.length) writeFileSync(DAFTAR, isi);
  if (!galat.length && (!existsSync(DAFTAR) || readFileSync(DAFTAR, 'utf8') !== isi)) galat.push('soal/kata.json tidak sesuai isi folder. Jalankan: node tests/cek-soal.mjs --daftar');
  return galat;
}
