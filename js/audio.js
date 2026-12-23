// Audio paket soal: unduhan untuk dipakai tanpa internet, dan pemutarnya. Audio luring diputar dari Blob karena Safari meminta potongan berkas.
import { ikon } from './ikon.js';
import { t } from './teks.js';
import { ganti, h, jam, tambah } from './util.js';

const CACHE = 'scores-audio';
const LAJU = [0.8, 1, 1.2];
/** Letak MP3 satu teks. Paket gabungan (simulasi) menunjuk paket asalnya. ?v= dari naskahnya, supaya audio yang diperbaiki tidak tertutup salinan lama. */
const alamat = (paket, x) => new URL(`../audio/${x.asal?.paket || paket.id}/${x.asal?.p || x.p}.mp3?v=${(x.asal ? x.asal.sidik : paket.audio?.sidik) || 0}`, import.meta.url);
const kunci = (paket, x) => { const u = alamat(paket, x); return u.pathname + u.search; };
const gudang = async () => (globalThis.caches ? caches.open(CACHE) : null);

export async function tersimpan(paket) {
  const g = await gudang().catch(() => null);
  if (!g) return false;
  for (const x of paket.teks) if (!(await g.match(kunci(paket, x)))) return false;
  return true;
}
/** Unduh seluruh audio paket. saatMaju(0..1). */
export async function unduh(paket, saatMaju = () => {}) {
  const g = await gudang();
  if (!g) throw new Error('cache tidak tersedia');
  for (const [i, x] of paket.teks.entries()) {
    const k = kunci(paket, x);
    if (!(await g.match(k))) {
      const r = await fetch(k);
      if (!r.ok) throw new Error(`audio ${r.status}`);
      await g.delete(k, { ignoreSearch: true }); // versi lamanya
      await g.put(k, r);
    }
    saatMaju((i + 1) / paket.teks.length);
  }
}
/** Sumber tiap teks: Blob bila sudah diunduh, selain itu alamat aslinya. { url(x), lepas() }. */
export async function siapkanSumber(paket) {
  const g = await gudang().catch(() => null), blob = new Map();
  for (const x of paket.teks) {
    const r = await g?.match(kunci(paket, x)) || (!navigator.onLine && await g?.match(kunci(paket, x), { ignoreSearch: true }));
    if (r) blob.set(x.p, URL.createObjectURL(await r.blob()));
  }
  return { url: (x) => blob.get(x.p) || alamat(paket, x).href, lepas: () => blob.forEach((u) => URL.revokeObjectURL(u)) };
}
export async function ukuranAudio() {
  const g = await gudang().catch(() => null);
  let byte = 0, paket = new Set();
  for (const k of (await g?.keys()) || []) { byte += (await (await g.match(k)).blob()).size; paket.add(new URL(k.url).pathname.split('/').at(-2)); }
  return { byte, paket: paket.size };
}
export const hapusAudio = () => globalThis.caches?.delete(CACHE);

