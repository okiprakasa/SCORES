// Potongan layar yang dipakai beberapa fitur.
import { buka } from './app.js';
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { bahasa, t } from './teks.js';
import { h } from './util.js';

export const lencana = (bagian, gambar = bagian) => h('span', { class: `lencana-bagian b-${bagian}` }, ikon(gambar));
/** Kepala layar dalam: tombol kembali dan judul. */
export const kepala = (judul, kembali) => h('div', { class: 'kepala' }, h('a', { class: 'bulat', href: `#/${kembali}`, 'aria-label': t('umum.kembali') }, ikon('kembali')), h('h1', {}, judul));
/** Tautan ke halaman dokumen ('privasi' atau 'ketentuan'), langsung ke bagian berbahasa menu. */
export const tautanDokumen = (nama, kelas) => h('a', { class: kelas, href: `${nama}.html${bahasa() === 'en' ? '#en' : ''}` }, t(`setelan.${nama}`));
/** Bilah atas saat mengerjakan soal. */
export const bilah = (judul, kembali, ...kanan) => h('div', { class: 'bilah' }, h('button', { class: 'bulat', 'aria-label': t('umum.simpanKeluar'), onclick: () => buka(kembali) }, ikon('tutup')), h('h1', { class: 'judul' }, judul), kanan);
export const butir = ({ href, bagian, gambar, judul, ket, kanan, selesai }) => h('a', { class: `butir ${selesai ? 'selesai' : ''}`, href }, h('span', { class: `lencana-bagian b-${bagian}` }, ikon(selesai ? 'centang' : gambar || bagian)), h('span', { class: 'tumbuh' }, h('strong', {}, judul), ket && h('span', { class: 'kecil redup' }, ket)), kanan && h('span', { class: 'kecil redup angka' }, kanan));
/** Sebutan paket yang menjadi satu bagian dari satu set: "Part A", "Bagian 2". */
export const namaKe = (tes, p) => TES[tes].bagian[p.bagian].nama?.[p.ke - 1] || t('latihan.ke', { n: p.ke });
/** Paragraf bahasa Inggris dari teks berpemisah baris kosong. */
export const paragraf = (teks) => String(teks).split(/\n{2,}/).map((p) => h('p', {}, p));
export const angkaSkor = (n, tes) => (n == null ? '–' : Number(n).toFixed(TES[tes].desimal));
/** Judul per hari: { "Hari ini": [...], "20 Desember 2026": [...] } tidak dibuat di sini supaya urutannya terjaga pemanggil. */
export const pilihanSatu = (label, isi, nilai, saatUbah) => h('fieldset', {}, h('legend', {}, label), h('div', { class: 'bungkus' }, isi.map(([v, teks]) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(v === nilai), onclick: (e) => { for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); saatUbah(v); } }, teks))));
