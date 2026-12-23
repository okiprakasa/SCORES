// Paket uji buatan sendiri yang memuat semua jenis soal IELTS Reading. Hanya dipakai uji, tidak tayang.
const bahas = { id: 'Pembahasan uji.', en: 'Test explanation.' };
const A = 'The town library opened in 1921. It was paid for by a baker who loved maps. For many years the building had no heating, so readers wore coats in winter.';
const B = 'In 1960 the council added a garden. Volunteers planted herbs beside the wall, and children from the nearby school still water them. The garden is closed on Mondays.';
const C = 'A new wing was completed last spring. It holds recordings of local speech, which researchers visit from abroad. The architect wanted daylight to reach every desk.';
export const PAKET_UJI = {
  skema: 1, id: 'uji-r-900', tes: ['ielts-ac'], bagian: 'reading', judul: 'The Town Library', tingkat: 2, menit: 20, status: 'draf',
  teks: [{ p: 'A', isi: `${A} ${'The old records say little about it. '.repeat(30)}` }, { p: 'B', isi: `${B} ${'Few visitors know this story. '.repeat(30)}` }, { p: 'C', isi: C }],
  kelompok: [
    { id: 'a', petunjuk: 'Choose the correct heading.', pilihan: ['Paid for by one person', 'A place to grow things', 'Rooms for sound', 'A lost map'] },
    { id: 'b', petunjuk: 'Choose TRUE, FALSE or NOT GIVEN.' },
    { id: 'c', petunjuk: 'Complete the notes. Use NO MORE THAN TWO WORDS.', judul: 'Library history' },
    { id: 'd', petunjuk: 'Which paragraph mentions this?', pilihan: ['A', 'B', 'C'] },
  ],
  soal: [
    { id: 1, jenis: 'heading', kelompok: 'a', tanya: 'Paragraph A', jawab: ['Paid for by one person'], bukti: { p: 'A', kutip: 'It was paid for by a baker who loved maps.' }, bahas },
    { id: 2, jenis: 'tfng', kelompok: 'b', tanya: 'The library was always warm.', jawab: ['FALSE'], bukti: { p: 'A', kutip: 'the building had no heating' }, bahas },
    { id: 3, jenis: 'isian', kelompok: 'c', tanya: 'Beside the wall, volunteers planted ___ .', batasKata: 2, jawab: ['herbs'], bukti: { p: 'B', kutip: 'Volunteers planted herbs beside the wall' }, bahas },
    { id: 4, jenis: 'cocok', kelompok: 'd', tanya: 'a day when a place cannot be visited', jawab: ['B'], bukti: { p: 'B', kutip: 'The garden is closed on Mondays.' }, bahas },
    { id: 5, jenis: 'pilihan', tanya: 'What did the architect want?', pilihan: ['More books', 'Natural light', 'Quiet rooms'], jawab: ['Natural light'], bukti: { p: 'C', kutip: 'The architect wanted daylight to reach every desk.' }, bahas },
    { id: 6, jenis: 'pilihan', pilih: 2, tanya: 'Which TWO groups are mentioned?', pilihan: ['Volunteers', 'Sailors', 'Researchers', 'Doctors', 'Farmers'], jawab: ['Volunteers', 'Researchers'], bukti: { p: 'C', kutip: 'which researchers visit from abroad' }, bahas },
  ],
};
export const JALUR_UJI = 'ielts-ac/reading/uji-r-900.json';
