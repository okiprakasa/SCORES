// Simulasi: satu bagian penuh atau seluruh tes, dengan urutan dan waktu seperti aslinya. Alamat: #/simulasi.
import { buka, segarkan } from './app.js';
import { db } from './db.js';
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { angkaSkor, butir, kepala } from './komponen.js';
import { paketTes } from './konten.js';
import { skorAkhir, skorLangkah } from './konversi.js';
import { tesKini } from './setelan.js';
import { akhiriSimulasi, mulaiSimulasi, pilihanSimulasi, simulasiKini } from './simulasi.js';
import { t } from './teks.js';
import { dialog, h, tambah } from './util.js';

const lama = (menit) => (menit >= 60 ? t(menit % 60 ? 'simulasi.jam' : 'simulasi.jamBulat', { j: Math.floor(menit / 60), m: menit % 60 }) : t('umum.menit', { n: menit }));
const jumlah = (langkah) => langkah.reduce((a, x) => a + x.menit, 0);
const nama = (x) => (x.jenis === 'latihan' ? t(`bagian.${x.bagian}`) : `${t(`bagian.${x.bagian}`)}: ${t(`jenis.${x.jenis}`)}`);

export async function tampil(isi) {
  const { tes } = tesKini(), kini = await simulasiKini();
  tambah(isi, kepala(t('simulasi.judul'), 'latihan'));
  if (kini?.tes === tes) { await berjalan(isi, kini); return; }
  const kerja = (await db.semua('kerja')).filter((k) => k.tes === tes);
  const bagian = pilihanSimulasi(tes, await paketTes(tes), kerja), siap = bagian.filter((b) => b.langkah);
  const semua = siap.flatMap((b) => b.langkah);
  const mulai = async (langkah, penuh) => { await mulaiSimulasi(tes, langkah, penuh); buka(langkah[0].jalur); };
  tambah(isi,
    siap.length === bagian.length && h('section', { class: 'sorot' }, h('h2', {}, t('simulasi.penuh', { tes: TES[tes].nama })), h('p', {}, t('simulasi.penuhJelas', { lama: lama(jumlah(semua)) })), h('button', { class: 'tombol utama besar', onclick: () => mulai(semua, true) }, ikon('putar'), t('simulasi.mulaiPenuh'))),
    h('h2', {}, t('simulasi.satuBagian')),
    h('div', { class: 'daftar kisi' }, bagian.map((b) => (b.langkah
      ? h('button', { class: 'butir', onclick: () => mulai(b.langkah, false) }, h('span', { class: `lencana-bagian b-${b.bagian}` }, ikon(b.bagian)), h('span', { class: 'tumbuh' }, h('strong', {}, t(`bagian.${b.bagian}`)), h('span', { class: 'kecil redup' }, lama(jumlah(b.langkah)))))
      : h('div', { class: 'butir' }, h('span', { class: `lencana-bagian b-${b.bagian}` }, ikon(b.bagian)), h('span', { class: 'tumbuh' }, h('strong', {}, t(`bagian.${b.bagian}`)), h('span', { class: 'kecil redup' }, t('simulasi.belumAda'))))))),
    h('p', { class: 'kecil redup' }, t('simulasi.saran')));
}

async function berjalan(isi, s) {
  const penilaian = await db.semua('skor'), berikut = s.langkah.find((x) => !x.selesai);
  /** Skor satu langkah: dari pengerjaannya, atau penilaian terakhir untuk tulisan dan rekamannya. */
  const nilai = (x) => {
    if (!x.selesai) return {};
    const n = x.ref ? penilaian.filter((k) => k.ref === x.ref).reduce((a, k) => (!a || k._u > a._u ? k : a), null) : null;
    return { skor: x.skor ?? n?.skor ?? null, tugas: n?.rinci?.Tugas ?? null };
  };
  if (berikut) tambah(isi, h('section', { class: 'sorot' }, h('h2', {}, t(berikut === s.langkah[0] ? 'simulasi.siap' : 'simulasi.berikutnya')), h('p', {}, nama(berikut), ` · ${lama(berikut.menit)}`), h('a', { class: 'tombol utama besar', href: `#/${berikut.jalur}` }, ikon('putar'), t('simulasi.mulaiBagian'))));
  else tambah(isi, ringkasan(s, nilai));
  tambah(isi, h('div', { class: 'daftar' }, s.langkah.map((x) => {
    const { skor } = nilai(x), nilaiNanti = x.selesai && x.ref && skor === null;
    return butir({ href: x.selesai ? (x.ref ? `#/nilai/${x.bagian === 'writing' ? 'tulisan' : 'bicara'}/${x.ref}` : '#/simulasi') : `#/${x.jalur}`, bagian: x.bagian, judul: nama(x), ket: nilaiNanti ? t('simulasi.mintaNilai') : lama(x.menit), kanan: skor != null ? angkaSkor(skor, s.tes) : x.selesai && x.dari ? `${x.benar}/${x.dari}` : null, selesai: x.selesai });
  })), h('button', { class: 'tombol', onclick: async () => { if (!berikut || await dialog(t('simulasi.akhiriJudul'), t('simulasi.akhiriJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('simulasi.akhiri'), nilai: true, bahaya: true }])) { await akhiriSimulasi(); segarkan(); } } }, t(berikut ? 'simulasi.akhiri' : 'simulasi.tutup')));
}
/** Skor per bagian setelah semua langkah selesai. Skor akhir hanya bila keempat bagian sudah punya skor. */
function ringkasan(s, nilai) {
  const perBagian = {};
  for (const b of new Set(s.langkah.map((x) => x.bagian))) {
    const n = skorLangkah(s.langkah.filter((x) => x.bagian === b).map((x) => ({ ...x, ...nilai(x) })));
    if (n !== null) perBagian[b] = n;
  }
  const lengkap = TES[s.tes].urutan.every((b) => perBagian[b] != null);
  return h('section', { class: 'sorot' }, h('h2', {}, t('simulasi.selesai')), lengkap && h('div', { class: 'hitung' }, h('b', {}, angkaSkor(skorAkhir(s.tes, perBagian), s.tes)), h('span', {}, t('simulasi.perkiraanAkhir'))),
    Object.keys(perBagian).length > 0 && h('ul', { class: 'daftar-skor' }, Object.entries(perBagian).map(([b, n]) => h('li', {}, t(`bagian.${b}`), ': ', h('strong', {}, angkaSkor(n, s.tes))))), h('p', {}, t(lengkap ? 'simulasi.perkiraanJelas' : 'simulasi.belumLengkap')));
}
