// Perhitungan skor. Logika murni. Tabel resmi disebutkan sumbernya; selain itu hasilnya perkiraan (pasti: false).
// IELTS: https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail
// TOEFL iBT: Tabel 3 di https://www.ets.org/pdfs/toefl/toefl-ibt-test-overview.pdf
// TOEFL ITP: rentang skala di https://www.ets.org/toefl/itp/test-content.html. Diperiksa 23 Desember 2026.
import { TES } from './format-tes.js';

/** Jumlah benar rata-rata dari 40 untuk tiap band. Hanya band ini yang resmi. */
const IELTS = {
  listening: { 5: 16, 6: 23, 7: 30, 8: 35 },
  'reading-ac': { 5: 15, 6: 23, 7: 30, 8: 35 },
  'reading-gt': { 4: 15, 5: 23, 6: 30, 7: 35, 8: 38 }, // 8 dari mitra tes, bukan ielts.org
};
/** Batas bawah skala lama untuk tiap skor 1-6. */
const IBT = {
  reading: { 6: 29, 5.5: 27, 5: 24, 4.5: 22, 4: 18, 3.5: 12, 3: 6, 2.5: 4, 2: 3, 1.5: 2, 1: 0 },
  listening: { 6: 28, 5.5: 26, 5: 22, 4.5: 20, 4: 17, 3.5: 13, 3: 9, 2.5: 6, 2: 4, 1.5: 2, 1: 0 },
  writing: { 6: 29, 5.5: 27, 5: 24, 4.5: 21, 4: 17, 3.5: 15, 3: 13, 2.5: 11, 2: 7, 1.5: 3, 1: 0 },
  speaking: { 6: 28, 5.5: 27, 5: 25, 4.5: 23, 4: 20, 3.5: 18, 3: 16, 2.5: 13, 2: 10, 1.5: 5, 1: 0 },
  total: { 6: 114, 5.5: 107, 5: 95, 4.5: 86, 4: 72, 3.5: 58, 3: 44, 2.5: 34, 2: 24, 1.5: 12, 1: 0 },
};
const CEFR_IBT = [[6, 'C2'], [5, 'C1'], [4, 'B2'], [3, 'B1'], [2, 'A2'], [1, 'A1']];
const CEFR_ITP = [[620, 'C1'], [543, 'B2'], [433, 'B1'], [343, 'A2']];

const jumlahan = (tes) => TES[tes].hitung === 'jumlah';
const batas = (tes, b) => (jumlahan(tes) ? TES[tes].bagian[b].skala : [TES[tes].skala.min, TES[tes].skala.max]);
const setengah = (x) => Math.round(x * 2) / 2; // ,25 naik ke ,5 dan ,75 naik ke bilangan bulat, sesuai aturan kedua tes
const jepit = (x, a, b) => Math.min(b, Math.max(a, x));

function bandIelts(tabel, benar) {
  const titik = [[0, 0], ...Object.entries(tabel).map(([b, n]) => [n, +b]).sort((a, b) => a[0] - b[0]), [40, 9]];
  const i = titik.findIndex(([n]) => n >= benar);
  if (i <= 0) return titik[0][1];
  const [[n0, b0], [n1, b1]] = [titik[i - 1], titik[i]];
  return Math.floor((b0 + ((benar - n0) / (n1 - n0)) * (b1 - b0)) * 2) / 2; // ke bawah, supaya tidak menjanjikan lebih
}
const skorIbt = (bagian, nilai30) => +Object.entries(IBT[bagian]).filter(([, n]) => nilai30 >= n).map(([s]) => s).sort((a, b) => b - a)[0];

/** Skor satu bagian dari jumlah benar. { skor, pasti }: pasti hanya bila tepat pada angka resmi. */
export function skorBagian(tes, bagian, benar, dari) {
  if (!(dari > 0)) return null;
  const porsi = jepit(benar / dari, 0, 1);
  if (TES[tes].hitung === 'band') {
    const kunci = TES[tes].bagian[bagian]?.tabel || bagian;
    const tabel = IELTS[kunci];
    if (!tabel) return null;
    const n = Math.floor(porsi * 40 + 1e-9);
    return { skor: bandIelts(tabel, n), pasti: dari === 40 && Object.entries(tabel).some(([b, x]) => x === n && !(kunci === 'reading-gt' && b === '8')) };
  }
  if (TES[tes].hitung === 'skala6') return { skor: skorIbt(bagian, Math.floor(porsi * 30 + 1e-9)), pasti: false };
  const [a, b] = batas(tes, bagian);
  return { skor: Math.round(a + porsi * (b - a)), pasti: false };
}

