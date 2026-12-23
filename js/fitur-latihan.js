// Semua latihan untuk tes yang dipilih: per bagian, lalu per jenis tugas.
import { TES, bagianTes } from './format-tes.js';
import { db } from './db.js';
import { jalurTugas } from './hari.js';
import { butir, kepala, namaKe } from './komponen.js';
import { paketTes } from './konten.js';
import { tesKini } from './setelan.js';
import { t } from './teks.js';
import { h, tambah, tglPanjang } from './util.js';
import { bahasa } from './teks.js';

export async function tampil(isi, [bagian]) {
  const { tes } = tesKini();
  const paket = await paketTes(tes);
  if (!bagianTes(tes).includes(bagian)) {
    tambah(isi, h('div', { class: 'kepala' }, h('h1', {}, t('menu.latihan'))),
      butir({ href: '#/simulasi', bagian: 'simulasi', gambar: 'jam', judul: t('simulasi.judul'), ket: t('simulasi.ket') }),
      h('div', { class: 'daftar kisi' }, bagianTes(tes).map((b) => { const n = paket.filter((p) => p.bagian === b).length; return butir({ href: n ? `#/latihan/${b}` : `#/kemajuan/resmi`, bagian: b, judul: t(`bagian.${b}`), ket: n ? t('latihan.jumlah', { n }) : t('latihan.belumAda') }); })));
    return;
  }
  const kerja = (await db.semua('kerja')).filter((k) => k.paket);
  const milik = paket.filter((p) => p.bagian === bagian);
  tambah(isi, kepala(t(`bagian.${bagian}`), 'latihan'), TES[tes].bagian[bagian].aksenLain && h('p', { class: 'kecil redup' }, t('latihan.aksen'), ' ', h('a', { class: 'tautan', href: '#/kemajuan/resmi' }, t('kemajuan.resmi'))));
  const kartu = (p) => {
    const ke = p.ke ? `${namaKe(tes, p)} · ` : '';
    const lalu = kerja.filter((k) => k.paket === p.id && k.langkah !== 'kerangka').sort((a, b) => (a.tgl < b.tgl ? 1 : -1))[0];
    return butir({ href: `#/${jalurTugas({ ...p, paket: p.id })}`, bagian, judul: p.judul, ket: ke + (lalu ? t('latihan.terakhir', { tgl: tglPanjang(lalu.tgl, bahasa()) }) : `${t('umum.menit', { n: p.menit })} · ${t(`latihan.tingkat.${p.tingkat}`)}`), kanan: lalu?.dari ? `${lalu.benar}/${lalu.dari}` : '', selesai: !!lalu });
  };
  for (const jenis of new Set(milik.map((p) => p.jenis))) {
    const isiJenis = milik.filter((p) => p.jenis === jenis);
    if (!isiJenis.some((p) => p.ke)) { tambah(isi, h('section', { class: 'daftar' }, milik.some((p) => p.jenis !== jenis) && h('h2', {}, t(`jenis.${jenis}`)), h('div', { class: 'daftar kisi' }, isiJenis.map(kartu)))); continue; }
    const set = []; // paket yang bersama-sama menjadi satu bagian tes penuh ditampilkan satu kelompok
    isiJenis.forEach((p, i) => { if (!i || p.ke <= isiJenis[i - 1].ke) set.push([]); set.at(-1).push(p); });
    tambah(isi, set.map((s, i) => h('section', { class: 'daftar' }, h('h2', {}, t('latihan.set', { n: i + 1 })), h('div', { class: 'daftar kisi' }, s.map(kartu)))));
  }
}
