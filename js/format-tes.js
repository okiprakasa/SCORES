// Satu-satunya tempat angka format tes: jumlah soal, waktu, tugas, dan skala. Diperiksa 23 Desember 2026.
// pasti: false = angka lazim yang tidak disebut di dokumen resmi yang diperiksa, jadi layar menampilkannya sebagai perkiraan.

export const SUMBER = {
  ielts: ['https://ielts.org/take-a-test/test-types/ielts-academic-test', 'https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail'],
  ibt: ['https://www.ets.org/content/dam/ets-org/pdfs/toefl/toefl-ibt-test-specifications-2026.pdf', 'https://www.ets.org/pdfs/toefl/toefl-ibt-test-overview.pdf'],
  itp: ['https://www.ets.org/toefl/itp/test-content.html', 'https://www.ets.org/content/dam/ets-org/pdfs/toefl-itp-test-taker-handbook.pdf'],
};

// sambung: audio bagian berikutnya langsung diputar setelah yang ini selesai. awal: nomor soal pertama tiap paket ber-ke, nama: sebutannya di tes.
// tanyaDiAudio: pertanyaannya hanya diucapkan, yang tercetak cuma pilihannya
const IELTS_LISTENING = { soal: 40, menit: 30, kelompok: 4, awal: [1, 11, 21, 31], aksenLain: true, sambung: true, periksa: { menit: 2, pasti: false } };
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