/** Writing iBT: Build a Sentence (0-10) + email (0-5) + diskusi (0-5). Speaking iBT: 11 tugas, masing-masing 0-5. */
export const skorWritingIbt = (susun, email, diskusi) => skorIbt('writing', Math.floor(((susun + email + diskusi) / 20) * 30 + 1e-9));
export const skorSpeakingIbt = (nilai) => (nilai.length ? skorIbt('speaking', Math.floor((nilai.reduce((a, b) => a + b, 0) / (nilai.length * 5)) * 30 + 1e-9)) : null);
/** Skor tugas 0-5 ke skala 1-6, untuk satu tugas saja. */
export const skorTugasIbt = (bagian, nilai) => skorIbt(bagian, Math.floor((nilai / 5) * 30 + 1e-9));

/** Band satu tugas IELTS dari kriterianya, dan band Writing dengan Task 2 berbobot dua kali. */
export const bandKriteria = (nilai) => { const n = Object.values(nilai).filter((x) => x != null); return n.length ? Math.floor((n.reduce((a, b) => a + b, 0) / n.length) * 2) / 2 : null; };
export const bandWritingIelts = (task1, task2) => setengah((task1 + 2 * task2) / 3);

/** Skor satu bagian dari langkah simulasinya, atau null bila ada yang belum dinilai. langkah: [{ jenis, skor, tugas (0-5), benar, dari }]. Dengar dan ulangi dinilai sendiri, jadi tidak ikut. */
export function skorLangkah(langkah) {
  const x = Object.fromEntries(langkah.map((l) => [l.jenis, l])), pertama = x.task1 || x.surat;
  const dinilai = langkah.filter((l) => !['susun', 'ulang'].includes(l.jenis));
  if (!dinilai.length || dinilai.some((l) => l.skor == null)) return null;
  if (pertama && x.task2) return bandWritingIelts(pertama.skor, x.task2.skor);
  if (x.email && x.diskusi && x.susun?.dari) return x.email.tugas == null || x.diskusi.tugas == null ? null : skorWritingIbt((x.susun.benar / x.susun.dari) * 10, x.email.tugas, x.diskusi.tugas);
  return Math.round((dinilai.reduce((a, l) => a + l.skor, 0) / dinilai.length) * 2) / 2;
}
/** Skor akhir dari skor semua bagian, atau null bila belum lengkap. */
export function skorAkhir(tes, skor) {
  const n = TES[tes].urutan.map((b) => skor[b]);
  if (n.some((x) => x == null)) return null;
  const jumlah = n.reduce((a, b) => a + b, 0);
  return jumlahan(tes) ? Math.round((jumlah * 10) / 3) : setengah(jumlah / n.length);
}
/** Skor terendah satu bagian supaya target tercapai bila bagian lain seperti di skor. null bila tidak mungkin. */
export function skorButuh(tes, target, skor, bagian) {
  const [a, b] = batas(tes, bagian);
  for (let x = a; x <= b; x += TES[tes].skala.langkah) if (skorAkhir(tes, { ...skor, [bagian]: x }) >= target) return x;
  return null;
}
/** Kombinasi yang mencapai target: semua sama rata, lalu bagian lemah makin rendah dan bagian lain makin tinggi. */
export function kombinasiTarget(tes, target, lemah = []) {
  const { urutan } = TES[tes];
  const langkah = jumlahan(tes) ? 2 : 0.5;
  const rata = jumlahan(tes) ? Math.ceil((target * 3) / 10 / 3) : target;
  const hasil = [];
  for (let turun = 0; turun <= 4 && hasil.length < 3; turun++) {
    const skor = Object.fromEntries(urutan.map((b) => [b, jepit(rata - (lemah.includes(b) ? turun * langkah : 0), ...batas(tes, b))]));
    const kuat = urutan.filter((b) => !lemah.includes(b));
    for (let i = 0; skorAkhir(tes, skor) < target && i < 60; i++) {
      const b = kuat.filter((x) => skor[x] < batas(tes, x)[1]).sort((x, y) => skor[x] - skor[y])[0];
      if (!b) break;
      skor[b] = Math.min(skor[b] + langkah, batas(tes, b)[1]);
    }
    if (skorAkhir(tes, skor) >= target && !hasil.some((h) => urutan.every((b) => h[b] === skor[b]))) hasil.push(skor);
    if (!lemah.length || !kuat.length) break;
  }
  return hasil;
}
export function cefr(tes, skor) {
  const tabel = { skala6: CEFR_IBT, jumlah: CEFR_ITP }[TES[tes].hitung];
  return tabel?.find(([n]) => skor >= n)?.[1] ?? null;
}
/** Batas bawah skala lama 0-120. */
export const skorLama = (skor) => IBT.total[skor] ?? null;
