// Layar pembuka: sisa hari, hari beruntun, satu tombol Mulai, dan daftar tugas hari ini.
import { segarkan } from './app.js';
import { TES, bagianTes } from './format-tes.js';
import { hariIni, jalurTugas, namaTugas } from './hari.js';
import { ikon } from './ikon.js';
import { butir } from './komponen.js';
import { siapkanLuring } from './konten.js';
import { duniaBelajar } from './panggung.js';
import { kartuPasang } from './pasang.js';
import { lebihPanjang } from './rencana.js';
import { rayakan } from './raya.js';
import { setelan, tesKini, ubahSetelan, ubahTes } from './setelan.js';
import { bahasa, t } from './teks.js';
import { geser, h, tambah, tanggal } from './util.js';

const hariPendek = (tgl) => new Date(`${tgl}T12:00:00Z`).toLocaleDateString(bahasa() === 'en' ? 'en-GB' : 'id-ID', { weekday: 'short', timeZone: 'UTC' });

/** Perayaan sekali sehari, saat kembali ke sini setelah tugas terakhir selesai. */
function rayakanHari(beres) {
  if (!beres || localStorage.getItem('scores.raya') === tanggal()) return;
  localStorage.setItem('scores.raya', tanggal());
  rayakan();
}
function kartuFase({ fase, sisa }, tes) {
  if (fase === 'tes') return h('p', { class: 'catatan' }, t('hariIni.hariTes', { tes: TES[tes].nama }));
  if (fase === 'tenang') return h('p', { class: 'catatan' }, t('hariIni.tenang'));
  if (fase === 'simulasi') return h('p', { class: 'catatan' }, t('hariIni.simulasi', { n: sisa }));
  if (sisa !== null && sisa < 0) return h('div', { class: 'kartu' }, h('p', {}, t('hariIni.lewat', { tes: TES[tes].nama })), h('a', { class: 'tombol utama', href: '#/kemajuan/catat' }, t('hariIni.catatResmi')), h('a', { class: 'tombol', href: '#/setelan' }, t('hariIni.ubahTanggal')));
  return null;
}
export async function tampil(isi) {
  const { tes } = tesKini();
  const { latihan, rencana, tugas, menit, beruntun, hariBelajar, depan, saran, judul, kosong } = await hariIni();
  const berikut = tugas.find((x) => !x.selesai);
  const total = tugas.reduce((a, x) => a + x.menit, 0);
  const sudah = tugas.filter((x) => x.selesai).length;
  const hari = [...Array(7)].map((_, i) => geser(tanggal(), i - 6)).map((tgl) => ({ tgl, ada: hariBelajar.has(tgl), menit: menit[tgl] || 0 }));
  isi.classList.add('dua');
  tambah(isi,
    h('div', { class: 'kepala' }, h('h1', {}, t('hariIni.salam', { nama: setelan().nama })), beruntun > 0 && h('a', { class: 'label kuning', href: '#/kebiasaan' }, ikon('api', 18), t('hariIni.beruntun', { n: beruntun }))),
    h('div', { class: 'daftar' },
      h('section', { class: 'sorot' },
        h('div', { class: 'hitung' }, rencana.sisa > 0 ? [h('b', {}, String(rencana.sisa)), h('span', {}, t('hariIni.sisa', { tes: TES[tes].nama }))] : h('span', {}, h('strong', {}, TES[tes].nama), h('br'), rencana.sisa === null && h('a', { class: 'tautan', href: '#/setelan' }, t('hariIni.isiTanggal')))),
        duniaBelajar({ hari, jumlah: hariBelajar.size, bagian: bagianTes(tes), latihan }),
        berikut
          ? h('a', { class: 'tombol utama besar penuh', href: `#/${jalurTugas(berikut)}` }, ikon('putar'), sudah ? t('hariIni.lanjut') : t('hariIni.mulai'))
          : tugas.length > 0 && h('div', { class: 'baris' }, ikon('centang', 32), h('p', { class: 'tumbuh' }, h('strong', {}, t('hariIni.beres')), h('br'), t('hariIni.beresJelas')))),
      kartuFase(rencana, tes),
      kosong && h('p', { class: 'catatan' }, t('hariIni.pertama')),
      kartuPasang({ tutup: true })),
    h('div', { class: 'daftar' },
      tugas.length > 0 && h('div', { class: 'baris' }, h('h2', { class: 'tumbuh' }, t('hariIni.tugas')), h('span', { class: 'kecil redup angka' }, t('umum.menit', { n: total }))),
      lebihPanjang(rencana, setelan().menit) && h('p', { class: 'kecil redup' }, t('hariIni.panjang'), ' ', h('a', { href: '#/setelan' }, t('hariIni.aturPanjang'))),
      h('div', { class: 'daftar' }, tugas.map((x) => butir({ href: `#/${jalurTugas(x)}`, bagian: x.bagian || x.jenis, gambar: x.bagian || x.jenis, judul: namaTugas(t, x), ket: x.jenis === 'buku' ? t(`bagian.${x.bagian}`) : judul[x.paket] || '', kanan: t('umum.menit', { n: x.menit }), selesai: x.selesai }))),
      !berikut && tugas.length > 0 && h('a', { class: 'tombol', href: '#/latihan' }, t('hariIni.tambah')),
      saran && h('section', { class: 'kartu' }, h('h2', {}, t('hariIni.saran')), h('p', {}, t('hariIni.saranJelas', { bagian: saran.map((b) => t(`bagian.${b}`)).join(', ') })),
        h('div', { class: 'bungkus' }, h('button', { class: 'tombol utama', onclick: async () => { await ubahTes(tes, { lemah: saran }); segarkan(); } }, t('hariIni.pakaiSaran')), h('button', { class: 'tombol', onclick: async () => { await ubahSetelan({ saranDitolak: tanggal().slice(0, 7) }); segarkan(); } }, t('hariIni.tolakSaran')))),
      depan.some((r) => r.bagian) && h('section', { class: 'kartu' }, h('h2', {}, t('hariIni.depan')),
        h('ul', { class: 'depan' }, depan.map((r) => h('li', { class: r.bagian ? `b-${r.bagian}` : '' }, h('span', { class: 'kecil redup' }, hariPendek(r.hari)), r.bagian ? ikon(r.bagian) : ikon('kata'), h('span', { class: 'sembunyi' }, r.bagian ? t(`bagian.${r.bagian}`) : t('menu.kata'))))))));
  return { sesudah: () => { rayakanHari(tugas.length > 0 && !berikut); (window.requestIdleCallback || setTimeout)(() => siapkanLuring(tes).catch(() => {})); } };
}
