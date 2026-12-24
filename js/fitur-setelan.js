// Setelan: tes dan target, waktu belajar, tampilan, akun, penyimpanan, dan info.
import { hapusAudio, ukuranAudio } from './audio.js';
import { keluarSemua } from './kelompok.js';
import { APP_VERSION, buka, segarkan } from './app.js';
import { db } from './db.js';
import { KODE_TES, TES, bagianTes } from './format-tes.js';
import { pilihanTarget } from './fitur-mulai.js';
import { RIWAYAT } from './riwayat.js';
import { setelan, tesKini, ubahSetelan, ubahTes } from './setelan.js';
import * as sync from './sync.js';
import { bahasa, setBahasa, t } from './teks.js';
import { dialog, ganti, h, kabar, megabyte, tambah, tanggal, tglPanjang, unduh } from './util.js';

const pilih = (id, label, nilai, isi, onchange) => h('div', { class: 'isian' }, h('label', { for: id }, label), h('select', { id, onchange: (e) => onchange(e.target.value) }, isi.map(([v, teks]) => h('option', { value: String(v), selected: String(v) === String(nilai) }, teks))));

function kartuTes() {
  const { tes, tanggal: tgl, target, lemah } = tesKini();
  const s = setelan();
  return h('section', { class: 'kartu' }, h('h2', {}, t('setelan.belajar')),
    pilih('tes', t('setelan.tes'), tes, KODE_TES.map((k) => [k, TES[k].nama]), async (v) => { await ubahTes(v, s.per[v] ? {} : { lemah: bagianTes(v).filter((b) => ['writing', 'speaking'].includes(b)) }); segarkan(); }),
    h('div', { class: 'isian' }, h('label', { for: 'tgl' }, t('mulai.tanggal')), h('input', { id: 'tgl', type: 'date', value: tgl || '', onchange: (e) => ubahTes(tes, { tanggal: e.target.value || null }) })),
    h('div', { class: 'isian' }, h('label', { for: 'target' }, t('mulai.target')), h('select', { id: 'target', onchange: (e) => ubahTes(tes, { target: +e.target.value }) }, pilihanTarget(tes, target))),
    h('fieldset', {}, h('legend', {}, t('mulai.lemah')), h('div', { class: 'bungkus' }, bagianTes(tes).map((b) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(lemah.includes(b)), onclick: async (e) => {
      const kini = tesKini().lemah;
      const baru = kini.includes(b) ? kini.filter((x) => x !== b) : [...kini, b];
      e.currentTarget.setAttribute('aria-pressed', String(baru.includes(b)));
      await ubahTes(tes, { lemah: baru });
    } }, t(`bagian.${b}`))))),
    pilih('menit', t('setelan.menit'), s.menit, [15, 20, 30, 45, 60, 90].map((n) => [n, t('umum.menit', { n })]), (v) => ubahSetelan({ menit: +v })),
    pilih('hari', t('setelan.hariPanjang'), s.hariPanjang, [[6, 'sabtu'], [0, 'minggu'], [5, 'jumat'], [-1, 'tidakAda']].map(([v, k]) => [v, t(`setelan.${k}`)]), (v) => ubahSetelan({ hariPanjang: +v })),
    pilih('panjang', t('setelan.menitPanjang'), s.menitPanjang, [45, 60, 90, 120, 180].map((n) => [n, t('umum.menit', { n })]), (v) => ubahSetelan({ menitPanjang: +v })));
}
function kartuTampilan() {
  const tema = localStorage.getItem('scores.tema') || 'otomatis';
  return h('section', { class: 'kartu' }, h('h2', {}, t('setelan.tampilan')),
    pilih('bahasa', t('setelan.bahasa'), bahasa(), [['id', 'Bahasa Indonesia'], ['en', 'English']], (v) => { setBahasa(v); segarkan(); }),
    pilih('tema', t('setelan.tema'), tema, ['otomatis', 'terang', 'gelap'].map((k) => [k, t(`setelan.${k}`)]), (v) => {
      if (v === 'otomatis') { localStorage.removeItem('scores.tema'); delete document.documentElement.dataset.tema; } else { localStorage.setItem('scores.tema', v); document.documentElement.dataset.tema = v; }
    }),
    pilih('ukuran', t('setelan.ukuranBaca'), setelan().ukuranBaca, [16, 18, 20, 23].map((n, i) => [n, t(`setelan.ukuran${i}`)]), (v) => ubahSetelan({ ukuranBaca: +v })));
}
async function kartuAkun() {
  const kartu = h('section', { class: 'kartu' }, h('h2', {}, t('setelan.akun')));
  if (!sync.tersedia()) { tambah(kartu, h('p', {}, t('setelan.tanpaAkun'))); return kartu; }
  const isi = h('div', { class: 'daftar' });
  tambah(kartu, isi);
  const gambar = () => {
    const u = sync.akun();
    if (u) {
      const ket = h('span', { class: 'kecil redup' });
      sync.pantauKeadaan((k) => { ket.textContent = t(`sinkron.${k}`); });
      ganti(isi, h('div', {}, h('strong', {}, u.email), h('br'), ket), h('button', { class: 'tombol', onclick: async () => {
        const rekaman = (await db.semua('rekaman')).length;
        if (rekaman && !(await dialog(t('setelan.keluar'), t('setelan.keluarRekaman', { n: rekaman }), [{ teks: t('umum.batal'), nilai: false }, { teks: t('setelan.keluarHapus'), nilai: true, bahaya: true }]))) return;
        const sisa = await sync.keluar();
        if (sisa) { kabar(t(sync.ditolak() ? 'setelan.tertahan' : 'setelan.belumTerkirim', { n: sisa }), { lama: 6000 }); return; }
        location.reload();
      } }, t('setelan.keluar')));
      return;
    }
    const tombol = h('button', { class: 'tombol utama', disabled: !sync.siap(), onclick: () => {
      sync.masuk().then(async (a) => { // langsung dari ketukan, tanpa menunggu apa pun sebelumnya
        if (!a) return;
        if (await sync.milikAkunLain(a.uid) && !(await dialog(t('setelan.akunLain'), t('setelan.akunLainJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('setelan.gantiAkun'), nilai: true, bahaya: true }]))) { await sync.batalMasuk(); return; }
        await sync.pakaiAkun(a.uid);
        if (localStorage.getItem('scores.undangan')) history.replaceState(null, '', '#/kebiasaan'); // tanpa menggambar layarnya sekarang, supaya kodenya masih ada setelah dimuat ulang
        location.reload();
      }).catch((e) => kabar(t(sync.pesanGalat(e)), { lama: 6000 }));
    } }, t('setelan.masukGoogle'));
    ganti(isi, h('p', {}, t('setelan.masukJelas')), tombol);
    sync.siapkan().then(() => { if (sync.akun()) gambar(); else tombol.disabled = false; }, () => { tambah(kartu, h('p', { class: 'kecil redup' }, t('galat.jaringan'))); });
  };
  gambar();
  return kartu;
}
const milikKita = (x) => x?.aplikasi === 'scores' && x.versi === 1 && x.data && typeof x.data === 'object';
/** Berkas dari "Unduh data saya", mis. dari HP lama. Setelan di berkas hanya dipakai bila perangkat ini belum punya. */
async function pulihkan(berkas) {
  let isi = null;
  try { isi = JSON.parse(await berkas.text()); } catch { /* bukan JSON: pesannya sama dengan berkas lain */ }
  if (!milikKita(isi)) { kabar(t('setelan.bukanData'), { lama: 6000 }); return; }
  const n = await db.pulihkan(isi);
  const { _u, ...lama } = isi.setelan || {};
  if (!setelan().tes && KODE_TES.includes(lama.tes)) await ubahSetelan(lama);
  kabar(t(n ? 'setelan.dipulihkan' : 'setelan.sudahAda', { n }), { lama: 6000 });
  if (setelan().tes) buka('hari-ini'); else buka('mulai');
}
async function kartuData() {
  const pakai = await navigator.storage?.estimate?.().catch(() => null);
  const kartuAudio = h('div', { class: 'daftar' });
  const gambarAudio = async () => {
    const { byte, paket } = await ukuranAudio();
    ganti(kartuAudio, paket > 0 && h('p', { class: 'redup kecil' }, t('setelan.audio', { n: paket, mb: megabyte(byte) })), paket > 0 && h('button', { class: 'tombol', onclick: async () => { await hapusAudio(); kabar(t('setelan.audioDihapus')); gambarAudio(); } }, t('setelan.hapusAudio')));
  };
  await gambarAudio();
  return h('section', { class: 'kartu' }, h('h2', {}, t('setelan.data')),
    pakai && h('p', { class: 'redup kecil' }, t('setelan.pemakaian', { mb: (pakai.usage / 1048576).toFixed(1).replace('.', bahasa() === 'id' ? ',' : '.') })),
    kartuAudio,
    h('button', { class: 'tombol', onclick: async () => unduh(`scores-${tanggal()}.json`, new Blob([JSON.stringify(await db.ekspor(), null, 1)], { type: 'application/json' })) }, t('setelan.unduhData')),
    h('div', { class: 'isian' }, h('label', { for: 'pulihkan' }, t('setelan.pulihkan')), h('input', { id: 'pulihkan', type: 'file', accept: '.json,application/json', onchange: (e) => { const f = e.target.files[0]; if (f) pulihkan(f).catch(() => kabar(t('tulis.gagalSimpan'))); } }), h('span', { class: 'kecil redup' }, t('setelan.pulihkanJelas'))),
    h('button', { class: 'tombol bahaya', onclick: async () => {
      const masuk = !!sync.akun();
      const akunTertinggal = !masuk && !!(await db.kv('pemilik'));
      if (!(await dialog(t('setelan.hapusSemua'), t(masuk ? 'setelan.hapusAkunJelas' : akunTertinggal ? 'setelan.hapusPerangkatSaja' : 'setelan.hapusJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('setelan.hapusYa'), nilai: true, bahaya: true }]))) return;
      try { if (masuk) await sync.hapusAkun(keluarSemua); else await db.kosongkan(); } catch (e) { kabar(t(sync.pesanGalat(e))); return; }
      buka('mulai'); location.reload();
    } }, t('setelan.hapusSemua')));
}
export async function tampil(isi) {
  isi.classList.add('dua');
  const v = RIWAYAT[0];
  tambah(isi, h('div', { class: 'kepala' }, h('h1', {}, t('menu.setelan'))));
  tambah(isi, h('div', { class: 'daftar' }, await kartuAkun(), setelan().tes && kartuTes()), h('div', { class: 'daftar' }, kartuTampilan(), await kartuData(),
    h('section', { class: 'kartu' }, h('h2', {}, t('setelan.info')), h('p', {}, `SCORES v${APP_VERSION}`),
      RIWAYAT.length > 0 && h('details', {}, h('summary', {}, t('setelan.riwayat', { tgl: tglPanjang(v.tgl, bahasa()) })), RIWAYAT.slice(0, 12).map((r) => h('div', {}, h('h3', {}, `v${r.v}`), h('ul', {}, r[bahasa()].map((p) => h('li', {}, p)))))),
      h('p', { class: 'kecil redup' }, t('setelan.merek')), h('a', { class: 'tautan', href: 'privasi.html' }, t('setelan.privasi')))));
}
