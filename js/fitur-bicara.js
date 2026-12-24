// Latihan Speaking: pewaktu seperti tes dan rekaman di perangkat. IELTS Part 1 sampai 3, dan TOEFL iBT Take an Interview.
import { rayakanLatihan } from './raya.js';
import { buka } from './app.js';
import { catatKerja } from './catat.js';
import { db } from './db.js';
import { TES, tugas } from './format-tes.js';
import { ikon } from './ikon.js';
import { bilah } from './komponen.js';
import { bukaPaket } from './konten.js';
import { pewaktu } from './pewaktu.js';
import { bisaRekam, bersihkanRekaman, lepas, mintaMikrofon, mulaiRekam, simpanRekaman } from './rekam.js';
import { tesKini } from './setelan.js';
import { berhentiBicara, bicara, bisaBicara } from './suara.js';
import { t } from './teks.js';
import { ganti, h, id, kabar, tambah, tanggal } from './util.js';

/** Susunan layar: satu langkah per pertanyaan. Rekamannya satu berkas per bagian supaya mudah dibagikan. */
function susunLangkah(paket, tes) {
  return paket.soal.map((s) => ({ s, berkas: s.jenis === 'interview' ? 'interview' : s.jenis, detik: tugas(tes, s.jenis)?.detik ?? TES[tes].bagian.speaking.tugas[s.jenis].detik, siap: TES[tes].bagian.speaking.tugas[s.jenis].siap || 0, otomatis: ['interview', 'part2'].includes(s.jenis) }));
}
export async function tampil(isi, [idPaket]) {
  const paket = await bukaPaket(idPaket);
  const { tes: kini } = tesKini();
  const tes = paket.tes.includes(kini) ? kini : paket.tes[0];
  const jenis = paket.soal[0].jenis === 'part1' ? 'set' : paket.soal[0].jenis;
  const { aksen, hanyaSuara } = TES[tes];
  const langkah = susunLangkah(paket, tes);
  const x = { id: id(), tes, bagian: 'speaking', jenis, paket: idPaket, judul: paket.judul, tgl: tanggal(), detik: 0, transkrip: '', hasil: [] };
  const badan = h('div', { class: 'daftar' });
  const tempat = h('span', {});
  const total = pewaktu({});
  let layarNyala = null, aliran = null, perekam = null, berkas = '', w = null, tutupLayar = false, adaRekaman = false, sedang = false, menjawab = false, ke = -1;
  const ket = h('p', { class: 'baris rekam-ket', role: 'status' });
  let dengar = localStorage.getItem('scores.dengar') !== '0' && bisaBicara;
  let tampilTeks = !hanyaSuara || !bisaBicara;

  // ---- perekam: satu potongan per bagian tes, dan potongan baru setelah layar sempat tertutup
  const hentiRekam = async () => {
    if (!perekam) return;
    const p = perekam, nama = berkas;
    perekam = null;
    try {
      const r = await p.henti();
      if (!r) return;
      await simpanRekaman(r, { ref: x.id, bagian: nama });
      if (!adaRekaman) { adaRekaman = true; await db.simpan('bicara', { ...x, belumSelesai: true }); } // supaya tidak yatim bila aplikasi ditutup
    } catch (e) { console.warn('rekam', e); }
  };
  const nyalakan = () => {
    if (!aliran || perekam || !berkas || tutupLayar || document.hidden) return;
    try { perekam = mulaiRekam(aliran); } catch (e) { console.warn('rekam', e); lepas(aliran); aliran = null; kabar(t('bicara.rekamGagal'), { lama: 6000 }); }
  };
  const mulaiBerkas = async (nama) => { if (nama !== berkas) { await hentiRekam(); berkas = nama; } nyalakan(); };
  const gambarKet = () => { if (menjawab) ganti(ket, perekam ? [h('span', { class: 'titik-rekam' }), t('bicara.merekam')] : t('bicara.tanpaRekam')); };
  const nyalakanLayar = () => navigator.wakeLock?.request('screen').then((k) => { layarNyala = k; if (tutupLayar) k.release(); }, () => {});
  const lihat = async () => { // layar terkunci atau pindah aplikasi: simpan potongannya, lalu lanjutkan saat kembali
    if (tutupLayar || !sedang) return;
    if (document.hidden) { await hentiRekam(); return; }
    nyalakanLayar();
    if (aliran?.getAudioTracks().some((x) => x.readyState === 'ended')) {
      lepas(aliran); aliran = null;
      const baru = await mintaMikrofon().catch(() => null);
      if (tutupLayar) { lepas(baru); return; }
      aliran = baru;
      if (!baru) kabar(t('bicara.rekamGagal'), { lama: 6000 });
    }
    nyalakan(); gambarKet();
    kabar(t('bicara.dilanjutkan'));
  };
  document.addEventListener('visibilitychange', lihat);
  const gantiWaktu = (o) => { w?.henti(); w = o ? pewaktu(o) : null; ganti(tempat, w ? w.el : ''); };

  const satu = async (i) => {
    if (tutupLayar) return;
    ke = i;
    menjawab = false;
    if (i >= langkah.length) { await selesai(); return; }
    const { s, detik, siap, otomatis } = langkah[i];
    const lanjut = () => { if (ke !== i || tutupLayar) return; ke = i + 1; gantiWaktu(null); berhentiBicara(); satu(i + 1); }; // sekali per langkah, walaupun ketukan dan waktu habis bersamaan
    const terakhir = i + 1 === langkah.length;
    const tanya = h('div', { class: 'soal-teks tanya-lisan', lang: 'en', hidden: !tampilTeks }, h('p', {}, s.tanya), s.poin && [h('p', {}, 'You should say:'), h('ul', {}, s.poin.map((p) => h('li', {}, p)))]);
    const bagian = h('p', { class: 'nama-bagian b-speaking' }, t(`bicara.${s.jenis}`), s.jenis !== 'part2' && h('span', { class: 'redup angka' }, ` ${paket.soal.filter((q) => q.jenis === s.jenis).indexOf(s) + 1}/${paket.soal.filter((q) => q.jenis === s.jenis).length}`));
    const alat = h('div', { class: 'bungkus' }, bisaBicara && h('button', { class: 'tombol', onclick: () => bicara(s.tanya, { aksen }) }, ikon('suara'), t('bicara.dengarkan')), hanyaSuara && bisaBicara && h('button', { class: 'tombol', 'aria-pressed': String(tampilTeks), onclick: (e) => { tampilTeks = !tampilTeks; tanya.hidden = !tampilTeks; e.currentTarget.textContent = t(tampilTeks ? 'bicara.sembunyikan' : 'bicara.lihat'); } }, t(tampilTeks ? 'bicara.sembunyikan' : 'bicara.lihat')));
    ganti(ket);
    const aksi = h('div', { class: 'daftar' });
    ganti(badan, bagian, tanya, alat, ket, aksi);
    scrollTo(0, 0);
    const jawab = async () => {
      await mulaiBerkas(langkah[i].berkas);
      if (tutupLayar || ke !== i) return;
      menjawab = true;
      gambarKet();
      gantiWaktu({ batas: detik, saatHabis: otomatis ? lanjut : () => {} });
      ganti(aksi, h('button', { class: 'tombol utama besar penuh', onclick: lanjut }, t(terakhir ? 'bicara.selesai' : s.jenis === 'part2' ? 'bicara.keBagian3' : 'bicara.berikut')));
    };
    if (siap) { // Part 2: satu menit persiapan dengan tempat mencatat
      await hentiRekam(); berkas = '';
      const mulai = () => { if (mulai.sudah || ke !== i) return; mulai.sudah = true; berhentiBicara(); gantiWaktu(null); jawab(); };
      ganti(ket, t('bicara.siapkan'));
      gantiWaktu({ batas: siap, saatHabis: mulai });
      ganti(aksi, h('div', { class: 'isian' }, h('label', { for: 'catatan' }, t('bicara.catatan')), h('textarea', { id: 'catatan', rows: 4, lang: 'en', autocapitalize: 'off', oninput: (e) => { x.catatan = e.target.value; } })), h('button', { class: 'tombol utama besar penuh', onclick: mulai }, t('bicara.mulaiBicara')));
      return;
    }
    await mulaiBerkas(langkah[i].berkas);
    if (tutupLayar || ke !== i) return;
    if (dengar) { // pertanyaan dibacakan dulu, waktu jawab baru berjalan setelahnya
      gantiWaktu(null);
      ganti(ket, t('bicara.dibacakan'));
      const lewati = h('button', { class: 'tombol', onclick: () => berhentiBicara() }, t('bicara.lewati'));
      ganti(aksi, lewati);
      const ok = await bicara(s.tanya, { aksen });
      if (tutupLayar || ke !== i) return;
      if (!ok && !tampilTeks) { tampilTeks = true; tanya.hidden = false; }
    }
    jawab();
  };
  const selesai = async () => {
    gantiWaktu(null);
    ganti(badan, h('p', {}, t('bicara.menyimpan')));
    await hentiRekam();
    lepas(aliran); aliran = null;
    x.detik = total.henti();
    tutupLayar = true;
    await db.simpan('bicara', x);
    await catatKerja({ tes, bagian: 'speaking', jenis, paket: idPaket, ref: x.id, detik: x.detik });
    if (!adaRekaman) kabar(t('bicara.tanpaHasil'), { lama: 6000 });
    rayakanLatihan();
    buka(`nilai/bicara/${x.id}`, { ganti: true });
  };

  const mulai = (denganRekam) => { // langsung dari ketukan: izin mikrofon dan suara pertama tidak boleh menunggu apa pun
    if (sedang) return;
    sedang = true;
    if (!dengar) tampilTeks = true;
    nyalakanLayar(); // layar tidak padam selama bicara
    if (dengar) bicara(' ', { aksen }); // membuka izin suara di iPhone
    if (!denganRekam) { satu(0); return; }
    mintaMikrofon().then((a) => { if (tutupLayar) { lepas(a); return; } aliran = a; satu(0); }, () => {
      sedang = false;
      ganti(badan, h('section', { class: 'kartu' }, h('h2', {}, t('bicara.izinJudul')), h('p', {}, t('bicara.izinJelas')), h('button', { class: 'tombol utama', onclick: () => mulai(true) }, t('bicara.cobaLagi')), h('button', { class: 'tombol', onclick: () => mulai(false) }, t('bicara.lanjutTanpa'))));
    });
  };
  tambah(isi, bilah(paket.judul, 'hari-ini', tempat), badan);
  tambah(badan,
    h('section', { class: 'kartu' }, h('h2', {}, t(`jenis.${jenis}`)), paket.pengantar && h('p', { class: 'soal-teks', lang: 'en' }, paket.pengantar), h('ul', {}, t(`bicara.aturan.${jenis}`).split('|').map((a) => h('li', {}, a))),
      bisaBicara && h('label', { class: 'pilihan' }, h('input', { type: 'checkbox', checked: dengar, onchange: (e) => { dengar = e.target.checked; localStorage.setItem('scores.dengar', dengar ? '1' : '0'); } }), h('span', {}, t('bicara.bacakan')))),
    bisaRekam()
      ? [h('button', { class: 'tombol utama besar penuh', onclick: () => mulai(true) }, ikon('rekam'), t('bicara.mulai')), h('button', { class: 'tombol', onclick: () => mulai(false) }, t('bicara.tanpaRekamTombol'))]
      : [h('p', { class: 'catatan' }, t('bicara.takBisaRekam')), h('button', { class: 'tombol utama besar penuh', onclick: () => mulai(false) }, t('bicara.mulai'))],
    h('p', { class: 'kecil redup' }, t('bicara.pribadi')));
  bersihkanRekaman().catch(() => {});
  return { fokus: true, bersih: async () => { document.removeEventListener('visibilitychange', lihat); layarNyala?.release().catch(() => {}); if (tutupLayar) return; tutupLayar = true; berhentiBicara(); w?.henti(); total.henti(); await hentiRekam(); lepas(aliran); if (adaRekaman) { x.detik = total.detik(); await db.simpan('bicara', { ...x, belumSelesai: true }); } } };
}
