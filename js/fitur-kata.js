// Kata berulang dan Buku Kesalahan. Alamat: #/kata, /ulang, /salah, /daftar, /buku.
import { segarkan } from './app.js';
import { bacaan, simpanKata } from './bacaan.js';
import { catatKerja } from './catat.js';
import { db } from './db.js';
import { TES } from './format-tes.js';
import { soalSusun } from './fitur-susun.js';
import { ikon } from './ikon.js';
import { bilah, butir, kepala, lencana } from './komponen.js';
import { pemutar, potonganBukti, siapkanSumber } from './audio.js';
import { bukaSoal, paketKata, semuaKata } from './konten.js';
import { nilaiSoal } from './nilai.js';
import { pewaktu } from './pewaktu.js';
import { rayakan } from './raya.js';
import { tesKini } from './setelan.js';
import { kartuSoal, kelompokSoal, kepalaKelompok, lengkapi, nomorAwal, nomorSoal, pembahasan, pilihSebab, teksTanya } from './soal-tampil.js';
import { berhentiBicara, bicara, bisaBicara } from './suara.js';
import { bahasa, t } from './teks.js';
import { SEBAB, antreanKata, jawabKata, jawabSalah, jumlahKata, sebabTerbanyak, siapSalah, sudahHafal, tanggalUlang } from './ulang.js';
import { dialog, ganti, h, id as idBaru, kabar, selisih, tambah, tanggal, tglPanjang, tglPendek } from './util.js';

const SEKALI_SALAH = 8; // sekitar lima menit
const milikTes = (salah) => salah.filter((s) => s.tes === tesKini().tes);
const pengucapan = (k) => bisaBicara && h('button', { class: 'bulat', 'aria-label': t('kata.dengar', { k }), onclick: () => bicara(k, { aksen: TES[tesKini().tes].aksen, laju: 0.9 }).then((ok) => { if (!ok) kabar(t('kata.tanpaSuara')); }) }, ikon('suara', 26));
/** Kalimat contoh dengan katanya dikosongkan, termasuk bentuk berakhiran. */
export const kosongkan = (contoh, k) => contoh.replace(new RegExp(`\\b${k.split(' ').map((x) => `${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(?:e|y)$/, '')}[a-z]*`).join('\\s+')}`, 'i'), '_____');

/** Jawaban dibatalkan setelah sesinya tercatat: catatannya dikurangi, bukan dihapus, supaya sisa belajarnya tetap terhitung bila pengguna langsung keluar. */
const kurangiKerja = (k) => (k.dari ? catatKerja(k) : db.hapus('kerja', k.id));

export function tampil(isi, [sub]) {
  return { ulang: sesiKata, salah: sesiSalah, daftar: daftarKata, buku: buku }[sub]?.(isi) ?? depan(isi);
}

async function depan(isi) {
  const { tes } = tesKini(), hari = tanggal();
  const [kata, salah, paket] = await Promise.all([db.semua('kata'), db.semua('salah').then(milikTes), paketKata(tes).catch(() => [])]);
  const n = jumlahKata({ kata, total: paket.reduce((a, p) => a + p.jumlah, 0), hari });
  const siap = siapSalah(salah, hari).length, belum = salah.filter((s) => !s.selesai).length;
  const sebab = sebabTerbanyak(salah, hari);
  const ada = n.ulang + n.baru > 0;
  tambah(isi, h('div', { class: 'kepala' }, h('h1', {}, t('menu.kata'))),
    h('div', { class: 'daftar kisi' },
      h('section', { class: 'kartu' }, h('div', { class: 'baris' }, lencana('kata'), h('h2', { class: 'tumbuh' }, t('kata.judulUlang'))),
        h('p', {}, t(ada ? (!n.ulang ? 'kata.menungguBaru' : !n.baru ? 'kata.menungguUlang' : 'kata.menunggu') : kata.length ? 'kata.habis' : 'kata.belumAda', { ulang: n.ulang, baru: n.baru })),
        ada && h('a', { class: 'tombol utama', href: '#/kata/ulang' }, ikon('putar', 20), t('kata.mulai')),
        kata.length > 0 && h('a', { class: 'tautan', href: '#/kata/daftar' }, t('kata.lihatSemua', { n: kata.length }))),
      h('section', { class: 'kartu' }, h('div', { class: 'baris' }, lencana('salah'), h('h2', { class: 'tumbuh' }, t('salah.judul'))),
        h('p', {}, t(siap ? 'salah.menunggu' : belum ? 'salah.nanti' : 'salah.kosong', { n: siap, belum })),
        siap > 0 && h('a', { class: 'tombol utama', href: '#/kata/salah' }, ikon('putar', 20), t('salah.mulai')),
        salah.length > 0 && h('a', { class: 'tautan', href: '#/kata/buku' }, t('salah.lihatSemua', { n: salah.length })))),
    sebab.length > 0 && h('section', { class: 'kartu' }, h('h2', {}, t('salah.mingguIni')), h('ol', { class: 'daftar' }, sebab.map(([x, jumlah]) => h('li', { class: 'baris' }, h('span', { class: 'tumbuh' }, h('strong', {}, t(`salah.sebab.${x}`)), h('br'), h('span', { class: 'kecil redup' }, t(`salah.saran.${x}`))), h('span', { class: 'label angka' }, t('salah.kali', { n: jumlah })))))));
}

