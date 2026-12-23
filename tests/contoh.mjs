// Data belajar contoh untuk potret layar dan uji. Bukan data sungguhan.
import { geser, tanggal } from '../js/util.js';

export function contoh(tes) {
  const hari = tanggal();
  const g = (n) => geser(hari, n);
  const bagian = { 'ielts-ac': ['listening', 'reading', 'writing', 'speaking'], 'ielts-gt': ['listening', 'reading', 'writing', 'speaking'], ibt: ['reading', 'listening', 'writing', 'speaking'], itp: ['listening', 'structure', 'reading'] }[tes];
  const awal = { 'ielts-ac': 6, 'ielts-gt': 6, ibt: 4, itp: 50 }[tes];
  const kerja = [6, 5, 4, 2, 1].map((n, i) => ({ id: `k${n}`, tes, bagian: bagian[i % bagian.length], paket: 'contoh', tgl: g(-n), detik: 1200, jenis: 'inti' }));
  const skor = bagian.flatMap((b, i) => [40, 25, 8].map((n, j) => ({ id: `s${i}${j}`, tes, bagian: b, tgl: g(-n), skor: awal + j * (tes === 'itp' ? 2 : 0.5), sumber: ['buku', 'chatbot', 'chatbot'][j], chatbot: j ? 'Claude' : undefined })));
  const jenis = { 'ielts-ac': 'task2', 'ielts-gt': 'task2', ibt: 'diskusi' }[tes];
  if (!jenis) return { tanggal: g(68), target: 550, isi: { kerja, skor } };
  const ibt = jenis === 'diskusi';
  const paket = ibt ? 'ibt-diskusi-001' : 'ielts-w2-001', judul = ibt ? 'Knowing Your Neighbors' : 'Practical Life Skills';
  const teks = 'I partly agree with this idea. School should teach some practical skills, because many young people leave without knowing how to manage money.\n\nFirst, a short course on budgeting would help. My cousin, for example, borrowed money in her first year of work because nobody had explained interest to her.\n\nHowever, lessons in science and history should not be cut too much, since families can teach cooking at home.';
  const nilai = (n) => (ibt ? { Tugas: n } : { TR: n + 0.5, CC: n, LR: n, GRA: n - 0.5 });
  const hasil = { tgl: g(-2), versi: 1, chatbot: 'Claude', skor: nilai(ibt ? 3.5 : 6), skorBagian: ibt ? 4.5 : 6, prioritas: ['Perjelas kalimat utama di paragraf kedua', 'Beri satu contoh yang lebih khusus', 'Periksa lagi artikel a dan the'], ulasan: 'Ulasan contoh.' };
  const tulisan = [
    { id: 'contoh-dinilai', tes, bagian: 'writing', jenis, paket, judul, tgl: g(-2), status: 'selesai', langkah: 'penuh', isi: teks, kerangka: {}, detik: 2300, versi: [{ isi: teks, tgl: g(-2), kata: 66, detik: 2300 }], hasil: [hasil] },
    { id: 'contoh-baru', tes, bagian: 'writing', jenis, paket, judul, tgl: g(-1), status: 'selesai', langkah: 'penuh', isi: teks, kerangka: {}, detik: 2300, versi: [{ isi: teks, tgl: g(-1), kata: 66, detik: 2300, kataTepat: 60 }], hasil: [] },
  ];
  const bicara = [{ id: 'contoh-bicara', tes, bagian: 'speaking', jenis: ibt ? 'interview' : 'set', paket: ibt ? 'ibt-i-001' : 'ielts-s-001', judul: ibt ? 'Getting Around Campus' : 'A Helpful Neighbour', tgl: g(-1), detik: 700, transkrip: '', hasil: [] }];
  return { tanggal: g(68), target: { 'ielts-ac': 8, 'ielts-gt': 7, ibt: 5.5 }[tes], isi: { kerja, skor, tulisan, bicara } };
}
