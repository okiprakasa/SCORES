// Server berkas dan pembuka browser untuk e2e.mjs, alat/intip.mjs, dan alat/ukur.mjs.
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { gzipSync } from 'node:zlib';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';
import { AKAR } from '../alat/umum.mjs';

process.env.TZ = 'Asia/Jakarta'; // sama dengan timezoneId browser ujinya. Server GitHub memakai UTC, jadi tanggalnya bisa berbeda satu hari
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
/** Aplikasi disajikan di /SCORES/ seperti di GitHub Pages. ubah: { 'sw.js': (isi) => isi } untuk meniru versi baru. */
export async function mulaiServer({ ubah = {} } = {}) {
  const minta = [];
  const server = http.createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (!p.startsWith('/SCORES/') || p.includes('..')) { r.writeHead(p === '/lain.html' ? 200 : 404, { 'content-type': 'text/html' }); r.end('<title>lain</title>'); return; }
    p = p.slice(8) || 'index.html';
    minta.push(p);
    try {
      let b = await readFile(join(AKAR, p));
      if (ubah[p]) b = Buffer.from(ubah[p](b.toString()));
      const teks = /\.(html|js|css|json|svg|webmanifest)$/.test(p);
      if (teks) b = gzipSync(b);
      r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store', 'content-length': b.length, ...(teks ? { 'content-encoding': 'gzip' } : {}) });
      r.end(b);
    } catch { r.writeHead(404); r.end(); }
  }).listen(0, '127.0.0.1');
  await new Promise((ok) => server.once('listening', ok));
  return { alamat: `http://localhost:${server.address().port}/SCORES/`, asal: `http://localhost:${server.address().port}/`, minta, ubah, tutup: () => server.close() };
}
export const bukaBrowser = (opsi = {}) => chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true, args: ['--autoplay-policy=user-gesture-required'], ...opsi });
/** Mikrofon pengganti: nada dari AudioContext. Mikrofon asli tidak dipakai karena menunggu izin sistem dan tidak boleh merekam ruangan saat menguji. */
export const mikrofonPalsu = (ctx, { tolak = false } = {}) => ctx.addInitScript((tolak) => {
  if (!navigator.mediaDevices) return;
  navigator.mediaDevices.getUserMedia = async () => {
    window.__mintaMikrofon = (window.__mintaMikrofon || 0) + 1;
    if (tolak) throw new DOMException('Permission denied', 'NotAllowedError');
    const a = new AudioContext(), o = a.createOscillator(), k = a.createMediaStreamDestination();
    o.connect(k); o.start(); await a.resume();
    return k.stream;
  };
}, tolak);

/** Isi setelan langsung di IndexedDB, lalu buka aplikasi. isi: { store: [baris] }. */
export async function siapkan(pg, alamat, { tes = 'ielts-ac', nama = 'Oki', tanggal = null, target = null, lemah = ['writing', 'speaking'], setelan = {}, isi = {}, bahasa = 'id' } = {}) {
  await pg.goto(`${alamat}privasi.html`);
  await pg.evaluate(async ({ s, isi, bahasa }) => {
    localStorage.setItem('scores.bahasa', bahasa);
    const { db } = await import('./js/db.js');
    await db.kosongkan();
    await db.setKv('setelan', s);
    for (const [store, baris] of Object.entries(isi)) for (const b of baris) await db.simpan(store, b);
  }, { s: { nama, tes, per: { [tes]: { tanggal, target, lemah } }, _u: 1, ...setelan }, isi, bahasa });
  await pg.goto(alamat);
  await pg.locator('.menu').waitFor({ state: 'attached' });
}
/** Semua paket di folder soal dianggap tayang, untuk melihat draf dan paket uji. tambahan: { 'ibt/reading/x.json': paket }. */
export async function bukaDraf(pg, tambahan = {}) {
  const { jenisPaket, susunDaftar } = await import('./cek-soal.mjs');
  const paket = [...JSON.parse(susunDaftar()).paket, ...Object.entries(tambahan).map(([jalur, p]) => ({ id: p.id, tes: p.tes, bagian: p.bagian, jenis: jenisPaket(p), judul: p.judul, tingkat: p.tingkat, menit: p.menit, jalur }))];
  await pg.route('**/soal/daftar.json', (r) => r.fulfill({ json: { skema: 1, paket: paket.map((p) => ({ ...p, status: 'tayang' })) } }));
  for (const [jalur, p] of Object.entries(tambahan)) await pg.route(`**/soal/${jalur}`, (r) => r.fulfill({ json: p }));
}
/**
 * Buka layar dan ketuk langkahnya: "soal/x>.tombol.utama>Periksa" (tanpa spasi di sekitar ">", supaya pemilih "a > b" tetap utuh). Langkah berupa tulisan, atau pemilih CSS (#x, .y).
 * Awalan ? berarti dilewati bila tidak tampil, mis. tab yang hanya ada di HP.
 */
export async function bukaLayar(pg, alamat, tujuan, jeda = 350) {
  const [jalur, ...langkah] = tujuan.split(/(?<! )>(?! )/).map((x) => x.trim());
  if (pg.url() === `${alamat}#/${jalur}`) { await pg.goto(`${alamat}#/latihan`); await pg.waitForTimeout(jeda); } // alamat yang sama tidak membuka ulang layarnya
  await pg.goto(`${alamat}#/${jalur}`);
  await pg.waitForTimeout(jeda);
  for (const x of langkah) {
    const l = x.replace(/^\?/, '');
    const calon = /^[#.[]/.test(l) ? [pg.locator(l)] : [pg.locator('dialog, main').getByRole('button', { name: l }), pg.locator('dialog, main').getByRole('link', { name: l }), pg.locator('dialog, main').getByText(l)];
    let kena = false;
    for (const c of calon) { const y = c.filter({ visible: true }).first(); if (await y.count()) { await y.click(); kena = true; break; } }
    if (!kena && x === l) throw new Error(`"${l}" tidak ditemukan`);
    await pg.waitForTimeout(jeda);
  }
}