// ---- kartu kata
async function sesiKata(isi) {
  const { tes, tanggal: tglTes } = tesKini(), hari = tanggal();
  const semua = await semuaKata(tes);
  let kata = await db.semua('kata');
  const punya = new Map(kata.map((k) => [k.id, k])), paket = new Map(semua.map((k) => [k.id, k]));
  const a = antreanKata({ kata, semua: semua.map((k) => k.id), hari });
  // kata baru diselipkan di antara ulangan, supaya tidak menumpuk di akhir
  const antre = [...a.ulang.map((id) => ({ id }))];
  a.baru.forEach((id, i) => antre.splice(Math.min(antre.length, i * 3 + 1), 0, { id, baru: true }));
  if (!antre.length) { location.replace('#/kata'); return null; }
  let w = pewaktu({});
  const badan = h('div', { class: 'daftar' }), maju = h('span', { class: 'label angka' });
  let ke = 0, benar = 0, dari = 0, catat = Promise.resolve(), kerja = null;
  const jejak = []; // keadaan sebelum setiap jawaban, supaya yang salah pencet bisa dibatalkan
  const isiKartu = (id) => { const p = paket.get(id), k = punya.get(id); return { k: id, ipa: p?.ipa, jenis: p?.jenis, arti: k?.arti || p?.arti || '', contoh: p?.contoh || k?.contoh || '', pasangan: p?.pasangan || [] }; };
  const ingatDulu = () => { const { id } = antre[ke]; jejak.push({ ke, benar, dari, id, baris: punya.get(id), panjang: antre.length }); };
  /** Kembali ke kartu sebelumnya: jawabannya dibatalkan, jadwal katanya dipulihkan, dan kartu tambahan yang ditimbulkannya dibuang. */
  const mundur = () => {
    const j = jejak.pop();
    ({ ke, benar, dari } = j);
    antre.length = j.panjang;
    if (j.baris) simpan(j.baris); else { punya.delete(j.id); catat = catat.then(() => db.hapus('kata', j.id)); }
    if (kerja) { const sisa = { id: kerja, tes, jenis: 'kata', detik: w.detik(), benar, dari }; catat = catat.then(() => kurangiKerja(sisa)); }
    if (maju.hidden) { w = pewaktu({ awal: w.detik() }); maju.hidden = false; }
    kartu();
  };
  /** Kapan kata ini muncul lagi untuk tiap pilihan, supaya akibat tombolnya jelas sebelum diketuk. */
  const kapan = (id, kotak) => { const n = selisih(hari, tanggalUlang(id, kotak, hari, tglTes)); return n === 1 ? t('kata.besok') : t('kata.hariLagi', { n }); };
  const jadwal = (kunci, ya, tidak) => h('p', { class: 'kecil redup' }, t(kunci, { ya, tidak }));
  const tombolMundur = () => jejak.length > 0 && h('button', { class: 'tombol', onclick: mundur }, ikon('kembali', 20), t('kata.sebelumnya'));
  const simpan = (baris) => { punya.set(baris.id, baris); catat = catat.then(() => db.simpan('kata', baris)); return catat; };
  const lanjut = () => { ke++; if (ke < antre.length) kartu(); else selesai(); };
  const lengkap = (x) => [
    h('div', { class: 'baris' }, h('p', { class: 'kata-besar tumbuh', lang: 'en' }, x.k), pengucapan(x.k)),
    x.ipa && h('p', { class: 'redup' }, h('span', { lang: 'en-fonipa' }, x.ipa), ` · ${t(`kata.jenis.${x.jenis}`)}`),
    h('p', {}, h('strong', {}, x.arti || t('kata.tanpaArti'))),
    x.contoh && h('p', { class: 'soal-teks', lang: 'en' }, x.contoh),
    x.pasangan.length > 0 && h('ul', { class: 'bungkus pasangan', lang: 'en', 'aria-label': t('kata.pasangan') }, x.pasangan.map((p) => h('li', { class: 'label' }, p)))];
  /** Setelah artinya terbuka, kartu bisa digeser di layar sentuh: kanan berarti ingat, kiri belum. Geseran tegak tetap menggulung. */
  function bisaDigeser(el, saatPilih) {
    let awal = null;
    const lepas = () => { awal = null; el.style.removeProperty('transform'); };
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && e.isPrimary && !e.target.closest('button')) awal = e; });
    el.addEventListener('pointermove', (e) => { if (awal?.pointerId !== e.pointerId) return; const x = e.clientX - awal.clientX; el.style.setProperty('transform', `perspective(900px) translateX(${x}px) rotateY(${Math.max(-28, Math.min(28, x / 6))}deg) rotate(${x / 40}deg)`); });
    el.addEventListener('pointerup', (e) => { if (awal?.pointerId !== e.pointerId) return; const x = e.clientX - awal.clientX; lepas(); if (Math.abs(x) > 90) saatPilih(x > 0); });
    el.addEventListener('pointercancel', lepas);
    el.classList.add('geser');
  }
  function kartu() {
    const { id, baru, lagi } = antre[ke], x = isiKartu(id), kotak = punya.get(id)?.kotak || 0;
    berhentiBicara();
    maju.textContent = `${ke + 1}/${antre.length}`;
    if (baru) {
      ganti(badan, h('section', { class: 'kartu kartu-kata' }, h('p', { class: 'label kuning' }, t('kata.baru')), lengkap(x)),
        h('div', { class: 'bungkus dua-tombol' },
          h('button', { class: 'tombol', onclick: () => { ingatDulu(); simpan({ ...sudahHafal(id, hari, tglTes), paket: paket.get(id).paket }); const tambahan = semua.find((k) => !punya.has(k.id) && !antre.some((y) => y.id === k.id)); if (tambahan) antre.push({ id: tambahan.id, baru: true }); lanjut(); } }, t('kata.sudahHafal')),
          h('button', { class: 'tombol utama', onclick: () => { ingatDulu(); simpan({ ...jawabKata(null, { id, benar: true, hari, tes: tglTes }), benar: 0, paket: paket.get(id).paket }); dari++; benar++; lanjut(); } }, t('kata.pelajari'))), jadwal('kata.jadwalBaru', kapan(id, 1), kapan(id, 4)), tombolMundur());
      return;
    }
    // kotak 1 dan 2 menguji arti, kotak 3 sampai 5 menguji pemakaian: dari arti dan kalimat ke katanya
    const balik = kotak >= 3 && x.contoh && x.arti;
    const nilai = (ingat) => {
      ingatDulu();
      if (!lagi) { simpan(jawabKata(punya.get(id), { id, benar: ingat, hari, tes: tglTes })); dari++; if (ingat) benar++; }
      if (!ingat) antre.push({ id, lagi: true });
      lanjut();
    };
    let terbuka = false;
    const buka = h('button', { class: 'tombol utama besar', onclick: () => {
      terbuka = true;
      ganti(muka, lengkap(x), h('p', { class: 'kecil redup petunjuk-geser' }, t('kata.geser')));
      muka.classList.replace('tertutup', 'balik');
      bisaDigeser(muka, nilai);
      ganti(aksi, h('button', { class: 'tombol', onclick: () => nilai(false) }, t('kata.lupa')), h('button', { class: 'tombol utama', onclick: () => nilai(true) }, t('kata.ingat')));
      aksi.after(lagi ? h('p', { class: 'kecil redup' }, t('kata.jadwalLagi')) : jadwal('kata.jadwalUlang', kapan(id, Math.min(5, kotak + 1)), kapan(id, 1)));
      aksi.lastChild.focus({ preventScroll: true });
    } }, t(balik ? 'kata.lihatKata' : 'kata.lihatArti'));
    const muka = h('section', { class: 'kartu kartu-kata tertutup', onclick: (e) => { if (!terbuka && !e.target.closest('button')) buka.click(); } }, lagi && h('p', { class: 'label' }, t('kata.sekaliLagi')), balik
      ? [h('p', { class: 'kecil redup' }, t('kata.tanyaKata')), h('p', { class: 'kata-besar' }, x.arti), h('p', { class: 'soal-teks', lang: 'en' }, kosongkan(x.contoh, x.k))]
      : [h('p', { class: 'kecil redup' }, t('kata.tanyaArti')), h('div', { class: 'baris' }, h('p', { class: 'kata-besar tumbuh', lang: 'en' }, x.k), pengucapan(x.k)), x.ipa && h('p', { class: 'redup', lang: 'en-fonipa' }, x.ipa)]);
    const aksi = h('div', { class: 'bungkus dua-tombol' }, buka);
    ganti(badan, muka, aksi, tombolMundur());
  }
  async function selesai() {
    ganti(badan); // kartu terakhir tidak bisa terketuk dua kali selagi menyimpan
    await catat;
    kerja ||= idBaru();
    await catatKerja({ id: kerja, tes, jenis: 'kata', detik: w.henti(), benar, dari });
    maju.hidden = true;
    rayakan();
    ganti(badan, h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, String(dari)), h('span', {}, t('kata.selesai'))), h('p', {}, t('kata.selesaiJelas', { benar, dari }))), h('a', { class: 'tombol utama', href: '#/hari-ini' }, t('umum.kembaliHariIni')), tombolMundur());
  }
  tambah(isi, bilah(t('kata.judulUlang'), 'kata', maju), badan);
  kartu();
  return { fokus: true, bersih: async () => { berhentiBicara(); w.henti(); await catat; } };
}

