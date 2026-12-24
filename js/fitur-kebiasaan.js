// Kebiasaan: hari beruntun, lencana, pengingat kalender, dan kelompok. Alamat: #/kebiasaan atau #/kebiasaan/<kode undangan>.
import { segarkan } from './app.js';
import { db } from './db.js';
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { beruntunTerbaik, buatKalender, lencana } from './kebiasaan.js';
import { kepala } from './komponen.js';
import { PALING_BANYAK, buatKelompok, gabungKelompok, isiKelompok, keluarKelompok, kelompokSaya, rapikanKode } from './kelompok.js';
import { tenang } from './panggung.js';
import { beruntun } from './rencana.js';
import { setelan, tesKini } from './setelan.js';
import * as sync from './sync.js';
import { bahasa, t } from './teks.js';
import { dialog, ganti, geser, h, kabar, salin, tambah, tanggal, unduh } from './util.js';

const URUT_HARI = [1, 2, 3, 4, 5, 6, 0];
const namaHari = (h7, panjang = 'short') => new Date(Date.UTC(2027, 0, 3 + h7, 12)).toLocaleDateString(bahasa() === 'en' ? 'en-GB' : 'id-ID', { weekday: panjang, timeZone: 'UTC' }); // 3 Januari 2027 hari Minggu

function kartuPengingat() {
  const simpanan = JSON.parse(localStorage.getItem('scores.pengingat') || 'null') || { jam: '19:30', hari: [0, 1, 2, 3, 4, 5, 6] };
  const hari = new Set(simpanan.hari);
  const jam = h('input', { id: 'jam-ingat', type: 'time', value: simpanan.jam, required: true });
  const galat = h('p', { class: 'galat', role: 'alert' });
  return h('section', { class: 'kartu' }, h('h2', {}, t('kebiasaan.pengingat')), h('p', { class: 'redup' }, t('kebiasaan.pengingatJelas')),
    h('div', { class: 'isian' }, h('label', { for: 'jam-ingat' }, t('kebiasaan.jam')), jam),
    h('fieldset', {}, h('legend', {}, t('kebiasaan.hari')), h('div', { class: 'bungkus' }, URUT_HARI.map((n) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(hari.has(n)), 'aria-label': namaHari(n, 'long'), onclick: (e) => { if (hari.has(n)) hari.delete(n); else hari.add(n); e.currentTarget.setAttribute('aria-pressed', String(hari.has(n))); } }, namaHari(n))))),
    galat, h('button', { class: 'tombol utama', onclick: () => {
      galat.textContent = '';
      if (!/^\d\d:\d\d$/.test(jam.value) || !hari.size) { galat.textContent = t('kebiasaan.pilihWaktu'); return; }
      localStorage.setItem('scores.pengingat', JSON.stringify({ jam: jam.value, hari: [...hari] }));
      const { tes, tanggal: tglTes } = tesKini();
      unduh('scores-pengingat.ics', new Blob([buatKalender({ judul: t('kebiasaan.judulAcara', { tes: TES[tes].nama }), ket: t('kebiasaan.ketAcara'), alamat: new URL('./', location.href).href, jam: jam.value, hari: [...hari], menit: setelan().menit, mulai: tanggal(), sampai: tglTes, kode: `pengingat-${tes}` })], { type: 'text/calendar' }));
      kabar(t('kebiasaan.kalenderSiap'), { lama: 6000 });
    } }, ikon('hariIni', 20), t('kebiasaan.tambahKalender')));
}

const GAMBAR = { tulisan: 'writing', bicara: 'speaking', kata: 'kata', beruntun: 'api', tes: 'jam' };
/** Lencana yang sudah didapat berputar bila diketuk. Hanya hiasan: keterangannya sudah tertulis. */
const putarMedali = (li) => { const m = li.querySelector('.medali'); if (!tenang()) m.animate?.([{ transform: 'perspective(200px) rotateY(0)' }, { transform: 'perspective(200px) rotateY(720deg) scale(1.15)', offset: 0.7 }, { transform: 'perspective(200px) rotateY(720deg)' }], { duration: 1100, easing: 'ease-out' }); };
function kartuLencana(daftar) {
  return h('section', { class: 'kartu' }, h('h2', {}, t('kebiasaan.lencana')), h('ul', { class: 'lencana-daftar' }, daftar.map((l) => h('li', { class: l.dapat ? 'dapat' : '', onclick: l.dapat && ((e) => putarMedali(e.currentTarget)) },
    h('span', { class: 'medali' }, ikon(GAMBAR[l.id.replace(/\d/g, '')], 22)), h('span', { class: 'tumbuh' }, h('strong', {}, t(`kebiasaan.l.${l.id}`)), h('br'), h('span', { class: 'kecil redup' }, l.dapat ? t('kebiasaan.didapat') : `${l.n}/${l.target}`))))));
}

