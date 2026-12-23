// Data belajar contoh untuk potret layar dan uji. Bukan data sungguhan.
import { geser, tanggal } from '../js/util.js';

export function contoh(tes) {
  const hari = tanggal();
  const g = (n) => geser(hari, n);
  const bagian = { 'ielts-ac': ['listening', 'reading', 'writing', 'speaking'], 'ielts-gt': ['listening', 'reading', 'writing', 'speaking'], ibt: ['reading', 'listening', 'writing', 'speaking'], itp: ['listening', 'structure', 'reading'] }[tes];
  const awal = { 'ielts-ac': 6, 'ielts-gt': 6, ibt: 4, itp: 50 }[tes];
  const kerja = [6, 5, 4, 2, 1].map((n, i) => ({ id: `k${n}`, tes, bagian: bagian[i % bagian.length], paket: 'contoh', tgl: g(-n), detik: 1200, jenis: 'inti' }));
  const skor = bagian.flatMap((b, i) => [40, 25, 8].map((n, j) => ({ id: `s${i}${j}`, tes, bagian: b, tgl: g(-n), skor: awal + j * (tes === 'itp' ? 2 : 0.5), sumber: ['buku', 'chatbot', 'chatbot'][j], chatbot: j ? 'Claude' : undefined })));
  return { tanggal: g(68), target: { 'ielts-ac': 8, 'ielts-gt': 7, ibt: 5.5, itp: 550 }[tes], isi: { kerja, skor } };
}
