// Editor Writing: soal, waktu, jumlah kata, simpan otomatis, dan langkah berpemandu untuk Task 2.
// Alamat: #/tulis/<paket>/<langkah>/<ref>. langkah: penuh, kerangka, isi, ulang.
import { rayakanLatihan } from './raya.js';
import { buka } from './app.js';
import { catatKerja } from './catat.js';
import { db } from './db.js';
import { AKTIVITAS, TES, tugas } from './format-tes.js';
import { gambarData } from './grafik.js';
import { bilah, paragraf } from './komponen.js';
import { bukaPaket } from './konten.js';
import { pewaktu } from './pewaktu.js';
import { tesKini } from './setelan.js';
import { bahasa, t } from './teks.js';
import { dialog, h, hitungKata, id, kabar, tambah, tanggal } from './util.js';

const KERANGKA = ['posisi', 'ide1', 'bukti1', 'ide2', 'bukti2'];
export const POLOS = { spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', autocomplete: 'off', lang: 'en', 'data-gramm': 'false' };

/** Soal Writing, dipakai editor dan layar penilaian. */
export function gambarSoal(s) {
  return h('div', { class: 'soal-teks', lang: 'en' },
    s.guru && h('p', {}, h('strong', {}, s.guru)), paragraf(s.tanya),
    s.poin && h('ul', {}, s.poin.map((p) => h('li', {}, p))),
    s.jenis === 'surat' && h('p', {}, 'You do not need to include any addresses.'),
    s.kepada && h('p', {}, h('strong', {}, 'To: '), s.kepada, h('br'), h('strong', {}, 'Subject: '), s.perihal),
    s.teman && s.teman.map((x) => h('p', { class: 'teman' }, h('strong', {}, `${x.nama}: `), x.isi)),
    s.data && gambarData(s.data));
}
const masukanUlang = (x) => { const n = x.hasil?.at(-1); return n && h('section', { class: 'catatan' }, h('h2', {}, t('tulis.perbaikan')), h('ol', {}, n.prioritas.map((p) => h('li', {}, p)))); };

export async function tampil(isi, [idPaket, langkah = 'penuh', ref]) {
  const paket = await bukaPaket(idPaket);
  const soal = paket.soal[0];
  const { tes: tesSetelan } = tesKini();
  const semua = await db.semua('tulisan');
  const tes = paket.tes.includes(tesSetelan) ? tesSetelan : paket.tes[0];
  let x = (ref && semua.find((w) => w.id === ref)) || semua.filter((w) => w.paket === idPaket && w.status === 'tulis').sort((a, b) => b._u - a._u)[0];
  if (x?.status === 'selesai' && langkah !== 'ulang') { buka(`nilai/tulisan/${x.id}`, { ganti: true }); return null; }
  if (x?.langkah === 'kerangka' && ['penuh', 'kerangka'].includes(langkah)) langkah = x.kerangkaJadi ? 'isi' : 'kerangka';
  if (!x) x = { id: id(), tes, bagian: 'writing', jenis: soal.jenis, paket: idPaket, judul: paket.judul, tgl: tanggal(), status: 'tulis', langkah, isi: '', kerangka: {}, detik: 0, versi: [], hasil: [] };
  if (langkah === 'ulang' && x.status === 'selesai') x = { ...x, status: 'tulis', langkah: 'ulang', isi: x.versi.at(-1)?.isi || x.isi, detik: 0 };
  const aturan = tugas(x.tes, soal.jenis);
  const menit = ['kerangka', 'isi', 'ulang'].includes(langkah) ? AKTIVITAS[TES[x.tes].keluarga].writing.find((a) => a.jenis === soal.jenis && (langkah === 'ulang' || a.langkah === langkah))?.menit ?? aturan.menit : aturan.menit;
  const kali = langkah === 'isi' ? 'detikIsi' : 'detik'; // waktu kerangka dan isi dihitung sendiri

  // ---- simpan
  let kotor = false, jam = null, simpanan = Promise.resolve();
  const status = h('span', { class: 'kecil redup', role: 'status' });
  const w = pewaktu({ batas: menit * 60, awal: x[kali] || 0, saatHabis: () => { x.kataTepat ??= hitungKata(x.isi); kabar(t('tulis.waktuHabis'), { lama: 6000 }); } });
  const tulisKeDb = () => { kotor = false; x[kali] = w.detik(); return db.simpan('tulisan', x).then((r) => { x._u = r._u; status.textContent = t('tulis.tersimpan'); }, () => { kotor = true; status.textContent = t('tulis.gagalSimpan'); }); };
  /** Hanya menyimpan bila ada ketikan di layar ini. Bila sinkronisasi sudah memasukkan versi lebih baru, ketikan disimpan sebagai tulisan terpisah. */
  const simpan = () => {
    clearTimeout(jam); jam = null;
    if (!kotor) return simpanan;
    simpanan = simpanan.then(async () => {
      const kini = x._u && (await db.ambil('tulisan', x.id));
      if (kini && kini._u > x._u) { const { _u, _k, ...isiKu } = x; x = { ...isiKu, id: id(), hasil: [], versi: x.versi }; kabar(t('tulis.duaPerangkat'), { lama: 8000 }); }
      if (kotor) await tulisKeDb();
    });
    return simpanan;
  };
  const berubah = () => { kotor = true; status.textContent = ''; jam ||= setTimeout(simpan, 2500); }; // paling lama 2,5 detik setelah ketikan pertama
  const tutupPaksa = () => { if (kotor) tulisKeDb(); }; // halaman hampir ditutup: tidak sempat memeriksa apa pun
  const sembunyi = () => { if (document.hidden) simpan(); };
  document.addEventListener('visibilitychange', sembunyi);
  addEventListener('pagehide', tutupPaksa);

  // ---- layar
  const minimum = aturan.kata;
  const kata = h('span', { class: 'label angka' });
  const hitung = () => { const n = hitungKata(x.isi); kata.textContent = minimum ? t('tulis.kataDari', { n, min: minimum }) : t('tulis.kata', { n }); kata.classList.toggle('cukup', n >= minimum); };
  const area = h('textarea', { class: 'tulis', id: 'tulisan', ...POLOS, 'aria-label': t('tulis.jawaban'), oninput: () => { x.isi = area.value; hitung(); berubah(); } });
  area.value = x.isi;
  const kolom = (k, baris = 2) => { const a = h('textarea', { id: `k-${k}`, rows: baris, ...POLOS, oninput: () => { x.kerangka = { ...x.kerangka, [k]: a.value }; berubah(); } }); a.value = x.kerangka[k] || ''; return h('div', { class: 'isian' }, h('label', { for: `k-${k}` }, t(`tulis.k.${k}`)), a); };

  const selesai = async () => {
    const n = hitungKata(x.isi);
    if (langkah === 'kerangka') {
      if (!x.kerangka.posisi?.trim() || !x.kerangka.ide1?.trim()) { kabar(t('tulis.kerangkaKosong')); return; }
      x.kerangkaJadi = true; kotor = true;
      await simpan();
      await catatKerja({ tes: x.tes, bagian: 'writing', jenis: x.jenis, langkah, paket: idPaket, ref: x.id, detik: w.detik() });
      if (await dialog(t('tulis.kerangkaSimpan'), t('tulis.kerangkaJelas'), [{ teks: t('tulis.nanti'), nilai: false }, { teks: t('tulis.lanjutIsi'), nilai: true, utama: true }])) buka(`tulis/${idPaket}/isi/${x.id}`); else buka('hari-ini');
      return;
    }
    if (!n) { kabar(t('tulis.kosong')); return; }
    if (minimum && n < minimum && !(await dialog(t('tulis.kurangKata'), t('tulis.kurangJelas', { n, min: minimum }), [{ teks: t('tulis.tetapSelesai'), nilai: true }, { teks: t('tulis.lanjutMenulis'), nilai: false, utama: true }]))) return;
    const detik = (x.detik || 0) * (langkah === 'isi') + w.detik();
    x.versi = [...x.versi, { isi: x.isi, tgl: tanggal(), kata: n, detik, ...(x.kataTepat != null && { kataTepat: x.kataTepat }) }];
    x.status = 'selesai'; delete x.kataTepat; kotor = true;
    await simpan();
    await catatKerja({ tes: x.tes, bagian: 'writing', jenis: x.jenis, ...(langkah !== 'penuh' && { langkah }), paket: idPaket, ref: x.id, detik: w.detik() });
    rayakanLatihan();
    buka(`nilai/tulisan/${x.id}`, { ganti: true });
  };
  hitung();
  isi.classList.add('dua', 'kerja');
  tambah(isi,
    h('div', { class: 'lebar' }, bilah(paket.judul, 'hari-ini', kata, w.el)),
    h('div', { class: 'daftar soal-samping' },
      langkah === 'ulang' && masukanUlang(x),
      h('details', { class: 'kartu', open: true }, h('summary', {}, t(`jenis.${soal.jenis}`), h('span', { class: 'kecil redup' }, ` · ${t('umum.menit', { n: menit })}`)), gambarSoal(soal)),
      langkah === 'isi' && h('details', { class: 'kartu', open: true }, h('summary', {}, t('tulis.kerangka')), h('dl', { lang: 'en' }, KERANGKA.filter((k) => x.kerangka[k]).flatMap((k) => [h('dt', { lang: bahasa() }, t(`tulis.k.${k}`)), h('dd', {}, x.kerangka[k])])))),
    h('div', { class: 'daftar' },
      langkah === 'kerangka' && [h('p', { class: 'redup' }, t('tulis.kerangkaPandu')), KERANGKA.map((k) => kolom(k)), h('h2', {}, t('tulis.pembuka'))],
      langkah === 'isi' && h('p', { class: 'redup' }, t('tulis.isiPandu')),
      area,
      h('div', { class: 'baris' }, h('span', { class: 'tumbuh' }, status), h('button', { class: 'tombol utama', onclick: selesai }, t(langkah === 'kerangka' ? 'tulis.simpanKerangka' : 'tulis.selesai')))));
  return { fokus: true, bersih: async () => { document.removeEventListener('visibilitychange', sembunyi); removeEventListener('pagehide', tutupPaksa); w.henti(); await simpan(); } };
}
