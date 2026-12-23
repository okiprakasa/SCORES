// Bacaan Reading: paragraf per kalimat, tanda pengguna, kutipan bukti, dan simpan kata dari ketukan.
import { catatKataSendiri } from './catat.js';
import { ikon } from './ikon.js';
import { cariKata } from './konten.js';
import { t } from './teks.js';
import { dialog, ganti, h, kabar } from './util.js';

const SINGKATAN = /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|vs|etc|No|approx|c|e\.g|i\.e)|\b[A-Z])\.$/;
/** Potong paragraf menjadi kalimat tanpa mengubah satu huruf pun: gabungannya sama dengan aslinya. */
export function kalimat(isi) {
  const hasil = [];
  let awal = 0;
  for (const m of isi.matchAll(/[.!?]+["”’')\]]*\s+(?=["“‘'([]*[A-Z0-9])|\n+/g)) {
    const akhir = m.index + m[0].length;
    if (m[0][0] !== '\n' && SINGKATAN.test(isi.slice(awal, m.index + 1))) continue;
    hasil.push(isi.slice(awal, akhir));
    awal = akhir;
  }
  if (awal < isi.length) hasil.push(isi.slice(awal));
  return hasil;
}
/** Subjudul di teks praktis: baris pendek sendirian sebelum isinya, tanpa tanda baca di ujungnya. */
export const subjudul = (sebelum, k) => /(?:^|\n\n)$/.test(sebelum) && /[^\n]\n$/.test(k) && k.length <= 60 && (/^[A-Z] {2}/.test(k) || !/^•|: |[.,:;!]\s*$/.test(k)); // iklan berhuruf: "A  Lost: grey cat"
/** Kata di titik ketukan, atau null. */
function kataDi(e) {
  const r = document.caretPositionFromPoint?.(e.clientX, e.clientY) || document.caretRangeFromPoint?.(e.clientX, e.clientY);
  const simpul = r?.offsetNode || r?.startContainer, i = r?.offset ?? r?.startOffset;
  if (simpul?.nodeType !== 3) return null;
  const kiri = /[\p{L}'’-]*$/u.exec(simpul.data.slice(0, i))[0], kanan = /^[\p{L}'’-]*/u.exec(simpul.data.slice(i))[0];
  const kata = (kiri + kanan).replace(/^['’-]+|['’-]+$/g, '');
  return kata.length > 1 ? kata : null;
}
/** Dialog simpan kata ke daftar ulang. true bila tersimpan. */
export async function simpanKata(kata, contoh) {
  const ada = kata && await cariKata(kata.toLowerCase()).catch(() => null);
  const k = h('input', { id: 'kata-baru', value: ada?.k || kata.toLowerCase(), lang: 'en', autocapitalize: 'off', maxlength: 60 });
  const arti = h('input', { id: 'arti-baru', maxlength: 120, placeholder: t('kata.artiContoh') });
  arti.value = ada?.arti || '';
  const v = await dialog(t('kata.simpan'), h('div', { class: 'daftar' }, h('div', { class: 'isian' }, h('label', { for: 'kata-baru' }, t('kata.kata')), k), h('div', { class: 'isian' }, h('label', { for: 'arti-baru' }, t('kata.arti')), arti), contoh && h('p', { class: 'kecil redup', lang: 'en' }, contoh)), [{ teks: t('umum.batal'), nilai: null }, { teks: t('kata.simpanTombol'), nilai: () => ({ k: k.value.trim().toLowerCase(), arti: arti.value.trim() }), utama: true }]);
  if (!v?.k) return false;
  const baru = await catatKataSendiri({ ...v, contoh });
  kabar(t(baru ? 'kata.tersimpan' : 'kata.sudahAda', { k: v.k }));
  return baru;
}

/** teks: [{ p, judul, isi }]. tanda: Set kunci kalimat ("A.2"). Mengembalikan { el, bukti(s) }. */
export function bacaan({ teks, berhuruf = true, tanda = new Set(), saatTanda = () => {}, bolehKata = true }) {
  const bilah = h('div', { class: 'alat-baca', hidden: true, role: 'toolbar', 'aria-label': t('soal.alatBaca') });
  const peta = new Map();
  const tutup = () => { bilah.hidden = true; el.querySelector('.kini')?.classList.remove('kini'); };
  const ketuk = (e, kunci, isi, span) => {
    if (!getSelection().isCollapsed) return;
    const kata = bolehKata && kataDi(e);
    el.querySelector('.kini')?.classList.remove('kini');
    span.classList.add('kini');
    bilah.hidden = false;
    ganti(bilah,
      h('button', { class: 'tombol', onclick: () => { if (tanda.has(kunci)) tanda.delete(kunci); else tanda.add(kunci); span.classList.toggle('ditandai', tanda.has(kunci)); saatTanda(tanda); tutup(); } }, t(tanda.has(kunci) ? 'soal.hapusTanda' : 'soal.tandai')),
      kata && h('button', { class: 'tombol', onclick: () => { tutup(); simpanKata(kata, isi.trim()); } }, ikon('tambah', 20), t('soal.simpanKata', { kata })),
      h('button', { class: 'bulat', 'aria-label': t('soal.tutupAlat'), onclick: tutup }, ikon('tutup', 20)));
  };
  const el = h('div', { class: 'soal-teks bacaan', lang: 'en' }, teks.map((x) => {
    let letak = 0;
    const bagian = kalimat(x.isi).map((k, i) => {
      const kunci = `${x.p}.${i}`;
      const span = h('span', { class: `${tanda.has(kunci) ? 'ditandai' : ''} ${subjudul(x.isi.slice(0, letak), k) ? 'subjudul' : ''}`, onclick: (e) => ketuk(e, kunci, k, span) }, k);
      peta.set(kunci, { span, p: x.p, awal: letak, akhir: letak + k.length });
      letak += k.length;
      return span;
    });
    return [x.judul && h('h2', {}, x.judul), h('p', { class: `paragraf ${x.isi.includes('\n') ? 'berbaris' : ''}` }, berhuruf && h('b', { class: 'huruf' }, x.huruf ?? x.p), bagian)];
  }), bilah);
  /** Sorot kalimat yang memuat bukti, dan kembalikan kalimat pertamanya untuk digulir. */
  const bukti = (b) => {
    for (const { span } of peta.values()) span.classList.remove('bukti');
    const isi = teks.find((x) => x.p === b.p)?.isi || '';
    const rapat = b.kutip.trim().split(/\s+/).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
    const m = new RegExp(rapat).exec(isi);
    if (!m) return null;
    const kena = [...peta.values()].filter((x) => x.p === b.p && x.awal < m.index + m[0].length && x.akhir > m.index);
    kena.forEach((x) => x.span.classList.add('bukti'));
    return kena[0]?.span || null;
  };
  return { el, bukti };
}