// ---- Buku Kesalahan
/** Soal yang salah ditanyakan lagi dengan bagian bacaannya saja, supaya muat lima menit. */
let tutupAudio = null; // pemutar potongan Listening yang sedang tampil
async function ulangSoal(x, saatJawab) {
  const isi = await bukaSoal(x.paket, x.soal);
  if (!isi) return null;
  const { paket, s } = isi;
  if (s.jenis === 'susun') return soalSusun(s, (benar) => saatJawab(benar));
  const nomor = nomorSoal(paket.soal, nomorAwal(paket)), k = kelompokSoal(paket, s);
  let jawab = null;
  const aksi = h('div', { class: 'daftar' }), umpan = h('div');
  const beri = (el, kunci) => {
    const periksa = h('button', { class: 'tombol utama', onclick: () => { const hasil = nilaiSoal(s, jawab); kunci(hasil); ganti(umpan, pembahasan({ paket, s, jawab, hasil })); ganti(aksi, saatJawab(hasil.benar)); aksi.firstChild?.focus(); } }, t('soal.periksa'));
    tambah(aksi, periksa);
    return [el, umpan, aksi];
  };
  if (s.jenis === 'lengkapi') {
    const l = lengkapi({ teks: paket.teks.find((y) => y.p === s.p), soal: paket.soal.filter((y) => y.p === s.p), nomor, hanya: s.id, saatUbah: (_, v) => { jawab = v; } });
    return h('div', { class: 'daftar' }, beri(l.el, (hasil) => l.kunci(() => hasil)));
  }
  if (paket.bagian === 'listening') { // cukup potongan audio yang memuat jawabannya, boleh diputar berulang
    const y = paket.teks.find((z) => z.p === s.bukti.p), potong = potonganBukti(y, s.bukti, y.isi.split('\n').length > 12 ? 3 : 99), sumber = await siapkanSumber(paket), alamat = sumber.url(y);
    if (!alamat.startsWith('blob:') && !(await fetch(alamat, { method: 'HEAD' }).then((r) => r.ok, () => false))) throw new Error('audionya tidak bisa dimuat'); // ditunda, supaya tidak ditebak tanpa mendengar
    const P = pemutar({});
    P.muat({ kunci: y.p, url: alamat, detik: y.detik, ...potong });
    tutupAudio = () => { P.lepas(); sumber.lepas(); };
    const kartu = kartuSoal({ s, nomor: nomor.get(s.id), kelompok: k, saatUbah: (v) => { jawab = v; } });
    return h('div', { class: 'daftar' }, P.el, kepalaKelompok(k || { petunjuk: s.pilih > 1 ? 'Choose TWO answers.' : 'Choose the correct answer.' }, [s], nomor), beri(kartu.el, (hasil) => kartu.kunci(hasil)));
  }
  // Mencari paragraf yang tepat butuh seluruh bacaan. Soal lain cukup dengan paragraf buktinya
  const cariParagraf = k?.pilihan?.every((p) => paket.teks?.some((y) => y.p === p));
  const teks = (paket.teks || []).filter((y) => cariParagraf || y.p === (s.p || s.bukti?.p));
  const kartu = kartuSoal({ s, nomor: nomor.get(s.id), kelompok: k, saatUbah: (v) => { jawab = v; } });
  return h('div', { class: 'daftar' }, teks.length > 0 && h('details', { class: 'kartu', open: !cariParagraf }, h('summary', {}, t(cariParagraf ? 'salah.bacaanUtuh' : 'salah.bagianBacaan')), bacaan({ teks, berhuruf: !teks[0].jenis }).el),
    kepalaKelompok(k || { petunjuk: s.pilih > 1 ? 'Choose TWO answers.' : 'Choose the correct answer.' }, [s], nomor), beri(kartu.el, (hasil) => kartu.kunci(hasil)));
}
/** Kesalahan bahasa dari penilaian: perbaiki dulu di kepala atau di kotak, lalu bandingkan. */
function ulangBahasa(x, saatJawab) {
  const aksi = h('div', { class: 'bungkus dua-tombol' });
  const jawab = h('textarea', { id: 'betulkan', rows: 3, lang: 'en', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off' });
  const hasil = h('div');
  tambah(aksi, h('button', { class: 'tombol utama', onclick: () => {
    ganti(hasil, h('div', { class: 'umpan baik' }, h('p', { class: 'kecil redup' }, t('salah.yangBenar')), h('p', { lang: 'en' }, h('strong', {}, x.betul))));
    ganti(aksi, [[false, 'salah.belumSama', 'tombol'], [true, 'salah.sudahSama', 'tombol utama']].map(([benar, kunci, kelas]) => h('button', { class: kelas, onclick: (e) => { if (e.target.disabled) return; for (const b of aksi.children) b.disabled = true; saatJawab(benar).click(); } }, t(kunci))));
  } }, t('salah.bandingkan')));
  return h('div', { class: 'daftar' }, h('section', { class: 'kartu' }, h('p', { class: 'kecil redup' }, t('salah.perbaikiKalimat')), h('p', { class: 'soal-teks', lang: 'en' }, x.salah), x.jenis && h('span', { class: 'label' }, x.jenis)), h('div', { class: 'isian' }, h('label', { for: 'betulkan' }, t('salah.versiAnda')), jawab), hasil, aksi);
}
async function sesiSalah(isi) {
  const { tes } = tesKini(), hari = tanggal();
  const antre = siapSalah(milikTes(await db.semua('salah')), hari).slice(0, SEKALI_SALAH);
  if (!antre.length) { location.replace('#/kata'); return null; }
  let w = pewaktu({});
  const badan = h('div', { class: 'daftar' }), maju = h('span', { class: 'label angka' });
  let ke = 0, benar = 0, dari = 0, tertunda = 0, catat = Promise.resolve(), kerja = null, tombolMundur = null;
  const jawaban = [];
  /** Hanya yang dinilai sendiri yang bisa dibatalkan. Soal berkunci sudah memperlihatkan jawabannya. */
  const pasangMundur = () => {
    if (!ke || antre[ke - 1].asal !== 'nilai') return;
    tombolMundur = h('button', { class: 'tombol', onclick: () => {
      ke--; dari--; if (jawaban.pop()) benar--;
      const x = antre[ke], sisa = kerja && { id: kerja, tes, jenis: 'salah', detik: w.detik(), benar, dari };
      catat = catat.then(() => db.simpan('salah', x)).then(() => sisa && kurangiKerja(sisa));
      if (maju.hidden) { w = pewaktu({ awal: w.detik() }); maju.hidden = false; }
      satu();
    } }, ikon('kembali', 20), t('salah.sebelumnya'));
    tambah(badan, tombolMundur);
  };
  const lepasMundur = () => { tombolMundur?.remove(); tombolMundur = null; };
  const satu = async () => {
    const x = antre[ke];
    lepasMundur();
    tutupAudio?.(); tutupAudio = null;
    if (!x) { await selesai(); return; }
    const dijawab = (b) => {
      lepasMundur();
      dari++; if (b) benar++;
      jawaban.push(b);
      catat = catat.then(() => db.simpan('salah', jawabSalah(x, b, hari)));
      return h('button', { class: 'tombol utama', onclick: (e) => { e.target.disabled = true; ke++; satu(); } }, t(ke + 1 < antre.length ? 'umum.berikutnya' : 'umum.lihatHasil'));
    };
    const el = x.asal === 'nilai' ? ulangBahasa(x, dijawab) : await ulangSoal(x, dijawab).catch(() => 'tunda');
    if (el === 'tunda') { tertunda++; antre.splice(ke, 1); return satu(); } // paketnya gagal dimuat, mis. luring: dicoba lagi lain waktu
    if (!el) { await db.hapus('salah', x.id); antre.splice(ke, 1); return satu(); } // soalnya sudah ditarik
    maju.textContent = `${ke + 1}/${antre.length}`;
    ganti(badan, h('p', { class: 'kecil redup' }, t(`bagian.${x.bagian}`), ` · ${t('salah.sejak', { tgl: tglPanjang(x.tgl, bahasa()) })}`), el);
    pasangMundur();
    scrollTo(0, 0);
  };
  async function selesai() {
    await catat;
    if (dari) kerja ||= idBaru();
    if (dari) await catatKerja({ id: kerja, tes, jenis: 'salah', detik: w.henti(), benar, dari });
    maju.hidden = true;
    if (dari) rayakan();
    ganti(badan, dari > 0 && h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, `${benar}/${dari}`), h('span', {}, t('salah.hasil'))), h('p', {}, t('salah.hasilJelas'))), tertunda > 0 && h('p', { class: 'catatan' }, t('salah.tertunda', { n: tertunda })), h('a', { class: 'tombol utama', href: '#/hari-ini' }, t('umum.kembaliHariIni')));
    pasangMundur();
  }
  tambah(isi, bilah(t('salah.judul'), 'kata', maju), badan);
  await satu();
  return { fokus: true, bersih: async () => { tutupAudio?.(); tutupAudio = null; w.henti(); await catat; } };
}

