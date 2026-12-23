import { TES, tugas } from '../../js/format-tes.js';
import { bandKriteria, bandWritingIelts, cefr, kombinasiTarget, skorAkhir, skorBagian, skorButuh, skorLama, skorLangkah, skorSpeakingIbt, skorWritingIbt } from '../../js/konversi.js';

export default ({ sama, benar }) => {
  const i = (l, r, w, s) => skorAkhir('ielts-ac', { listening: l, reading: r, writing: w, speaking: s });
  sama('IELTS 7,75 menjadi 8', i(8.5, 8.5, 7, 7), 8);
  sama('IELTS 7,625 menjadi 7,5', i(8.5, 8, 7, 7), 7.5);
  sama('IELTS 6,25 menjadi 6,5', i(6.5, 6.5, 6, 6), 6.5);
  // skor satu bagian di simulasi
  const L = (...x) => skorLangkah(x);
  sama('simulasi: Writing IELTS, Task 2 berbobot dua kali', L({ jenis: 'task1', skor: 6 }, { jenis: 'task2', skor: 7.5 }), 7);
  sama('simulasi: Writing iBT ikut menghitung Build a Sentence', L({ jenis: 'susun', benar: 2, dari: 10 }, { jenis: 'email', skor: 6, tugas: 5 }, { jenis: 'diskusi', skor: 6, tugas: 5 }), 4);
  sama('simulasi: Speaking iBT dari wawancara', L({ jenis: 'ulang', benar: 3, dari: 7 }, { jenis: 'interview', skor: 4.5 }), 4.5);
  sama('simulasi: ada yang belum dinilai', [L({ jenis: 'task1', skor: 6 }, { jenis: 'task2', skor: null }), L({ jenis: 'latihan', skor: null })], [null, null]);
  sama('belum lengkap', skorAkhir('ielts-ac', { listening: 8 }), null);
  sama('iBT 5,25 menjadi 5,5', skorAkhir('ibt', { reading: 5.5, listening: 5.5, writing: 5, speaking: 5 }), 5.5);
  sama('ITP rata-rata kali sepuluh', skorAkhir('itp', { listening: 55, structure: 55, reading: 55 }), 550);
  sama('ITP tertinggi', skorAkhir('itp', { listening: 68, structure: 68, reading: 67 }), 677);
  sama('ITP terendah', skorAkhir('itp', { listening: 31, structure: 31, reading: 31 }), 310);
  for (const [b, n, band] of [['listening', 16, 5], ['listening', 35, 8], ['reading', 15, 5], ['reading', 30, 7]]) sama(`IELTS ${b} ${n}/40`, skorBagian('ielts-ac', b, n, 40), { skor: band, pasti: true });
  sama('GT 30/40 = 6', skorBagian('ielts-gt', 'reading', 30, 40), { skor: 6, pasti: true });
  sama('GT 38/40 bukan dari ielts.org', skorBagian('ielts-gt', 'reading', 38, 40), { skor: 8, pasti: false });
  sama('interpolasi berlabel perkiraan', skorBagian('ielts-ac', 'reading', 27, 40), { skor: 6.5, pasti: false });
  sama('sedikit soal selalu perkiraan', skorBagian('ielts-ac', 'reading', 6, 8).pasti, false);
  sama('semua benar', skorBagian('ielts-ac', 'listening', 40, 40).skor, 9);
  sama('nol benar', skorBagian('ielts-ac', 'listening', 0, 40).skor, 0);
  let lalu = -1;
  for (let n = 0; n <= 40; n++) { const { skor } = skorBagian('ielts-gt', 'reading', n, 40); benar(`GT tidak turun di ${n}`, skor >= lalu); lalu = skor; }
  sama('iBT reading 24/30 = 5', skorBagian('ibt', 'reading', 24, 30).skor, 5);
  sama('iBT reading 0', skorBagian('ibt', 'reading', 0, 30).skor, 1);
  sama('iBT writing penuh', skorWritingIbt(10, 5, 5), 6);
  sama('iBT writing 8+4+4 = 24/30', skorWritingIbt(8, 4, 4), 5);
  sama('iBT speaking 4,5 rata-rata', skorSpeakingIbt([4.5, 4.5]), 5.5);
  sama('band dibulatkan ke bawah', bandKriteria({ TR: 6.5, CC: 7, LR: 6.5, GRA: 6 }), 6.5);
  sama('kriteria yang belum dinilai dilewati', bandKriteria({ FC: 7, LR: 7, GRA: 6, P: null }), 6.5);
  sama('Task 2 berbobot dua', bandWritingIelts(6, 7.5), 7);
  sama('Speaking yang dibutuhkan', skorButuh('ielts-ac', 8, { listening: 8.5, reading: 8.5, writing: 7 }, 'speaking'), 7);
  sama('tidak mungkin', skorButuh('ielts-ac', 9, { listening: 6, reading: 6, writing: 6 }, 'speaking'), null);
  for (const [tes, target, lemah] of [['ielts-ac', 8, ['writing', 'speaking']], ['ibt', 5.5, ['writing', 'speaking']], ['itp', 550, ['listening']], ['ielts-gt', 7, []]]) {
    const k = kombinasiTarget(tes, target, lemah);
    benar(`kombinasi ${tes} mencapai target`, k.length > 0 && k.every((x) => skorAkhir(tes, x) >= target), JSON.stringify(k));
  }
  for (const [tes, a, b, l] of [['itp', 310, 677, 1], ['ielts-ac', 4, 9, 0.5], ['ibt', 1, 6, 0.5]]) for (let x = a; x <= b; x += l) for (const lemah of [[], [TES[tes].urutan[0]], ['writing', 'speaking']]) for (const k of kombinasiTarget(tes, x, lemah)) {
    const luar = TES[tes].urutan.filter((q) => { const [p, r] = TES[tes].bagian[q].skala || [TES[tes].skala.min, TES[tes].skala.max]; return k[q] < p || k[q] > r; });
    if (luar.length || skorAkhir(tes, k) < x) benar(`kombinasi ${tes} ${x} di dalam rentang`, false, JSON.stringify(k));
  }
  sama('CEFR', [cefr('ibt', 5.5), cefr('ibt', 4), cefr('itp', 620), cefr('itp', 542), cefr('ielts-ac', 8)], ['C1', 'B2', 'C1', 'B1', null]);
  sama('skala lama', [skorLama(5.5), skorLama(4)], [107, 72]);
  sama('ITP 140 soal, 115 menit', ['soal', 'menit'].map((k) => Object.values(TES.itp.bagian).reduce((a, b) => a + b[k], 0)), [140, 115]);
  sama('sub ITP sesuai jumlahnya', Object.values(TES.itp.bagian).filter((b) => b.sub).every((b) => Object.values(b.sub).reduce((x, y) => x + y) === b.soal), true);
  sama('kata minimum', [tugas('ielts-ac', 'task1').kata, tugas('ielts-gt', 'task2').kata, tugas('ibt', 'diskusi').kata], [150, 250, 100]);
};
