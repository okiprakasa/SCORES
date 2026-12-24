// TOEFL iBT Listen and Repeat: dengar satu kalimat, tirukan, lalu bandingkan sendiri. Alamat: #/ulang/<paket>.
// Rekamannya hanya ada di memori selama layar ini terbuka, dan tidak pernah disimpan atau dikirim.
import { rayakan } from './raya.js';
import { buka } from './app.js';
import { siapkanSumber } from './audio.js';
import { catatKerja } from './catat.js';
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { bilah } from './komponen.js';
import { bukaPaket } from './konten.js';
import { pewaktu } from './pewaktu.js';
import { bisaRekam, lepas, mintaMikrofon, mulaiRekam } from './rekam.js';
import { tesKini } from './setelan.js';
import { tombolSimulasi } from './simulasi.js';
import { berhentiBicara, bicara } from './suara.js';
import { dwi, t } from './teks.js';
import { ganti, h, kabar, layarNyala, tambah } from './util.js';

const NILAI = ['persis', 'sebagian', 'jauh'];
/** Waktu menirukan 8 sampai 12 detik menurut panjang kalimatnya (SPEC 2.2). */
const waktuTiru = (detik) => Math.min(12, Math.max(8, Math.round(detik * 1.5 + 4)));

export async function tampil(isi, [idPaket]) {
  const paket = await bukaPaket(idPaket), kini = tesKini().tes, tes = paket.tes.includes(kini) ? kini : paket.tes[0];
  const sumber = await siapkanSumber(paket), teks = (s) => paket.teks.find((x) => x.p === s.p);
  const badan = h('div', { class: 'daftar' }), tempat = h('span'), maju = h('span', { class: 'label angka', hidden: true });
  const A = new Audio(), total = pewaktu({}), hasil = new Map();
  let aliran = null, w = null, tutup = false, padamkan = null, mulaiSudah = false, langkah = 0;
  let sedang = null, buangRekam = null; // kalimat yang sedang didengar atau ditirukan
  /** Putar audionya. Bila berkasnya gagal, dibacakan suara bawaan perangkat. */
  const dengar = (s) => new Promise((ok) => {
    const usai = () => { A.onended = null; A.onerror = null; ok(); };
    const cadangan = () => { A.onended = null; A.onerror = null; bicara(s.tanya, { aksen: TES[tes].aksen }).then((bisa) => { if (!bisa) kabar(t('audio.gagal')); ok(); }); };
    A.onended = usai; A.onerror = cadangan;
    A.src = sumber.url(teks(s));
    A.play().catch((e) => { if (e.name !== 'AbortError' && A.onerror) cadangan(); });
  });
  const waktu = (o) => { w?.henti(); w = o ? pewaktu(o) : null; ganti(tempat, w ? w.el : ''); };

  /** Telepon masuk, pindah aplikasi, atau audionya dihentikan perangkat: mikrofon berhenti, lalu kalimat ini diulang dari satu ketukan. */
  function putus(i) {
    if (tutup || sedang === null) return;
    sedang = null; langkah++;
    A.onended = null; A.onerror = null; A.onpause = null; A.pause(); berhentiBicara();
    waktu(null); buangRekam?.(); buangRekam = null;
    const lagi = h('button', { class: 'tombol utama besar penuh', onclick: () => {
      lagi.disabled = true;
      if (!aliran?.getAudioTracks().some((x) => x.readyState === 'ended')) { satu(i); return; }
      lepas(aliran); aliran = null;
      mintaMikrofon().then((a) => { if (tutup) lepas(a); else aliran = a; }, () => kabar(t('bicara.rekamGagal'), { lama: 6000 })).then(() => satu(i));
    } }, t('ulang.lanjutkan'));
    ganti(badan, h('section', { class: 'kartu' }, h('h2', {}, t('ulang.terhenti')), h('p', {}, t('ulang.terhentiJelas'))), lagi);
  }
  const sembunyi = () => { if (document.hidden) putus(sedang); };
  document.addEventListener('visibilitychange', sembunyi);

  async function satu(i) {
    if (tutup) return;
    const s = paket.soal[i], ini = ++langkah;
    if (!s) { bandingkan(); return; }
    sedang = i;
    if (document.hidden) { putus(i); return; }
    maju.hidden = false; maju.textContent = `${i + 1}/${paket.soal.length}`;
    waktu(null);
    ganti(badan, h('p', { class: 'tanya-lisan' }, t('ulang.dengarkan')));
    A.onpause = () => { if (!A.ended) putus(i); };
    await dengar(s);
    if (tutup || ini !== langkah) return;
    A.onpause = null;
    let rekam = null;
    if (aliran) try { rekam = mulaiRekam(aliran); } catch (e) { console.warn('rekam', e); }
    buangRekam = () => rekam?.henti().catch(() => {});
    let sudah = false;
    const lanjut = async () => {
      if (sudah || tutup || ini !== langkah) return;
      sudah = true; sedang = null; buangRekam = null; waktu(null);
      const r = await rekam?.henti().catch(() => null);
      hasil.set(s.id, { ...hasil.get(s.id), blob: r?.blob || null });
      satu(i + 1);
    };
    waktu({ batas: waktuTiru(teks(s).detik), saatHabis: lanjut });
    ganti(badan, h('p', { class: 'tanya-lisan' }, t('ulang.tirukan')), h('p', { class: 'baris rekam-ket', role: 'status' }, rekam ? [h('span', { class: 'titik-rekam' }), t('bicara.merekam')] : t('bicara.tanpaRekam')), h('button', { class: 'tombol utama besar penuh', onclick: lanjut }, t(i + 1 < paket.soal.length ? 'umum.berikutnya' : 'umum.lihatHasil')));
  }

  /** Kalimat aslinya ditampilkan, lalu pengguna membandingkan dan menilai sendiri. */
  function bandingkan() {
    waktu(null); maju.hidden = true; lepas(aliran); aliran = null; padamkan?.();
    const detik = total.henti(), alamat = [];
    const simpan = h('button', { class: 'tombol utama', disabled: true, onclick: async () => {
      simpan.disabled = true;
      const benar = [...hasil.values()].filter((x) => x.nilai === 'persis').length;
      await catatKerja({ tes, bagian: 'speaking', jenis: 'ulang', paket: idPaket, detik, benar, dari: paket.soal.length });
      const lanjut = await tombolSimulasi();
      if (!lanjut) rayakan();
      ganti(badan, h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, `${benar}/${paket.soal.length}`), h('span', {}, t('ulang.samaPersis'))), h('p', {}, t('ulang.saran'))), lanjut, h('button', { class: `tombol ${lanjut ? '' : 'utama'}`, onclick: () => buka('hari-ini') }, t('umum.kembaliHariIni')));
      scrollTo(0, 0);
    } }, t('ulang.simpan'));
    ganti(badan, h('p', {}, t('ulang.bandingkanJelas')), paket.soal.map((s, i) => {
      const r = hasil.get(s.id), pilih = h('div', { class: 'bungkus', role: 'group', 'aria-label': t('ulang.nilaiKalimat', { n: i + 1 }) });
      const gambar = () => ganti(pilih, NILAI.map((n) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(r.nilai === n), onclick: () => { r.nilai = n; gambar(); simpan.disabled = [...hasil.values()].some((x) => !x.nilai); } }, t(`ulang.nilai.${n}`))));
      gambar();
      let suara = null;
      if (r.blob) { const u = URL.createObjectURL(r.blob); alamat.push(u); suara = u; }
      return h('section', { class: 'kartu' }, h('p', { class: 'soal-teks', lang: 'en' }, s.tanya),
        h('div', { class: 'bungkus' }, h('button', { class: 'tombol kecil-tombol', onclick: () => dengar(s) }, ikon('suara', 20), t('ulang.asli')), suara && h('button', { class: 'tombol kecil-tombol', onclick: () => { A.onended = null; A.onerror = null; A.src = suara; A.play().catch(() => {}); } }, ikon('putar', 20), t('ulang.suaraAnda'))),
        pilih, s.bahas && h('p', { class: 'kecil redup' }, dwi(s.bahas)));
    }), simpan);
    bersihAlamat = () => alamat.forEach((u) => URL.revokeObjectURL(u));
    scrollTo(0, 0);
  }
  let bersihAlamat = () => {};

  const mulai = (denganRekam) => { // izin mikrofon dan audio pertama langsung dari ketukan
    if (mulaiSudah) return;
    mulaiSudah = true;
    padamkan = layarNyala();
    if (!denganRekam) { satu(0); return; }
    A.src = sumber.url(paket.teks[0]); A.muted = true; A.play().then(() => { A.pause(); }, () => {}).finally(() => { A.muted = false; }); // membuka izin audio di iPhone
    mintaMikrofon().then((a) => { if (tutup) { lepas(a); return; } aliran = a; satu(0); }, () => { mulaiSudah = false; ganti(badan, h('section', { class: 'kartu' }, h('h2', {}, t('bicara.izinJudul')), h('p', {}, t('bicara.izinJelas')), h('button', { class: 'tombol utama', onclick: () => mulai(true) }, t('bicara.cobaLagi')), h('button', { class: 'tombol', onclick: () => mulai(false) }, t('bicara.lanjutTanpa')))); });
  };
  tambah(isi, bilah(paket.judul, 'latihan/speaking', maju, tempat), badan);
  tambah(badan, h('section', { class: 'kartu' }, h('h2', {}, t('jenis.ulang')), h('p', { class: 'soal-teks', lang: 'en' }, paket.pengantar), h('ul', {}, t('ulang.aturan').split('|').map((a) => h('li', {}, a)))),
    bisaRekam() && h('button', { class: 'tombol utama besar penuh', onclick: () => mulai(true) }, ikon('rekam'), t('bicara.mulai')),
    h('button', { class: `tombol ${bisaRekam() ? '' : 'utama besar penuh'}`, onclick: () => mulai(false) }, t(bisaRekam() ? 'bicara.tanpaRekamTombol' : 'bicara.mulai')),
    h('p', { class: 'kecil redup' }, t('ulang.pribadi')));
  return { fokus: true, bersih: () => { tutup = true; document.removeEventListener('visibilitychange', sembunyi); berhentiBicara(); A.onpause = null; A.onended = null; A.onerror = null; A.pause(); w?.henti(); total.henti(); lepas(aliran); padamkan?.(); sumber.lepas(); bersihAlamat(); } };
}
