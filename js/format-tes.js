// Satu-satunya tempat angka format tes: jumlah soal, waktu, tugas, dan skala. Diperiksa 23 Desember 2026.
// pasti: false = angka lazim yang tidak disebut di dokumen resmi yang diperiksa, jadi layar menampilkannya sebagai perkiraan.

export const SUMBER = {
  ielts: ['https://ielts.org/take-a-test/test-types/ielts-academic-test', 'https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail'],
  ibt: ['https://www.ets.org/content/dam/ets-org/pdfs/toefl/toefl-ibt-test-specifications-2026.pdf', 'https://www.ets.org/pdfs/toefl/toefl-ibt-test-overview.pdf'],
  itp: ['https://www.ets.org/toefl/itp/test-content.html', 'https://www.ets.org/content/dam/ets-org/pdfs/toefl-itp-test-taker-handbook.pdf'],
};

const IELTS_LISTENING = { soal: 40, menit: 30, kelompok: 4, periksa: { menit: 2, pasti: false } };
const IELTS_SPEAKING = {
  menit: 14,
  tugas: {
    part1: { menit: 5, detik: 30 }, // detik = anjuran per jawaban
    part2: { siap: 60, detik: 120 },
    part3: { menit: 5, detik: 45 },
  },
  kriteria: ['FC', 'LR', 'GRA', 'P'],
};
const ieltsWriting = (task1) => ({
  menit: 60,
  tugas: { [task1]: { menit: 20, kata: 150, bobot: 1 }, task2: { menit: 40, kata: 250, bobot: 2 } },
  kriteria: { [task1]: ['TA', 'CC', 'LR', 'GRA'], task2: ['TR', 'CC', 'LR', 'GRA'] },
});
const SKALA_IELTS = { min: 0, max: 9, langkah: 0.5 };

export const TES = {
  'ielts-ac': {
    nama: 'IELTS Academic', keluarga: 'ielts', hitung: 'band', skala: SKALA_IELTS, kriteria: { min: 0, max: 9, langkah: 0.5 },
    urutan: ['listening', 'reading', 'writing', 'speaking'],
    bagian: { listening: IELTS_LISTENING, reading: { tabel: 'reading-ac', soal: 40, menit: 60, teks: 3, kata: [2150, 2750] }, writing: ieltsWriting('task1'), speaking: IELTS_SPEAKING },
  },
  'ielts-gt': {
    nama: 'IELTS General Training', keluarga: 'ielts', hitung: 'band', skala: SKALA_IELTS, kriteria: { min: 0, max: 9, langkah: 0.5 },
    urutan: ['listening', 'reading', 'writing', 'speaking'],
    bagian: { listening: IELTS_LISTENING, reading: { tabel: 'reading-gt', soal: 40, menit: 60, teks: [5, 6], kelompok: 3 }, writing: ieltsWriting('surat'), speaking: IELTS_SPEAKING },
  },
  ibt: {
    nama: 'TOEFL iBT', keluarga: 'ibt', hitung: 'skala6', skala: { min: 1, max: 6, langkah: 0.5 }, kriteria: { min: 0, max: 5, langkah: 0.5 },
    urutan: ['reading', 'listening', 'writing', 'speaking'],
    bagian: {
      // dua tahap: tahap 1 lalu tahap 2 yang lebih mudah atau lebih sulit. Batasnya buatan SCORES, tidak tercantum di dokumen ETS
      reading: { soal: 50, menit: 30, tahap: { satu: 20, mudah: 9, sulit: 9 }, batasTahap: 0.6 },
      listening: { soal: 47, menit: 29, tahap: { satu: 18, mudah: 7, sulit: 11 }, batasTahap: 0.6 },
      writing: {
        menit: 23, tugas: { susun: { soal: 10, menit: 6 }, email: { menit: 7, kata: 100, pasti: false }, diskusi: { menit: 10, kata: 100 } },
        kriteria: { email: ['Tugas'], diskusi: ['Tugas'] },
      },
      speaking: { menit: 8, tugas: { ulang: { soal: 7, detik: 10 }, interview: { soal: 4, detik: 45 } }, kriteria: ['Tugas'] },
    },
  },
  itp: {
    nama: 'TOEFL ITP', keluarga: 'itp', hitung: 'jumlah', skala: { min: 310, max: 677, langkah: 1 },
    urutan: ['listening', 'structure', 'reading'],
    bagian: {
      listening: { soal: 50, menit: 35, skala: [31, 68], sub: { A: 30, B: 8, C: 12 }, pasti: false },
      structure: { soal: 40, menit: 25, skala: [31, 68], sub: { kalimat: 15, galat: 25 }, pasti: false },
      reading: { soal: 50, menit: 55, skala: [31, 67], teks: 5, pasti: false },
    },
  },
};

export const KODE_TES = Object.keys(TES);
export const bagianTes = (tes) => TES[tes].urutan;
export const keluarga = (tes) => TES[tes].keluarga;
export const punyaBagian = (tes, bagian) => TES[tes].urutan.includes(bagian);
/** Aturan satu jenis tugas writing atau speaking, mis. tugas('ibt', 'email'). */
export const tugas = (tes, jenis) => Object.values(TES[tes].bagian).map((b) => b.tugas?.[jenis]).find(Boolean);

/** Batas panjang teks per jenis, dipakai tests/cek-soal.mjs. Satu bacaan IELTS = sepertiga total resmi, dilonggarkan. */
export const PANJANG = {
  'ielts-ac/reading': { kata: [650, 1000], soal: [12, 14] },
  'ielts/listening': { kata: [2000, 3600], soal: [40, 40] },
  'ibt/reading/lengkapi': { kata: [70, 100] },
  'ibt/reading/harian': { kata: [15, 150] },
  'ibt/reading/akademik': { kata: [160, 240] },
  'ibt/listening/pengumuman': { kata: [40, 85] },
  'ibt/listening/kuliah': { kata: [100, 250] },
};
