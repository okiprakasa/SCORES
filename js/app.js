// Titik masuk: menu, perpindahan layar (#/menu/bagian/id), dan pembaruan versi.
import { ikon } from './ikon.js';
import { muatSetelan, setelan } from './setelan.js';
import { setBahasa, bahasa, t } from './teks.js';
import { $, ganti, h, tambah } from './util.js';
import './pasang.js'; // tawaran pemasangan browser datang sekali, segera setelah halaman dibuka
import * as sync from './sync.js';

export const APP_VERSION = '1.6.0';
const MENU = [['hariIni', 'hari-ini'], ['latihan', 'latihan'], ['kata', 'kata'], ['kemajuan', 'kemajuan'], ['setelan', 'setelan']];
/** Layar di luar menu bawah dan menu yang disorot saat layar itu terbuka. */
const LAIN = { mulai: 'hari-ini', tulis: 'latihan', susun: 'latihan', bicara: 'latihan', soal: 'latihan', ulang: 'latihan', simulasi: 'latihan', nilai: 'latihan', kebiasaan: 'kemajuan' };

let bersih = null; // penutup layar yang sedang tampil: menyimpan dan menghentikan pewaktu
let urut = 0;
let jalurLalu = null; // layar yang sama digambar ulang (mis. setelah sinkron) tanpa gerakan masuk
export const buka = (jalur, { ganti: gantikan = false } = {}) => { if (location.hash === `#/${jalur}`) tampil(); /* alamatnya sudah itu, mis. isian awal di #/hari-ini: tidak ada hashchange */ else if (gantikan) location.replace(`#/${jalur}`); else location.hash = `#/${jalur}`; };
export const mundur = (cadangan) => (history.length > 1 && document.referrer === '' && urut > 1 ? history.back() : buka(cadangan));

/** Logo dan nama aplikasi: di atas layar menu utama (HP) dan di atas menu samping (laptop). CSS memilih salah satu. */
const merek = () => h('a', { class: 'merek', href: '#/hari-ini' }, h('img', { src: 'icons/ikon.svg', width: 30, height: 30, alt: '' }), h('strong', {}, 'SCORES'));
function gambarMenu(aktif) {
  return h('nav', { class: 'menu', 'aria-label': t('umum.menu') }, merek(), MENU.map(([kunci, jalur]) => h('a', { href: `#/${jalur}`, 'aria-current': jalur === aktif ? 'page' : null }, ikon(kunci), h('span', {}, t(`menu.${kunci}`)))));
}
async function tampil() {
  const ini = ++urut;
  let nama = '', arg = [];
  try { [nama, ...arg] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); } catch { /* alamat rusak: buka Hari Ini */ }
  if (nama === 'kebiasaan' && arg[0]) localStorage.setItem('scores.undangan', arg[0]); // tetap ada setelah isian awal dan login
  let kunci;
  try { kunci = await sync.terkunci(); } catch (e) { gagal(e, 'galat.simpanan'); return; }
  if (ini !== urut) return;
  if (kunci) { nama = kunci === 'dicabut' ? 'setelan' : 'mulai'; arg = []; } // Setelan versi terkunci: hanya data sendiri
  else if (!setelan().tes && !['mulai', 'setelan'].includes(nama)) nama = 'mulai';
  if (!MENU.some(([, j]) => j === nama) && !LAIN[nama]) nama = 'hari-ini';
  const tutup = bersih;
  bersih = null;
  await tutup?.();
  try {
    const modul = await import(`./fitur-${nama}.js`);
    if (ini !== urut) return;
    const isi = h('main', { class: 'isi', tabindex: '-1' });
    const hasil = (await modul.tampil(isi, arg)) || {};
    if (ini !== urut) { hasil.bersih?.(); return; }
    bersih = hasil.bersih;
    document.body.classList.toggle('fokus', !!hasil.fokus || nama === 'mulai');
    if (jalurLalu !== null && jalurLalu !== location.hash && !document.body.classList.contains('fokus')) { isi.classList.add('datang'); setTimeout(() => isi.classList.remove('datang'), 320); } // dilepas, supaya isi yang diganti nanti tidak ikut bergerak
    jalurLalu = location.hash;
    ganti($('#app'), !LAIN[nama] && !arg.length && h('header', { class: 'merek-atas' }, merek()), isi, gambarMenu(LAIN[nama] || nama));
    document.title = `${$('h1', isi)?.textContent || t('menu.hariIni')} · SCORES`;
    window.scrollTo(0, 0);
    hasil.sesudah?.();
  } catch (e) { gagal(e, 'galat.layar', gambarMenu(LAIN[nama] || nama)); }
}
function gagal(e, pesan, menu = '') {
  console.error(e);
  ganti($('#app'), h('main', { class: 'isi' }, h('h1', {}, t('galat.judul')), h('p', {}, t(pesan)), h('button', { class: 'tombol utama', onclick: () => location.reload() }, t('galat.muatUlang'))), menu);
}
export const segarkan = tampil;

async function pasangSw() {
  if (!('serviceWorker' in navigator)) return;
  const r = await navigator.serviceWorker.register('./sw.js').catch(() => null);
  if (!r) return;
  const tawarkan = (sw) => {
    if (!navigator.serviceWorker.controller || $('#baru')) return;
    tambah(document.body, h('div', { id: 'baru', class: 'kartu baris pembaruan' }, h('span', { class: 'tumbuh' }, t('umum.versiBaru')), h('button', { class: 'tombol utama', onclick: () => sw.postMessage('pakaiBaru') }, t('umum.perbarui'))));
  };
  if (r.waiting) tawarkan(r.waiting);
  r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', (e) => { if (e.target.state === 'installed') tawarkan(e.target); }));
  let muat = !navigator.serviceWorker.controller; // pemasangan pertama tidak perlu memuat ulang
  navigator.serviceWorker.addEventListener('controllerchange', async () => { if (muat) { muat = false; return; } muat = true; await bersih?.(); location.reload(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
}

// Tanpa await di tingkat atas: layar mengimpor berkas ini, jadi keduanya akan saling tunggu dan layar tetap kosong.
(async () => {
  setBahasa(bahasa());
  try { await muatSetelan(); } catch (e) { gagal(e, 'galat.simpanan'); return; }
  addEventListener('hashchange', tampil);
  await tampil();
  sync.mulai({ berubah: (paksa) => { if (paksa || !document.body.classList.contains('fokus')) tampil(); } });
  pasangSw();
})();
