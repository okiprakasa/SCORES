// Layar pertama: masuk dengan Google (wajib), lalu isian awal: nama panggilan, tes, tanggal tes, target, dan bagian lemah.
import { KODE_TES, TES, bagianTes } from './format-tes.js';
import { setelan, ubahSetelan, ubahTes } from './setelan.js';
import { db, mintaTetap } from './db.js';
import { buka } from './app.js';
import { tautanDokumen } from './komponen.js';
import { tombolPasang } from './pasang.js';
import * as sync from './sync.js';
import { tombolMasuk } from './tombol-masuk.js';
import { bahasa, setBahasa, t } from './teks.js';
import { ganti, h, kabar, tambah, tanggal, unduh } from './util.js';

const TARGET = { band: [5, 9, 0.5, 7], skala6: [3, 6, 0.5, 5], jumlah: [400, 670, 10, 550] };
export function pilihanTarget(tes, kini) {
  const [a, b, langkah, bawaan] = TARGET[TES[tes].hitung];
  const isi = [];
  for (let x = a; x <= b; x += langkah) isi.push(h('option', { value: String(x), selected: x === (kini ?? bawaan) }, langkah < 1 ? x.toFixed(1) : String(x)));
  return isi;
}
const kepala = () => h('div', { class: 'baris' }, h('img', { src: 'icons/ikon.svg', width: 44, height: 44, alt: '' }), h('strong', { class: 'tumbuh' }, 'SCORES'),
  h('button', { class: 'pil', lang: bahasa() === 'id' ? 'en' : 'id', onclick: () => { setBahasa(bahasa() === 'id' ? 'en' : 'id'); location.reload(); } }, bahasa() === 'id' ? 'English' : 'Indonesia'));
export const tombolUnduh = () => h('button', { class: 'tombol', onclick: async () => unduh(`scores-${tanggal()}.json`, new Blob([JSON.stringify(await db.ekspor(), null, 1)], { type: 'application/json' })) }, t('setelan.unduhData'));
async function layarMasuk(isi) {
  const dataLama = !!setelan().tes && !(await db.kv('pemilik')); // dipakai sebelum masuk diwajibkan. Data milik akun lain tidak ditawarkan di sini
  tambah(isi, kepala(), h('h1', {}, t('mulai.judul')), h('p', { class: 'redup' }, t('mulai.masukJelas')),
    h('div', { class: 'daftar' }, ...tombolMasuk({ kelas: 'besar penuh', ke: '#/hari-ini' }), h('p', { class: 'kecil redup' }, t('mulai.masukSiapa')),
      h('p', { class: 'kecil redup' }, t('mulai.setuju'), ' ', tautanDokumen('ketentuan'), ' ', t('mulai.dan'), ' ', tautanDokumen('privasi'), '.')),
    dataLama && h('div', { class: 'kartu' }, h('p', {}, t('mulai.dataLama')), tombolUnduh()), tombolPasang('penuh'));
}
/** Akun yang sedang masuk dan jalan keluarnya, supaya yang salah memilih akun tidak buntu di isian awal. */
function akunIni() {
  const wadah = h('div', { class: 'baris' });
  const coba = () => sync.siapkan().then(() => {
    const u = sync.akun();
    if (!u) return;
    ganti(wadah, h('p', { class: 'kecil redup tumbuh' }, t('mulai.sebagai', { email: u.email })), h('button', { type: 'button', class: 'tombol', onclick: async (e) => {
      const tombol = e.currentTarget;
      tombol.disabled = true;
      const sisa = await sync.keluar().finally(() => { tombol.disabled = false; });
      if (sisa) { kabar(t(sync.ditolak() ? 'setelan.tertahan' : 'setelan.belumTerkirim', { n: sisa }), { lama: 6000 }); return; }
      history.replaceState(null, '', '#/mulai');
      location.reload();
    } }, t('setelan.gantiAkun')));
  }, () => addEventListener('online', coba, { once: true })); // tanpa internet: isian awal tetap bisa dipakai
  coba();
  return wadah;
}
export async function tampil(isi) {
  if (await sync.terkunci()) { await layarMasuk(isi); return; }
  const masuk = sync.tersedia();
  const s = setelan();
  const data = { nama: s.nama, tes: null, tanggal: '', target: null, lemah: [] };
  const rinci = h('div', { class: 'kartu', hidden: true });
  const galat = h('p', { class: 'galat', role: 'alert' });
  const gambarRinci = () => {
    data.lemah = bagianTes(data.tes).filter((b) => ['writing', 'speaking'].includes(b));
    data.target = null;
    ganti(rinci,
      h('div', { class: 'isian' }, h('label', { for: 'tgl' }, t('mulai.tanggal')), h('input', { id: 'tgl', type: 'date', min: tanggal(), onchange: (e) => { data.tanggal = e.target.value; } }), h('span', { class: 'kecil redup' }, t('mulai.tanggalKosong'))),
      h('div', { class: 'isian' }, h('label', { for: 'target' }, t('mulai.target')), h('select', { id: 'target', onchange: (e) => { data.target = +e.target.value; } }, pilihanTarget(data.tes))),
      h('fieldset', {}, h('legend', {}, t('mulai.lemah')), h('span', { class: 'kecil redup' }, t('mulai.lemahJelas')),
        h('div', { class: 'bungkus' }, bagianTes(data.tes).map((b) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(data.lemah.includes(b)), onclick: (e) => {
          data.lemah = data.lemah.includes(b) ? data.lemah.filter((x) => x !== b) : [...data.lemah, b];
          e.currentTarget.setAttribute('aria-pressed', String(data.lemah.includes(b)));
        } }, t(`bagian.${b}`))))));
    rinci.hidden = false;
  };
  tambah(isi,
    kepala(),
    h('h1', {}, t(masuk ? 'mulai.judulMasuk' : 'mulai.judul')),
    h('p', { class: 'redup' }, t(masuk ? 'mulai.sekaliSaja' : 'mulai.pengantar')),
    masuk ? akunIni() : h('a', { class: 'tautan', href: '#/setelan' }, t('mulai.punyaData')),
    h('form', { class: 'daftar', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      if (!data.nama.trim() || !data.tes) { galat.textContent = t(data.tes ? 'mulai.isiNama' : 'mulai.isiTes'); return; }
      await ubahSetelan({ nama: data.nama.trim().slice(0, 30) });
      await ubahTes(data.tes, { tanggal: data.tanggal || null, target: data.target ?? TARGET[TES[data.tes].hitung][3], lemah: data.lemah });
      mintaTetap();
      buka(sync.tersedia() && localStorage.getItem('scores.undangan') ? 'kebiasaan' : 'hari-ini', { ganti: true });
    } },
    h('div', { class: 'kartu' },
      h('div', { class: 'isian' }, h('label', { for: 'nama' }, t('mulai.nama')), h('input', { id: 'nama', autocomplete: 'given-name', maxlength: 30, value: s.nama, oninput: (e) => { data.nama = e.target.value; } })),
      h('fieldset', {}, h('legend', {}, t('mulai.tes')), KODE_TES.map((k) => h('label', { class: 'pilihan' }, h('input', { type: 'radio', name: 'tes', value: k, onchange: () => { data.tes = k; galat.textContent = ''; gambarRinci(); } }), h('span', {}, h('strong', {}, TES[k].nama), h('br'), h('span', { class: 'kecil redup' }, t(`tes.${k}`))))))),
    rinci, galat,
    h('button', { class: 'tombol utama besar penuh' }, t('mulai.simpan'))), !masuk && tombolPasang('penuh'));
}