async function bagikan(kode, nama) {
  const alamat = `${new URL('./', location.href).href}#/kebiasaan/${kode}`;
  if (navigator.share) { try { await navigator.share({ title: 'SCORES', text: t('kelompok.undangan', { nama, kode }), url: alamat }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  await salin(`${t('kelompok.undangan', { nama, kode })} ${alamat}`);
  kabar(t('kelompok.tersalin'));
}
function satuKelompok({ kode, nama }) {
  const hari = tanggal(), isi = h('ol', { class: 'anggota' }, h('li', { class: 'redup' }, t('kelompok.memuat')));
  isiKelompok(kode).then((semua) => ganti(isi, semua.map((a) => { const aktif = a.terakhir >= geser(hari, -2); // satu hari libur tidak memutus
    return h('li', { class: 'baris' }, h('span', { class: 'tumbuh' }, h('strong', {}, a.panggilan), a.saya && ` (${t('kelompok.anda')})`, h('br'), h('span', { class: 'kecil redup' }, t(a.terakhir === hari ? 'kelompok.sudah' : 'kelompok.belum'))), h('span', { class: `label ${a.terakhir === hari ? 'kuning' : ''}` }, ikon('api', 18), t('kelompok.hari', { n: aktif ? a.beruntun : 0 }))); })),
  (e) => ganti(isi, h('li', { class: 'redup' }, t(e.code === 'permission-denied' ? 'kelompok.tiada' : 'kelompok.gagal'))));
  return h('section', { class: 'kartu' }, h('h3', {}, nama), isi, h('p', {}, t('kelompok.kode'), ' ', h('strong', { class: 'kode' }, kode)),
    h('div', { class: 'bungkus' }, h('button', { class: 'tombol', onclick: () => bagikan(kode, nama) }, ikon('bagi', 20), t('kelompok.undang')), h('button', { class: 'tombol', onclick: async () => {
      if (!(await dialog(t('kelompok.keluarJudul', { nama }), t('kelompok.keluarJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('kelompok.keluar'), nilai: true, bahaya: true }]))) return;
      try { await keluarKelompok(kode); segarkan(); } catch (e) { kabar(t(sync.pesanGalat(e))); }
    } }, t('kelompok.keluar'))));
}
function kartuKelompok(undangan) {
  const wadah = h('div', { class: 'daftar' });
  const gambar = () => {
    if (!sync.akun()) {
      ganti(wadah, h('section', { class: 'kartu' }, h('h2', {}, t('kelompok.judul')), h('p', {}, t('kelompok.jelas')), h('p', { class: 'redup' }, t(undangan ? 'kelompok.masukDulu' : 'kelompok.perluAkun')), h('a', { class: 'tombol', href: '#/setelan' }, t('setelan.masukGoogle'))));
      return;
    }
    localStorage.removeItem('scores.undangan'); // sudah sampai di kotak isian
    const saya = kelompokSaya(), galat = h('p', { class: 'galat', role: 'alert' });
    const nama = h('input', { id: 'nama-kelompok', maxlength: 40, placeholder: t('kelompok.contohNama') }), kode = h('input', { id: 'kode-kelompok', maxlength: 120, value: undangan || '', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false' });
    const jalan = (e, f) => { const b = e.currentTarget; b.disabled = true; galat.textContent = ''; f().then(() => {}, (x) => { console.warn('kelompok', x); galat.textContent = t(sync.pesanGalat(x)); }).finally(() => { b.disabled = false; }); };
    const gabung = async () => {
      const k = rapikanKode(kode.value);
      if (!k) { galat.textContent = t('kelompok.kodeSalah'); return; }
      const n = await gabungKelompok(k);
      if (n === null) { galat.textContent = t('kelompok.tidakAda'); return; }
      kabar(t('kelompok.bergabung', { nama: n })); if (location.hash === '#/kebiasaan') segarkan(); else location.replace('#/kebiasaan');
    };
    ganti(wadah, h('h2', {}, t('kelompok.judul')), saya.map(satuKelompok),
      saya.length < PALING_BANYAK && h(saya.length ? 'details' : 'section', { class: 'kartu', open: saya.length > 0 && !!undangan }, saya.length > 0 && h('summary', {}, t('kelompok.tambah')), h('p', {}, t('kelompok.jelas')),
        h('div', { class: 'isian' }, h('label', { for: 'kode-kelompok' }, t('kelompok.punyaKode')), kode), h('button', { class: `tombol ${undangan ? 'utama' : ''}`, onclick: (e) => jalan(e, gabung) }, t('kelompok.gabung')),
        h('div', { class: 'isian' }, h('label', { for: 'nama-kelompok' }, t('kelompok.buatBaru')), nama), h('button', { class: 'tombol', onclick: (e) => { if (!nama.value.trim()) { galat.textContent = t('kelompok.isiNama'); return; } jalan(e, async () => { await buatKelompok(nama.value); segarkan(); }); } }, t('kelompok.buat')), galat));
  };
  gambar();
  sync.siapkan().then(gambar, () => {});
  return wadah;
}

export async function tampil(isi, [undangan]) {
  const [kerja, tulisan, bicara, kata] = await Promise.all(['kerja', 'tulisan', 'bicara', 'kata'].map(db.semua));
  const tgl = kerja.map((k) => k.tgl), n = beruntun(tgl, tanggal());
  isi.classList.add('dua');
  tambah(isi, kepala(t('kebiasaan.judul'), 'kemajuan'),
    h('div', { class: 'daftar' }, h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, String(n)), h('span', {}, t('kebiasaan.beruntun'), h('br'), h('span', { class: 'kecil' }, t('kebiasaan.terbaik', { n: beruntunTerbaik(tgl) })))), h('p', {}, t('kebiasaan.libur'))),
      kartuLencana(lencana({ kerja, tulisan, bicara, kata }))),
    h('div', { class: 'daftar' }, sync.tersedia() && kartuKelompok(rapikanKode(undangan || localStorage.getItem('scores.undangan') || '')), kartuPengingat()));
}
