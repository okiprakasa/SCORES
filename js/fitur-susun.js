// TOEFL iBT Build a Sentence: menyusun potongan kata dengan ketukan, dinilai otomatis.
import { rayakan } from './raya.js';
import { buka } from './app.js';
import { catatKerja, catatSalah } from './catat.js';
import { ikon } from './ikon.js';
import { bilah } from './komponen.js';
import { bukaPaket } from './konten.js';
import { pewaktu } from './pewaktu.js';
import { tugas } from './format-tes.js';
import { tombolSimulasi } from './simulasi.js';
import { bahasa, dwi, t } from './teks.js';
import { ganti, h, tambah } from './util.js';

const rata = (s) => s.replace(/\s+/g, ' ').replace(/[.?!]$/, '').trim().toLowerCase();
export const susunanBenar = (soal, potongan) => soal.jawab.some((j) => rata(j) === rata(potongan.join(' ')));
const besarkan = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Satu soal menyusun kalimat. saatPeriksa(benar, jawab) boleh mengembalikan tombol lanjutan. */
export function soalSusun(s, saatPeriksa) {
  const badan = h('div', { class: 'daftar' });
  const tanda = s.jawab[0].slice(-1);
  let pilih = [], diperiksa = false;
  const baki = h('div', { class: 'baki', role: 'group', 'aria-label': t('susun.jawaban'), 'aria-live': 'polite' });
  const kumpulan = h('div', { class: 'bungkus', role: 'group', 'aria-label': t('susun.potongan') });
  const hasilnya = h('div', { role: 'status' });
  const aksi = h('div', { class: 'bungkus' });
  const gambar = () => {
    ganti(baki, pilih.length ? pilih.map((p, i) => h('button', { class: 'pil', disabled: diperiksa, onclick: () => { pilih = pilih.filter((_, j) => j !== i); gambar(); } }, i ? p : besarkan(p))) : h('span', { class: 'redup', lang: bahasa() }, t('susun.kosong')), pilih.length > 0 && h('span', { class: 'tanda-baca' }, tanda));
    ganti(kumpulan, s.potongan.map((p) => h('button', { class: 'pil', disabled: diperiksa || pilih.includes(p), onclick: () => { pilih = [...pilih, p]; gambar(); } }, p)));
    if (!diperiksa) ganti(aksi, h('button', { class: 'tombol utama', disabled: pilih.length < s.potongan.length - 1, onclick: periksa }, t('susun.periksa')), h('button', { class: 'tombol', disabled: !pilih.length, onclick: () => { pilih = []; gambar(); } }, t('susun.ulangi')));
  };
  const periksa = () => {
    diperiksa = true;
    const benar = susunanBenar(s, pilih);
    gambar();
    ganti(hasilnya, h('div', { class: `umpan ${benar ? 'baik' : 'buruk'}` }, h('p', {}, ikon(benar ? 'centang' : 'tutup', 20), h('strong', {}, t(benar ? 'umum.benar' : 'umum.belumTepat'))), !benar && h('p', { lang: 'en' }, s.jawab[0]), h('p', {}, dwi(s.bahas))));
    const lanjut = saatPeriksa(benar, `${besarkan(pilih.join(' '))}${tanda}`);
    ganti(aksi, lanjut);
    lanjut?.focus();
  };
  ganti(badan, h('p', { class: 'ucapan', lang: 'en' }, s.tanya), h('div', { lang: 'en', class: 'daftar' }, baki, kumpulan), hasilnya, aksi);
  gambar();
  return badan;
}

export async function tampil(isi, [idPaket]) {
  const paket = await bukaPaket(idPaket);
  const w = pewaktu({ batas: tugas('ibt', 'susun').menit * 60 });
  const hasil = [];
  const badan = h('div', { class: 'daftar' });
  let ke = 0;
  const kemajuan = h('span', { class: 'label angka' });

  const satu = () => {
    const s = paket.soal[ke];
    kemajuan.textContent = `${ke + 1}/${paket.soal.length}`;
    ganti(badan, soalSusun(s, (benar, jawab) => {
      hasil.push({ s, benar, jawab });
      if (!benar) catatSalah({ tes: 'ibt', bagian: 'writing', paket: idPaket, soal: s.id, jawab });
      return h('button', { class: 'tombol utama', onclick: () => { ke++; if (ke < paket.soal.length) satu(); else tutup(); } }, t(ke + 1 < paket.soal.length ? 'umum.berikutnya' : 'umum.lihatHasil'));
    }));
  };
  const tutup = async () => {
    const benar = hasil.filter((x) => x.benar).length;
    const detik = w.henti();
    await catatKerja({ tes: 'ibt', bagian: 'writing', jenis: 'susun', paket: idPaket, detik, benar, dari: hasil.length });
    const lanjut = await tombolSimulasi();
    if (!lanjut) rayakan();
    kemajuan.textContent = '';
    w.el.hidden = true;
    ganti(badan, h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, `${benar}/${hasil.length}`), h('span', {}, t('susun.hasil'))), h('p', {}, t(benar === hasil.length ? 'susun.semuaBenar' : 'susun.adaSalah'))),
      hasil.filter((x) => !x.benar).map((x) => h('section', { class: 'kartu' }, h('p', { class: 'redup', lang: 'en' }, x.s.tanya), h('p', { lang: 'en' }, h('s', {}, x.jawab)), h('p', { lang: 'en' }, h('strong', {}, x.s.jawab[0])), h('p', {}, dwi(x.s.bahas)))),
      lanjut, h('button', { class: `tombol ${lanjut ? '' : 'utama'}`, onclick: () => buka('hari-ini') }, t('umum.kembaliHariIni')));
    scrollTo(0, 0);
  };
  tambah(isi, bilah(paket.judul, 'hari-ini', kemajuan, w.el), h('p', { class: 'redup' }, t('susun.petunjuk')), badan);
  satu();
  return { fokus: true, bersih: () => { w.henti(); } };
}
