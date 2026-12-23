// Pewaktu yang hanya berjalan saat layar terlihat. Memakai selisih jam, jadi tidak meleset walaupun interval browser melambat.
import { h, jam } from './util.js';
import { t } from './teks.js';

/** batas: detik (0 = menghitung naik). awal: detik yang sudah terpakai. */
export function pewaktu({ batas = 0, awal = 0, saatHabis = () => {}, saatDetik = () => {}, selaluJalan = false }) {
  let jumlah = awal, sejak = null, habis = batas > 0 && awal >= batas, terakhir = -1;
  const el = h('span', { class: 'waktu', role: 'timer', 'aria-label': t('umum.sisaWaktu') });
  const kini = () => jumlah + (sejak === null ? 0 : (performance.now() - sejak) / 1000);
  const gambar = () => {
    const d = Math.floor(kini());
    if (d === terakhir) return;
    terakhir = d;
    const sisa = batas - d;
    el.textContent = batas ? (sisa >= 0 ? jam(sisa) : `+${jam(-sisa)}`) : jam(d);
    el.classList.toggle('sedikit', batas > 0 && sisa <= Math.min(60, batas * 0.2));
    saatDetik(d);
    if (batas && sisa <= 0 && !habis) { habis = true; saatHabis(); }
  };
  const jalan = () => { if (sejak === null) sejak = performance.now(); };
  const jeda = () => { jumlah = kini(); sejak = null; };
  const lihat = () => { if (selaluJalan) return; if (document.hidden) jeda(); else jalan(); };
  jalan(); gambar();
  const detak = setInterval(gambar, 250);
  document.addEventListener('visibilitychange', lihat);
  return { el, detik: () => Math.round(kini()), henti: () => { gambar(); jeda(); clearInterval(detak); document.removeEventListener('visibilitychange', lihat); return Math.round(jumlah); } };
}
