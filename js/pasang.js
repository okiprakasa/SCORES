// Memasang SCORES sebagai aplikasi: lewat pemasangan bawaan browser bila tersedia, atau langkah tertulis (iPhone tidak menyediakan tombolnya).
import { ikon } from './ikon.js';
import { t } from './teks.js';
import { dialog, h } from './util.js';

let tawaran = null; // peristiwa beforeinstallprompt, hanya bisa dipakai sekali
let sudah = false; // baru saja dipasang dari halaman ini
const sembunyikan = () => { for (const el of document.querySelectorAll('[data-pasang]')) el.remove(); };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; });
addEventListener('appinstalled', () => { tawaran = null; sudah = true; sembunyikan(); });

export const terpasang = () => sudah || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** Langkah yang cocok untuk perangkat ini. iPad menyebut dirinya Macintosh, bedanya hanya layar sentuh. */
export function jenisPerangkat(ua = navigator.userAgent, sentuh = navigator.maxTouchPoints) {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && sentuh > 1)) return 'iphone';
  if (/Android/.test(ua)) return 'android';
  return /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua) ? 'safari' : 'laptop';
}
function pasang() {
  if (tawaran) { const x = tawaran; tawaran = null; x.prompt(); return; } // langsung dari ketukan
  const p = jenisPerangkat();
  dialog(t('pasang.judul'), [h('ol', { class: 'langkah' }, [1, 2, 3].map((n) => h('li', {}, h('span', {}, t(`pasang.${p}${n}`))))), h('p', { class: 'kecil redup' }, t(p === 'iphone' ? 'pasang.iphoneData' : 'pasang.sudahAda'))], [{ teks: t('pasang.mengerti'), nilai: true, utama: true }]);
}
/** Tombol pemasangan, atau null bila sudah dibuka sebagai aplikasi. */
export const tombolPasang = (kelas = '') => !terpasang() && h('button', { type: 'button', class: `tombol ${kelas}`, 'data-pasang': '', onclick: pasang }, ikon('unduh', 20), t('pasang.tombol'));
/** Kartu ajakan. tutup: tampilkan tombol untuk menyembunyikannya; ajakannya tetap ada di Setelan. */
export function kartuPasang({ tutup = false } = {}) {
  if (terpasang() || (tutup && localStorage.getItem('scores.pasangTutup'))) return null;
  const kartu = h('section', { class: 'kartu', 'data-pasang': '' }, h('div', { class: 'baris' }, h('img', { src: 'icons/ikon.svg', width: 40, height: 40, alt: '' }), h('h2', { class: 'tumbuh' }, t('pasang.judul'))), !tutup && h('p', {}, t('pasang.jelas')),
    h('div', { class: 'bungkus' }, tombolPasang(), tutup && h('button', { type: 'button', class: 'tombol polos', onclick: () => { localStorage.setItem('scores.pasangTutup', '1'); kartu.remove(); } }, t('pasang.nanti'))));
  return kartu;
}