// ---- daftar
const pencarian = (saatCari) => h('input', { type: 'search', placeholder: t('kata.cari'), 'aria-label': t('kata.cari'), autocapitalize: 'off', oninput: (e) => saatCari(e.target.value.trim().toLowerCase()) });
async function daftarKata(isi) {
  const [kata, semua] = await Promise.all([db.semua('kata'), semuaKata(tesKini().tes).catch(() => [])]);
  const paket = new Map(semua.map((k) => [k.id, k]));
  const daftar = h('ul', { class: 'daftar' });
  const baris = (k) => { const arti = k.arti || paket.get(k.id)?.arti || ''; return h('li', { class: 'kartu' }, h('div', { class: 'baris' }, h('span', { class: 'tumbuh' }, h('strong', { lang: 'en' }, k.id), h('br'), h('span', { class: 'kecil' }, arti || t('kata.tanpaArti'))), pengucapan(k.id)),
    h('div', { class: 'baris' }, h('span', { class: 'kotak-kata', role: 'img', 'aria-label': t('kata.kotak', { n: k.kotak }) }, [1, 2, 3, 4, 5].map((n) => h('i', { class: n <= k.kotak ? 'isi-kotak' : '' }))), h('span', { class: 'kecil redup tumbuh' }, k.berhenti ? t('kata.dihentikan') : t('kata.muncul', { tgl: tglPendek(k.ulang, bahasa()) })),
      h('button', { class: 'tombol polos kecil-tombol', 'aria-label': t(k.berhenti ? 'kata.lanjutkanKata' : k.sendiri && !paket.has(k.id) ? 'kata.hapusKata' : 'kata.hentikanKata', { k: k.id }), onclick: async () => {
        if (k.sendiri && !k.berhenti && !paket.has(k.id)) { if (await dialog(t('kata.hapusJudul', { k: k.id }), t('kata.hapusJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('kata.hapus'), nilai: true, bahaya: true }])) { await db.hapus('kata', k.id); segarkan(); } return; }
        await db.simpan('kata', { ...k, berhenti: !k.berhenti }); segarkan();
      } }, t(k.berhenti ? 'kata.lanjutkan' : k.sendiri && !paket.has(k.id) ? 'kata.hapus' : 'kata.hentikan')))); };
  const gambar = (q = '') => { const cocok = kata.filter((k) => !q || k.id.includes(q) || (k.arti || paket.get(k.id)?.arti || '').toLowerCase().includes(q)).sort((a, b) => (a.id < b.id ? -1 : 1)); ganti(daftar, cocok.slice(0, 100).map(baris), cocok.length > 100 && h('li', { class: 'redup kecil' }, t('kata.persempit', { n: cocok.length - 100 })), !cocok.length && h('li', { class: 'kosong' }, t('kata.tidakKetemu'))); };
  gambar();
  tambah(isi, kepala(t('kata.semua'), 'kata'), h('button', { class: 'tombol', onclick: async () => { if (await simpanKata('', '')) segarkan(); } }, ikon('tambah', 20), t('kata.tambah')), pencarian(gambar), daftar);
}
async function buku(isi) {
  const salah = milikTes(await db.semua('salah')).sort((a, b) => a.selesai - b.selesai || (a.tgl < b.tgl ? 1 : -1));
  const baris = async (x) => {
    const isiSoal = x.asal === 'nilai' ? null : await bukaSoal(x.paket, x.soal).catch(() => 'tunda');
    if (x.asal !== 'nilai' && !isiSoal) return null;
    return h('li', { class: 'kartu' }, h('div', { class: 'baris' }, h('span', { class: `label w b-${x.bagian}` }, t(`bagian.${x.bagian}`)), h('span', { class: 'kecil redup tumbuh' }, x.selesai ? t('salah.sudahSelesai') : t('kata.muncul', { tgl: tglPendek(x.ulang, bahasa()) }))),
      x.asal === 'nilai' ? [h('p', { lang: 'en' }, h('s', {}, x.salah)), h('p', { lang: 'en' }, h('strong', {}, x.betul))] : isiSoal === 'tunda' ? h('p', { class: 'redup' }, t('salah.belumTerbuka')) : [h('p', { lang: 'en' }, teksTanya(isiSoal.s)), h('p', { class: 'kecil redup' }, isiSoal.paket.judul)],
      !x.selesai && pilihSebab(x.sebab, (v) => db.ambil('salah', x.id).then((r) => r && db.simpan('salah', { ...r, sebab: v })), SEBAB));
  };
  const LANGKAH = 30;
  const daftar = h('ul', { class: 'daftar' });
  const lagi = h('button', { class: 'tombol', onclick: () => muat() }, t('salah.tampilkanLagi'));
  let ke = 0;
  const muat = async () => { const isiBaru = await Promise.all(salah.slice(ke, ke += LANGKAH).map(baris)); tambah(daftar, isiBaru); lagi.hidden = ke >= salah.length; };
  await muat();
  tambah(isi, kepala(t('salah.judul'), 'kata'), h('p', { class: 'redup' }, t('salah.cara')), salah.length ? daftar : h('p', { class: 'kosong' }, t('salah.kosong')), lagi);
}