// aksen: suara pembaca pertanyaan. desimal: angka di belakang koma saat skor ditampilkan. holistik: satu nilai per tugas, bukan per kriteria.
// hanyaSuara: pertanyaan speaking diperdengarkan tanpa teks. skalaLama: ada padanan 0 sampai 120.
export const TES = {
  'ielts-ac': {
    nama: 'IELTS Academic', keluarga: 'ielts', aksen: 'en-GB', desimal: 1, hitung: 'band', skala: SKALA_IELTS, kriteria: { min: 0, max: 9, langkah: 0.5 },
    urutan: ['listening', 'reading', 'writing', 'speaking'],
    bagian: { listening: IELTS_LISTENING, reading: { tabel: 'reading-ac', soal: 40, menit: 60, teks: 3, kata: [2150, 2750] }, writing: ieltsWriting('task1'), speaking: IELTS_SPEAKING },
  },
  'ielts-gt': {
    nama: 'IELTS General Training', keluarga: 'ielts', aksen: 'en-GB', desimal: 1, hitung: 'band', skala: SKALA_IELTS, kriteria: { min: 0, max: 9, langkah: 0.5 },
    urutan: ['listening', 'reading', 'writing', 'speaking'],
    bagian: { listening: IELTS_LISTENING, reading: { tabel: 'reading-gt', soal: 40, menit: 60, teks: [5, 6], kelompok: 3, awal: [1, 15, 28] }, writing: ieltsWriting('surat'), speaking: IELTS_SPEAKING },
  },
  ibt: {
    nama: 'TOEFL iBT', keluarga: 'ibt', aksen: 'en-US', desimal: 1, holistik: true, hanyaSuara: true, skalaLama: true, hitung: 'skala6', skala: { min: 1, max: 6, langkah: 0.5 }, kriteria: { min: 0, max: 5, langkah: 0.5 },
    urutan: ['reading', 'listening', 'writing', 'speaking'],
    bagian: {
      // dua tahap: tahap 1 lalu tahap 2 yang lebih mudah atau lebih sulit. Batasnya buatan SCORES, tidak tercantum di dokumen ETS
      reading: { soal: 50, menit: 30, tahap: { satu: 20, mudah: 9, sulit: 9 }, batasTahap: 0.6 },
      // soalSetelahAudio: soal baru tampil setelah audionya selesai. maju: tidak bisa kembali ke soal sebelumnya
      listening: { soal: 47, menit: 29, tahap: { satu: 18, mudah: 7, sulit: 11 }, batasTahap: 0.6, soalSetelahAudio: true, maju: true },
      writing: {
        menit: 23, tugas: { susun: { soal: 10, menit: 6 }, email: { menit: 7, kata: 100, pasti: false }, diskusi: { menit: 10, kata: 100 } },
        kriteria: { email: ['Tugas'], diskusi: ['Tugas'] },
      },
      speaking: { menit: 8, tugas: { ulang: { soal: 7, detik: 10 }, interview: { soal: 4, detik: 45 } }, kriteria: ['Tugas'] },
    },
  },
  itp: {
    nama: 'TOEFL ITP', keluarga: 'itp', aksen: 'en-US', desimal: 0, hitung: 'jumlah', skala: { min: 310, max: 677, langkah: 1 },
    urutan: ['listening', 'structure', 'reading'],
    bagian: {
      listening: { soal: 50, menit: 35, skala: [31, 68], sub: { A: 30, B: 8, C: 12 }, awal: [1, 16, 31, 39], nama: ['Part A', 'Part A', 'Part B', 'Part C'], sambung: true, tanyaDiAudio: true, pasti: false },
      structure: { soal: 40, menit: 25, skala: [31, 68], sub: { kalimat: 15, galat: 25 }, awal: [1, 16], nama: ['Structure', 'Written Expression'], pasti: false },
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

/**
 * Bentuk latihan harian per keluarga tes dan bagian, dengan perkiraan menit termasuk membahasnya.
 * panjang: hanya di hari panjang. langkah: Task 2 dipecah untuk hari biasa. banyak: boleh lebih dari sekali sehari.
 */
export const BLOK_KECIL = 5;
const LISTENING_READING = (menit) => [{ jenis: 'latihan', menit, banyak: 3 }];
export const AKTIVITAS = {
  ielts: {
    writing: [{ jenis: 'task2', menit: 40, panjang: true }, { jenis: 'task2', langkah: 'kerangka', menit: 20 }, { jenis: 'task2', langkah: 'isi', menit: 20 }, { jenis: 'task1', menit: 20 }, { jenis: 'surat', menit: 20 }],
    speaking: [{ jenis: 'set', menit: 20, banyak: 2 }],
    reading: LISTENING_READING(20),
    listening: LISTENING_READING(10),
  },
  ibt: {
    writing: [{ jenis: 'susun', menit: 6, banyak: 2 }, { jenis: 'email', menit: 7, banyak: 2 }, { jenis: 'diskusi', menit: 10, banyak: 2 }],
    speaking: [{ jenis: 'interview', menit: 8, banyak: 3 }, { jenis: 'ulang', menit: 5, banyak: 2 }],
    reading: LISTENING_READING(20),
    listening: LISTENING_READING(20),
  },
  itp: { listening: LISTENING_READING(11), structure: LISTENING_READING(11), reading: LISTENING_READING(11) },
};

/**
 * Isi simulasi per bagian. gabung: banyaknya paket yang disatukan menjadi satu bagian penuh. urut: jenis tugas menurut urutannya di tes.
 */
export const SIMULASI = {
  ielts: { listening: { gabung: 4 }, reading: { gabung: 3 }, writing: { urut: ['task1', 'surat', 'task2'] }, speaking: { urut: ['set'] } },
  ibt: { reading: { gabung: 1 }, listening: { gabung: 1 }, writing: { urut: ['susun', 'email', 'diskusi'] }, speaking: { urut: ['ulang', 'interview'] } },
  itp: { listening: { gabung: 4 }, structure: { gabung: 2 }, reading: { gabung: 5 } },
};

/** Batas panjang teks per jenis, dipakai tests/cek-soal.mjs. Satu bacaan IELTS = sepertiga total resmi, dilonggarkan. */
export const PANJANG = {
  'ielts-ac/reading': { kata: [650, 1000], soal: [12, 14] },
  'ielts-gt/reading': { kata: [550, 1000], soal: [13, 14] }, // satu dari tiga bagiannya
  'ielts/reading/praktis': { kata: [120, 550] },
  'ielts/listening': { kata: [450, 950], soal: [10, 10] }, // satu bagian, tanpa narator
  'itp/reading': { kata: [250, 380], soal: [10, 10] },
  'itp/listening/singkat': { kata: [15, 75], soal: [1, 1] }, // termasuk pertanyaan narator
  'itp/listening/percakapan': { kata: [190, 360], soal: [4, 4] },
  'itp/listening/kuliah': { kata: [220, 400], soal: [4, 4] },
  'ibt/reading/lengkapi': { kata: [70, 100] },
  'ibt/reading/harian': { kata: [15, 150] },
  'ibt/reading/akademik': { kata: [160, 240] },
  'ibt/listening/tanggapan': { kata: [4, 25], soal: [1, 1] },
  'ibt/listening/percakapan': { kata: [60, 180], soal: [2, 2] },
  'ibt/listening/pengumuman': { kata: [40, 85], soal: [2, 2] },
  'ibt/listening/kuliah': { kata: [100, 250], soal: [4, 4] },
  'ibt/ulang': { kata: [4, 20], soal: [7, 7] },
};
