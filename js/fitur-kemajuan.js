// Kemajuan: grafik skor per bagian, penghitung target, catat skor, latihan resmi, dan arsip tulisan serta rekaman.
import { buka, segarkan } from './app.js';
import { catatKerja, catatSkor } from './catat.js';
import { db } from './db.js';
import { TES, bagianTes, keluarga } from './format-tes.js';
import { contohTanda, grafikSkor } from './grafik.js';
import { ikon } from './ikon.js';
import { angkaSkor, butir, kepala, pilihanSatu } from './komponen.js';
import { cefr, kombinasiTarget, skorAkhir, skorBagian, skorLama } from './konversi.js';
import { tesKini } from './setelan.js';
import { tersedia } from './sync.js';
import { BUKU, RESMI } from './tautan.js';
import { bahasa, t } from './teks.js';
import { dialog, ganti, h, kabar, tambah, tanggal, tglPanjang } from './util.js';
import { pilihanTarget } from './fitur-mulai.js';

const SUMBER = ['resmi', 'buku', 'scores', 'chatbot'];
const rentang = (tes, b) => { const k = TES[tes].bagian[b].skala, s = TES[tes].skala; return k ? [k[0], k[1], 1] : [s.min, s.max, s.langkah]; };
const pilihanSkor = (tes, b, kini) => { const [a, z, l] = rentang(tes, b); const isi = []; for (let n = z; n >= a; n -= l) isi.push(h('option', { value: String(n), selected: n === kini }, angkaSkor(n, tes))); return isi; };
/** Perkiraan terkini satu bagian: rata-rata tiga skor terakhir, dibulatkan ke bawah menurut langkah skalanya. */
export function kiniBagian(skor, tes, b) {
  const n = skor.filter((s) => s.tes === tes && s.bagian === b).sort((x, y) => (x.tgl < y.tgl ? 1 : x.tgl > y.tgl ? -1 : y._u - x._u)).slice(0, 3).map((s) => s.skor);
  if (!n.length) return null;
  const { langkah } = TES[tes].skala;
  return Math.floor(n.reduce((a, c) => a + c, 0) / n.length / langkah + 1e-9) * langkah;
}
const sumberTeks = (s) => (s.sumber === 'chatbot' ? (s.chatbot && s.chatbot !== 'lain' ? s.chatbot : t('kemajuan.sumber.chatbot')) : t(`kemajuan.sumber.${s.sumber}`));

