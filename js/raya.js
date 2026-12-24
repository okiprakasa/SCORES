// Perayaan singkat setelah latihan selesai: kertas warna berputar 3D, 1,4 detik, tidak menghalangi ketukan. Tidak dipakai saat mengerjakan tes.
import { simulasiKini } from './simulasi.js';
import { h, tambah } from './util.js';

const LAMA = 1400, WARNA = ['#FFC629', '#7FB6FF', '#7DD787', '#FFA270', '#FF8DBB', '#C3AEFF'];
/** Setelah satu latihan selesai. Di antara bagian simulasi tetap tenang. */
export const rayakanLatihan = async () => { if (!(await simulasiKini())) rayakan(); };
export function rayakan() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.raya')) return;
  const lebar = innerWidth, tinggi = innerHeight, d = Math.min(2, devicePixelRatio || 1);
  const kanvas = h('canvas', { class: 'raya', 'aria-hidden': 'true', width: lebar * d, height: tinggi * d });
  const g = kanvas.getContext('2d'), acak = (a, b) => a + Math.random() * (b - a);
  const kertas = Array.from({ length: 70 }, (_, i) => ({ kiri: i % 2, vx: acak(0.15, 1) * lebar * 0.75, vy: -acak(0.55, 1.25) * tinggi, putar: acak(0, 6), laju: acak(5, 14), miring: acak(0, 6), w: acak(7, 12), t: acak(9, 16), warna: WARNA[i % WARNA.length] }));
  tambah(document.body, kanvas);
  let mulai = 0;
  const gambar = (kini) => {
    mulai ||= kini;
    const s = (kini - mulai) / 1000;
    if (s * 1000 >= LAMA) { kanvas.remove(); return; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, kanvas.width, kanvas.height);
    g.globalAlpha = Math.min(1, (LAMA / 1000 - s) * 3);
    for (const k of kertas) {
      const x = k.kiri ? k.vx * s : lebar - k.vx * s, y = tinggi * 0.75 + k.vy * s + tinggi * 0.95 * s * s;
      const balik = Math.cos(k.putar + k.laju * s), a = k.miring + s * 2; // lembaran yang membalik tampak menipis lalu melebar
      g.setTransform(d * Math.cos(a), d * Math.sin(a), -d * Math.sin(a) * balik, d * Math.cos(a) * balik, x * d, y * d);
      g.fillStyle = k.warna; g.fillRect(-k.w / 2, -k.t / 2, k.w, k.t);
      if (balik < 0) { g.fillStyle = 'rgb(0 0 0 / .22)'; g.fillRect(-k.w / 2, -k.t / 2, k.w, k.t); }
    }
    requestAnimationFrame(gambar);
  };
  requestAnimationFrame(gambar);
}