/** Baris naskah yang memuat kutipan, sebagai potongan waktu: dari satu giliran sebelumnya sampai barisnya selesai. */
export function potonganBukti(x, bukti, sebelum = 1) {
  const baris = x.isi.split('\n');
  const i = baris.findIndex((b) => b.includes(bukti.kutip));
  if (i < 0 || !x.waktu) return null;
  let awal = i;
  for (let n = sebelum; n > 0 && awal > 0 && !baris[awal - 1].startsWith('('); n--) awal--;
  return { dari: x.waktu[awal], sampai: x.waktu[i + 1] ?? x.detik };
}
/** Naskah yang enak dibaca: tanpa penanda jeda. */
export const naskah = (isi) => isi.split('\n').filter((b) => !/^\(jeda /.test(b)).join('\n');

/**
 * Satu pemutar untuk satu sesi latihan. Elemen audionya tetap sama, supaya audio berikutnya boleh mulai sendiri di iPhone.
 * sekali: seperti di tes, tanpa jeda dan tanpa mengulang. putar() pertama harus langsung dari ketukan.
 */
export function pemutar({ sekali = false, saatSelesai = () => {}, saatMaju = () => {} }) {
  const A = new Audio();
  A.preload = 'auto';
  let kini = null, batas = null, laju = 1;
  let rusak = false; // pemuatan gagal. A.paused tetap false, jadi tidak bisa dipakai sebagai tanda
  let tuju = null; // posisi yang menunggu audionya termuat
  const el = h('section', { class: 'pemutar', 'aria-label': t('audio.judul') });
  const garis = h('input', { type: 'range', min: 0, step: 0.1, 'aria-label': t('audio.posisi'), oninput: () => { batas = null; kini.selesai = false; lompat(kini.dari + +garis.value); gambar(); } });
  const waktu = h('span', { class: 'angka kecil redup' });
  const ket = h('p', { class: 'kecil', role: 'status' });
  const tombol = h('button', { type: 'button', class: 'bulat putar' });
  const panjang = () => kini.sampai - kini.dari;
  const letak = () => Math.min(Math.max((tuju ?? A.currentTime) - kini.dari, 0), panjang());
  const lompat = (d) => { if (A.readyState >= 1) { tuju = null; A.currentTime = d; } else tuju = d; };
  const gambar = () => {
    if (!kini) return;
    const n = kini.selesai && sekali ? panjang() : letak();
    garis.max = panjang(); garis.value = n;
    garis.style.setProperty('--maju', `${(100 * n) / panjang()}%`);
    waktu.textContent = `${jam(n)} / ${jam(panjang())}`;
    const main = !A.paused && !rusak;
    ganti(tombol, ikon(main && !sekali ? 'jeda' : 'putar'));
    tombol.setAttribute('aria-label', t(main && !sekali ? 'audio.jeda' : 'audio.putar'));
    tombol.disabled = sekali && (main || kini.selesai);
    if (sekali && !rusak) ket.textContent = t(kini.selesai ? 'audio.selesai' : main ? 'audio.berjalan' : kini.posisi > 0 ? 'audio.lanjutkan' : 'audio.sekali');
  };
  const gagal = () => { rusak = true; gambar(); ket.textContent = t(navigator.onLine ? 'audio.gagal' : 'audio.luring'); tombol.disabled = false; };
  const usai = () => {
    if (!kini) return;
    A.pause();
    const potongan = batas !== null && batas < kini.sampai - 0.3;
    batas = null;
    if (!potongan) { kini.selesai = true; kini.posisi = panjang(); saatMaju(kini); }
    gambar();
    if (!potongan) saatSelesai(kini);
  };
  A.addEventListener('timeupdate', () => {
    if (!kini || rusak || tuju !== null || A.readyState < 1) return; // memuat ulang mengirim posisi 0 yang bukan posisi pengguna
    if (A.currentTime >= (batas ?? kini.sampai) && !A.paused && (batas !== null || kini.sampai < kini.detik)) { usai(); return; }
    if (!kini.selesai) { kini.posisi = letak(); saatMaju(kini); }
    gambar();
  });
  A.addEventListener('loadedmetadata', () => { if (tuju !== null) lompat(tuju); });
  for (const x of ['play', 'pause', 'loadedmetadata']) A.addEventListener(x, gambar);
  A.addEventListener('ended', usai);
  A.addEventListener('error', () => { if (kini && A.src) gagal(); });
  /** dari dan sampai membatasi pemutaran ke satu potongan (Dengar buktinya). */
  const putar = (dari = null, sampai = null) => {
    if (!kini) return Promise.resolve();
    batas = sampai;
    const ke = dari ?? (kini.selesai && letak() >= panjang() - 0.5 ? kini.dari : rusak ? kini.dari + kini.posisi : null);
    if (dari === null) kini.selesai = false;
    if (rusak) { rusak = false; A.load(); }
    if (ke !== null) lompat(ke);
    if (!sekali) ket.textContent = '';
    A.playbackRate = laju;
    return A.play().then(gambar, (e) => { if (e.name === 'NotAllowedError') { ket.textContent = t('audio.ketuk'); tombol.disabled = false; } else if (e.name !== 'AbortError') gagal(); });
  };
  tombol.addEventListener('click', () => { if (A.paused || rusak) putar(); else if (!sekali) A.pause(); });
  const geser = (n) => { batas = null; kini.selesai = false; lompat(kini.dari + Math.min(Math.max(letak() + n, 0), panjang())); };
  const kecepatan = h('button', { type: 'button', class: 'tombol polos kecil-tombol angka', 'aria-label': t('audio.laju'), onclick: () => { laju = LAJU[(LAJU.indexOf(laju) + 1) % LAJU.length]; A.playbackRate = laju; kecepatan.textContent = `${String(laju).replace('.', ',')}×`; } }, '1×');
  if (sekali) garis.disabled = true;
  tambah(el, h('div', { class: 'baris' }, !sekali && h('button', { type: 'button', class: 'bulat', 'aria-label': t('audio.mundur'), onclick: () => geser(-5) }, ikon('mundur')), tombol, garis, waktu, !sekali && kecepatan), ket);
  return {
    el, putar, gambar,
    jeda: () => A.pause(),
    berjalan: () => !A.paused && !rusak,
    get kunci() { return kini?.kunci; },
    get selesai() { return !!kini?.selesai; },
    /** x: { kunci, url, detik, posisi, selesai, dari, sampai }. Tidak memulai pemutaran. */
    muat: (x) => { A.pause(); batas = null; kini = { posisi: 0, selesai: false, dari: 0, sampai: x.detik, ...x }; rusak = false; ket.textContent = ''; A.src = kini.url; tuju = kini.dari + kini.posisi || null; gambar(); },
    lepas: () => { kini = null; A.pause(); A.removeAttribute('src'); A.load(); },
  };
}