async function ringkasan(isi) {
  const { tes, target } = tesKini();
  const semua = (await db.semua('skor')).filter((s) => s.tes === tes);
  const kini = Object.fromEntries(bagianTes(tes).map((b) => [b, kiniBagian(semua, tes, b)]));
  const akhir = skorAkhir(tes, kini);
  const targetBagian = kombinasiTarget(tes, target, tesKini().lemah).at(-1) || {};
  tambah(isi, h('div', { class: 'kepala' }, h('h1', {}, t('menu.kemajuan'))),
    h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, akhir == null ? '–' : angkaSkor(akhir, tes)), h('span', {}, t(akhir == null ? 'kemajuan.belumLengkap' : 'kemajuan.perkiraan'), target ? [h('br'), `${t('kemajuan.target')} ${angkaSkor(target, tes)}`] : ''))),
    h('div', { class: 'daftar kisi' },
      butir({ href: '#/kemajuan/catat', bagian: 'kata', gambar: 'tambah', judul: t('kemajuan.catat'), ket: t('kemajuan.catatJelas') }),
      butir({ href: '#/kemajuan/target', bagian: 'kata', gambar: 'bendera', judul: t('kemajuan.hitung'), ket: t('kemajuan.hitungJelas') }),
      butir({ href: '#/kebiasaan', bagian: 'kata', gambar: 'api', judul: t('kebiasaan.judul'), ket: t(tersedia() ? 'kebiasaan.ketKelompok' : 'kebiasaan.ket') }),
      butir({ href: '#/kemajuan/arsip', bagian: 'kata', gambar: 'writing', judul: t('kemajuan.arsip'), ket: t('kemajuan.arsipJelas') }),
      butir({ href: '#/kemajuan/resmi', bagian: 'kata', gambar: 'tautan', judul: t('kemajuan.resmi'), ket: t('kemajuan.resmiJelas') })));
  const ada = SUMBER.filter((s) => semua.some((x) => x.sumber === s));
  if (ada.length) tambah(isi, h('ul', { class: 'legenda' }, ada.map((s) => h('li', {}, contohTanda(s), t(`kemajuan.sumber.${s}`)))));
  tambah(isi, h('div', { class: 'daftar kisi' }, bagianTes(tes).map((b) => {
    const skor = semua.filter((s) => s.bagian === b).sort((x, y) => (x.tgl < y.tgl ? 1 : -1));
    return h('section', { class: `kartu b-${b}` }, h('div', { class: 'baris' }, ikon(b), h('h2', { class: 'tumbuh nama-bagian' }, t(`bagian.${b}`)), h('strong', { class: 'angka' }, angkaSkor(kini[b], tes))),
      skor.length ? [grafikSkor({ skor, target: targetBagian[b], skala: rentang(tes, b), nama: t(`bagian.${b}`) }),
        h('details', {}, h('summary', {}, t('kemajuan.daftar', { n: skor.length })), h('ul', { class: 'daftar-skor' }, skor.map((s) => h('li', { class: 'baris' }, contohTanda(s.sumber), h('span', { class: 'tumbuh kecil' }, `${tglPanjang(s.tgl, bahasa())} · ${sumberTeks(s)}${s.ket ? ` · ${s.ket}` : ''}`), h('strong', { class: 'angka' }, `${angkaSkor(s.skor, tes)}${s.pasti === false || s.sumber === 'chatbot' ? '*' : ''}`), h('button', { class: 'bulat', 'aria-label': t('kemajuan.hapusSkor'), onclick: async () => { if (await dialog(t('kemajuan.hapusSkor'), t('kemajuan.hapusSkorJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('kemajuan.hapusSkor'), nilai: true, bahaya: true }])) { await db.hapus('skor', s.id); segarkan(); } } }, ikon('hapus', 20)))),
          skor.some((s) => s.pasti === false || s.sumber === 'chatbot') && h('li', { class: 'kecil redup' }, t('kemajuan.bintang'))))]
        : h('p', { class: 'redup' }, t('kemajuan.belumAda')));
  })));
}

async function hitungTarget(isi) {
  const { tes, target, lemah } = tesKini();
  const semua = (await db.semua('skor')).filter((s) => s.tes === tes);
  const bagian = bagianTes(tes);
  const wadah = h('div', { class: 'daftar' });
  const pilih = h('select', { id: 'tgt', onchange: () => gambar() }, pilihanTarget(tes, target));
  const coba = Object.fromEntries(bagian.map((b) => [b, kiniBagian(semua, tes, b)]));
  const hasil = h('p', { class: 'catatan', role: 'status' });
  const hitung = () => {
    const n = skorAkhir(tes, coba), tuju = +pilih.value;
    if (n == null) { hasil.textContent = t('hitung.isiSemua'); return; }
    const tingkat = cefr(tes, n), lama = TES[tes].skalaLama ? skorLama(n) : null;
    hasil.textContent = `${t('hitung.hasil', { n: angkaSkor(n, tes) })}${tingkat ? ` (CEFR ${tingkat})` : ''}${lama ? ` ${t('hitung.lama', { n: lama })}` : ''}. ${t(n >= tuju ? 'hitung.tercapai' : 'hitung.belum', { n: angkaSkor(tuju, tes) })}`;
  };
  const gambar = () => {
    const k = kombinasiTarget(tes, +pilih.value, lemah);
    ganti(wadah, k.length ? h('div', { class: 'gulung' }, h('table', { class: 'tabel rapat' }, h('thead', {}, h('tr', {}, bagian.map((b) => h('th', { scope: 'col' }, t(`bagian.${b}`))), h('th', { scope: 'col' }, t('hitung.akhir')))), h('tbody', {}, k.map((x) => h('tr', {}, bagian.map((b) => h('td', { class: 'angka' }, angkaSkor(x[b], tes))), h('td', { class: 'angka' }, h('strong', {}, angkaSkor(skorAkhir(tes, x), tes)))))))) : h('p', {}, t('hitung.takMungkin')));
    hitung();
  };
  tambah(isi, kepala(t('kemajuan.hitung'), 'kemajuan'),
    h('section', { class: 'kartu' }, h('div', { class: 'isian' }, h('label', { for: 'tgt' }, t('mulai.target')), pilih), h('p', { class: 'redup' }, t('hitung.jelas')), wadah),
    h('section', { class: 'kartu' }, h('h2', {}, t('hitung.coba')), h('div', { class: 'daftar kisi' }, bagian.map((b) => h('div', { class: 'isian' }, h('label', { for: `c-${b}` }, t(`bagian.${b}`)), h('select', { id: `c-${b}`, onchange: (e) => { coba[b] = e.target.value === '' ? null : +e.target.value; hitung(); } }, h('option', { value: '' }, '–'), pilihanSkor(tes, b, coba[b]))))), hasil));
  gambar();
}

function catat(isi, [, bagianAwal]) {
  const { tes } = tesKini();
  const daftar = bagianTes(tes);
  let bagian = daftar.includes(bagianAwal) ? bagianAwal : daftar[0], sumber = 'buku', cara = 'benar';
  const dariRencana = daftar.includes(bagianAwal);
  const wadah = h('div', { class: 'daftar' });
  const ket = h('input', { id: 'ket', list: 'buku', maxlength: 80, placeholder: t('catat.contohKet') });
  const tgl = h('input', { id: 'tgl', type: 'date', value: tanggal(), max: tanggal() });
  const berkunci = () => !['writing', 'speaking'].includes(bagian);
  const gambar = () => {
    const { soal } = TES[tes].bagian[bagian];
    ganti(wadah,
      berkunci() && sumber !== 'resmi' && pilihanSatu(t('catat.cara'), [['benar', t('catat.jumlahBenar')], ['skor', t('catat.langsung')]], cara, (v) => { cara = v; gambar(); }),
      berkunci() && sumber !== 'resmi' && cara === 'benar'
        ? h('div', { class: 'baris' }, h('div', { class: 'isian tumbuh' }, h('label', { for: 'benar' }, t('catat.benar')), h('input', { id: 'benar', type: 'number', inputmode: 'numeric', min: 0, max: soal })), h('div', { class: 'isian tumbuh' }, h('label', { for: 'dari' }, t('catat.dari')), h('input', { id: 'dari', type: 'number', inputmode: 'numeric', min: 1, value: soal })))
        : h('div', { class: 'isian' }, h('label', { for: 'nilai' }, t('catat.skor')), h('select', { id: 'nilai' }, h('option', { value: '' }, t('catat.pilih')), pilihanSkor(tes, bagian))));
  };
  const galat = h('p', { class: 'galat', role: 'alert' });
  const angka = (s) => { const e = document.getElementById(s); return e && e.value !== '' ? +e.value : null; };
  tambah(isi, kepala(t('kemajuan.catat'), dariRencana ? 'hari-ini' : 'kemajuan'),
    dariRencana && h('p', { class: 'catatan' }, t('catat.rencana', { bagian: t(`bagian.${bagian}`) }), ' ', h('a', { href: '#/kemajuan/resmi' }, t('kemajuan.resmi'))),
    h('form', { class: 'kartu', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      const benar = angka('benar'), dari = angka('dari');
      let isiSkor;
      if (document.getElementById('benar')) {
        if (benar == null || !(dari > 0) || benar < 0 || benar > dari || !Number.isInteger(benar) || !Number.isInteger(dari)) { galat.textContent = t('catat.salahBenar'); return; }
        isiSkor = { ...skorBagian(tes, bagian, benar, dari), benar, dari };
      } else { const n = angka('nilai'); if (n == null) { galat.textContent = t('catat.salahSkor'); return; } isiSkor = { skor: n }; }
      await catatSkor({ tes, bagian, sumber, ket: ket.value.trim(), tgl: tgl.value || tanggal(), ...isiSkor });
      if (sumber !== 'resmi' && (tgl.value || tanggal()) === tanggal()) await catatKerja({ tes, bagian, jenis: 'buku', benar, dari, detik: 20 * 60 });
      kabar(t('catat.tersimpan', { skor: angkaSkor(isiSkor.skor, tes) }));
      buka(dariRencana ? 'hari-ini' : 'kemajuan');
    } },
    pilihanSatu(t('catat.sumber'), [['buku', t('catat.dariBuku')], ['resmi', t('catat.dariTes')]], sumber, (v) => { sumber = v; gambar(); }),
    pilihanSatu(t('catat.bagian'), daftar.map((b) => [b, t(`bagian.${b}`)]), bagian, (v) => { bagian = v; gambar(); }),
    wadah,
    h('div', { class: 'isian' }, h('label', { for: 'ket' }, t('catat.ket')), ket, h('datalist', { id: 'buku' }, BUKU[keluarga(tes)].map((b) => h('option', { value: b })))),
    h('div', { class: 'isian' }, h('label', { for: 'tgl' }, t('catat.tanggal')), tgl),
    galat, h('button', { class: 'tombol utama' }, t('catat.simpan'))));
  gambar();
}
function resmi(isi) {
  const k = keluarga(tesKini().tes);
  tambah(isi, kepala(t('kemajuan.resmi'), 'kemajuan'), h('p', { class: 'redup' }, t('resmi.jelas')),
    h('div', { class: 'daftar' }, RESMI.filter((r) => r.tes.includes(k)).map((r) => h('a', { class: 'butir', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'lencana-bagian b-kata' }, ikon('tautan')), h('span', { class: 'tumbuh' }, h('strong', { lang: 'en' }, r.nama), h('span', { class: 'kecil redup' }, t(`resmi.${r.ket}`)))))),
    h('a', { class: 'tombol utama', href: '#/kemajuan/catat' }, t('resmi.catat')));
}
async function arsip(isi) {
  const [tulisan, bicara] = await Promise.all([db.semua('tulisan'), db.semua('bicara')]);
  const semua = [...tulisan.map((x) => ({ ...x, store: 'tulisan' })), ...bicara.map((x) => ({ ...x, store: 'bicara' }))].sort((a, b) => b._u - a._u);
  tambah(isi, kepala(t('kemajuan.arsip'), 'kemajuan'), semua.length ? h('div', { class: 'daftar kisi' }, semua.map((x) => {
    const n = x.hasil?.at(-1);
    const ket = `${tglPanjang(x.versi?.at(-1)?.tgl || x.tgl, bahasa())} · ${x.status === 'tulis' || x.belumSelesai ? t('arsip.belumSelesai') : n ? t('nilai.perkiraan', { nama: n.chatbot === 'lain' ? 'chatbot' : n.chatbot }) : t('arsip.belumDinilai')}`;
    return butir({ href: x.status === 'tulis' && !x.versi?.length ? `#/tulis/${x.paket}/${x.langkah || 'penuh'}/${x.id}` : `#/nilai/${x.store}/${x.id}`, bagian: x.bagian, judul: x.judul, ket, kanan: n ? angkaSkor(n.skorBagian, x.tes) : '' });
  })) : h('p', { class: 'kartu kosong' }, t('arsip.kosong')));
}
export const tampil = (isi, arg) => ({ target: hitungTarget, catat, resmi, arsip }[arg[0]] || ringkasan)(isi, arg);
