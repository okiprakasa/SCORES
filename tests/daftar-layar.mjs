// Layar yang diperiksa alat/ukur.mjs dan e2e.mjs, per tes. Layar baru ditambahkan di sini. contoh-* ada di tests/contoh.mjs.
const UMUM = ['hari-ini', 'latihan', 'latihan/writing', 'latihan/speaking', 'kata', 'kemajuan', 'kemajuan/target', 'kemajuan/catat', 'kemajuan/catat/reading', 'kemajuan/resmi', 'kemajuan/arsip', 'nilai/tulisan/contoh-dinilai', 'nilai/tulisan/contoh-baru', 'nilai/bicara/contoh-bicara', 'setelan'];
export const LAYAR = {
  'ielts-ac': [...UMUM, 'tulis/ielts-w2-001', 'tulis/ielts-w2-002/kerangka', 'tulis/ielts-w2-003/isi', 'tulis/ielts-ac-w1-001', 'tulis/ielts-ac-w1-003', 'tulis/ielts-ac-w1-005', 'tulis/ielts-ac-w1-006', 'tulis/ielts-ac-w1-008', 'bicara/ielts-s-001'],
  ibt: [...UMUM, 'tulis/ibt-email-001', 'tulis/ibt-diskusi-001', 'susun/ibt-susun-002', 'bicara/ibt-i-001'],
};
