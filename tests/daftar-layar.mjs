// Layar yang diperiksa alat/ukur.mjs dan e2e.mjs, per tes. Layar baru ditambahkan di sini. contoh-* ada di tests/contoh.mjs.
// Setelah ">" ada tombol yang diketuk, lihat bukaLayar di tests/layar.mjs.
const UMUM = ['hari-ini', 'latihan', 'latihan/writing', 'latihan/speaking', 'latihan/reading', 'latihan/listening', 'simulasi', 'kebiasaan', 'kata', 'kata/ulang', 'kata/ulang>.tombol.utama', 'kata/salah', 'kata/daftar', 'kata/buku', 'kemajuan', 'kemajuan/target', 'kemajuan/catat', 'kemajuan/catat/reading', 'kemajuan/resmi', 'kemajuan/arsip', 'nilai/tulisan/contoh-dinilai', 'nilai/tulisan/contoh-baru', 'nilai/bicara/contoh-bicara', 'setelan'];
const TAB = '>?.tab-soal button:last-child';
export const LAYAR = {
  'ielts-ac': [...UMUM, 'tulis/ielts-w2-001', 'tulis/ielts-w2-002/kerangka', 'tulis/ielts-w2-003/isi', 'tulis/ielts-ac-w1-001', 'tulis/ielts-ac-w1-003', 'tulis/ielts-ac-w1-005', 'tulis/ielts-ac-w1-006', 'tulis/ielts-ac-w1-008', 'bicara/ielts-s-001',
    'soal/ielts-l-001', 'soal/ielts-l-001>.tombol.utama>.pemutar .putar', 'soal/ielts-l-006>.tombol.utama', 'simulasi>?button.butir', 'soal/ielts-ac-r-001', 'soal/ielts-ac-r-001>.tombol.utama', `soal/ielts-ac-r-001>.tombol.utama${TAB}>.soal .pilihan>.soal .tombol`, `soal/ielts-ac-r-002>.tombol.utama${TAB}`, `soal/ielts-ac-r-002>.tombol.utama${TAB}>.panel-tanya > .daftar:last-child .tombol>.dialog .utama`,
    'soal/ielts-l-003>.bungkus > .pil:last-child>.tombol.utama'], // mode tes teringat, jadi paling akhir
  ibt: [...UMUM, 'tulis/ibt-email-001', 'tulis/ibt-diskusi-001', 'susun/ibt-susun-002', 'bicara/ibt-i-001', 'ulang/ibt-u-001', 'ulang/ibt-u-002>.utama.penuh + .tombol', 'soal/ibt-l-001', 'soal/ibt-l-001>.tombol.utama',
    'soal/ibt-r-001', 'soal/ibt-r-001>.tombol.utama', 'soal/ibt-r-001>.tombol.utama>.panel-soal .tombol.utama', 'soal/ibt-r-001>.tombol.utama>.panel-tanya > .daftar:last-child .tombol',
    'soal/ibt-l-001>.bungkus > .pil:last-child>.tombol.utama'],
  // hanya yang berbeda dari IELTS Academic
  'ielts-gt': ['latihan/reading', 'latihan/writing', 'simulasi', 'tulis/ielts-gt-w1-001', 'soal/ielts-gt-r-001>.tombol.utama', `soal/ielts-gt-r-001>.tombol.utama${TAB}`, `soal/ielts-gt-r-002>.tombol.utama${TAB}`, `soal/ielts-gt-r-011>.tombol.utama${TAB}>.nomor-daftar + .baris .tombol:last-child${TAB}`, `soal/ielts-gt-r-003>.tombol.utama${TAB}`],
  itp: ['hari-ini', 'latihan', 'latihan/listening', 'latihan/structure', 'latihan/reading', 'simulasi', 'kemajuan', 'kemajuan/target', 'kemajuan/catat', 'soal/itp-s-001+itp-s-002/tes>.tombol.utama', 'soal/itp-s-001>.tombol.utama', 'soal/itp-s-002>.tombol.utama', 'soal/itp-s-002>.tombol.utama>#kotak-1 label>#kotak-1 > .tombol', 'soal/itp-l-001>.tombol.utama', 'soal/itp-l-003>.tombol.utama', 'soal/itp-r-001>.tombol.utama', `soal/itp-r-001>.tombol.utama${TAB}`,
    'soal/itp-l-001>.bungkus > .pil:last-child>.tombol.utama'],
};
