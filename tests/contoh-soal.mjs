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

// ---- General Training: satu set tiga bagian. Bagian 1 dan 2 berisi teks praktis, bagian 3 satu bacaan
const praktis = (p, nama) => ({ p, jenis: 'praktis', judul: nama, isi: `${nama} opens at nine.\n\nPrices\nTickets cost four pounds.\n\nB  Lost: grey cat\nPlease call the office.` });
const gt = (n) => ({
  skema: 1, id: `uji-g-90${n}`, tes: ['ielts-gt'], bagian: 'reading', ke: n, judul: `Section ${n}`, tingkat: 1, menit: 20, status: 'draf',
  teks: n < 3 ? [praktis('a', `Pool ${n}`), praktis('b', `Museum ${n}`)] : [{ p: 'A', isi: 'The first noodles were fried in oil.' }, { p: 'B', isi: 'They were sold in cups later.' }],
  kelompok: [{ id: 'k', petunjuk: 'Do the statements agree with the text? Choose TRUE, FALSE or NOT GIVEN.' }],
  soal: (n < 3 ? ['a', 'b'] : ['A', 'B']).map((p, i) => ({ id: i + 1, jenis: 'tfng', kelompok: 'k', ...(n < 3 && { p }), tanya: `Statement ${n}${p}`, jawab: ['TRUE'], bukti: { p, kutip: n < 3 ? 'Tickets cost four pounds.' : ['The first noodles were fried in oil.', 'They were sold in cups later.'][i] }, bahas })),
});
export const GT_UJI = Object.fromEntries([1, 2, 3].map((n) => [`ielts-gt/reading/uji-g-90${n}.json`, gt(n)]));

// ---- paket beraudio untuk uji. Audionya nada dua detik dari audioUji() di layar.mjs
const NASKAH = ['Narrator: Part one.', 'Clerk: Good morning, Hill Farm.', 'Caller: I would like to visit on Friday.', 'Clerk: Bring some boots, please.'];
const dengar = (n) => ({
  skema: 1, id: `uji-l-90${n}`, tes: ['ielts-ac', 'ielts-gt'], bagian: 'listening', ke: n, judul: `Farm Visit ${n}`, tingkat: 2, menit: 2, status: 'draf', tinjau: { didengar: 'mesin 2026-12-24' }, audio: { kb: 512, sidik: 'x' },
  teks: [{ p: '1', isi: NASKAH.join('\n'), suara: {}, detik: 2, waktu: [0, 0.4, 0.9, 1.4] }],
  kelompok: [{ id: 'a', petunjuk: 'Complete the notes. Write ONE WORD ONLY.', judul: 'Farm visit' }],
  soal: [
    { id: 1, jenis: 'isian', kelompok: 'a', tanya: 'Day of visit: ___', jawab: ['Friday'], batasKata: 1, bukti: { p: '1', kutip: 'I would like to visit on Friday.' }, bahas },
    { id: 2, jenis: 'pilihan', tanya: 'What should the visitor bring?', pilihan: ['Boots', 'Food', 'A camera'], jawab: ['Boots'], bukti: { p: '1', kutip: 'Bring some boots, please.' }, bahas },
  ],
});
export const DENGAR_IELTS = Object.fromEntries([1, 2, 3, 4].map((n) => [`ielts/listening/uji-l-90${n}.json`, dengar(n)]));
const satuIbt = (p) => ({ p, jenis: 'percakapan', suara: {}, detik: 2, waktu: [0, 1], isi: `Woman: Item ${p} starts here.\nMan: The lab opens at nine.` });
export const DENGAR_IBT = { 'ibt/listening/uji-b-900.json': {
  skema: 1, id: 'uji-b-900', tes: ['ibt'], bagian: 'listening', judul: 'Campus Talk', tingkat: 2, menit: 5, status: 'draf', audio: { kb: 300, sidik: 'x' },
  tahap: { satu: ['a', 'b'], mudah: ['c'], sulit: ['d'] }, teks: ['a', 'b', 'c', 'd'].map(satuIbt),
  soal: ['a', 'b', 'c', 'd'].map((p, i) => ({ id: i + 1, jenis: 'pilihan', p, tanya: `When does the lab open? (${p})`, pilihan: ['At eight', 'At nine', 'At ten', 'At noon'], jawab: ['At nine'], bukti: { p, kutip: 'The lab opens at nine.' }, bahas })),
} };
const KALIMAT = ['The door is open.', 'Please leave your bag beside the desk.'];
export const ULANG_IBT = { 'ibt/speaking/uji-u-900.json': {
  skema: 1, id: 'uji-u-900', tes: ['ibt'], bagian: 'speaking', judul: 'At the Library', tingkat: 1, menit: 5, status: 'draf', audio: { kb: 40, sidik: 'x' }, pengantar: 'You are learning to work at a library desk.',
  teks: KALIMAT.map((k, i) => ({ p: String(i + 1), isi: `Speaker: ${k}`, suara: {}, detik: 2, waktu: [0] })),
  soal: KALIMAT.map((k, i) => ({ id: i + 1, jenis: 'ulang', p: String(i + 1), tanya: k, jawab: [k], bahas })),
} };
// ---- TOEFL ITP: pertanyaan Listening hanya diucapkan, dan Written Expression memakai empat bagian bergaris bawah
const singkatItp = (p, tanya) => ({ p, jenis: 'singkat', suara: {}, detik: 2, waktu: [0, 0.4, 0.8, 1.2], isi: `Man: The museum was closed today.\nWoman: Then let us go on Friday.\nNarrator: ${tanya}\n(jeda 12)` });
export const ITP_UJI = {
  'itp/listening/uji-tl-901.json': {
    skema: 1, id: 'uji-tl-901', tes: ['itp'], bagian: 'listening', ke: 1, judul: 'Around Campus', tingkat: 1, menit: 9, status: 'draf', audio: { kb: 100, sidik: 'x' },
    teks: [singkatItp('a', 'What does the woman suggest?'), singkatItp('b', 'What will they probably do?')],
    soal: ['a', 'b'].map((p, i) => ({ id: i + 1, jenis: 'pilihan', p, tanya: ['What does the woman suggest?', 'What will they probably do?'][i], pilihan: ['Going on Friday', 'Staying home', 'Calling the museum', 'Taking a bus'], jawab: ['Going on Friday'], bukti: { p, kutip: 'Then let us go on Friday.' }, bahas })),
  },
  'itp/structure/uji-ts-901.json': {
    skema: 1, id: 'uji-ts-901', tes: ['itp'], bagian: 'structure', ke: 1, judul: 'Bridges and Boats', tingkat: 1, menit: 9, status: 'draf',
    kelompok: [{ id: 'g', petunjuk: 'Choose the one word or phrase that best completes the sentence.' }],
    soal: [{ id: 1, jenis: 'pilihan', kelompok: 'g', tanya: 'The bridge ___ in 1890.', pilihan: ['was built', 'built', 'building', 'to build'], jawab: ['was built'], bahas }],
  },
  'itp/structure/uji-ts-902.json': {
    skema: 1, id: 'uji-ts-902', tes: ['itp'], bagian: 'structure', ke: 2, judul: 'Rivers and Roads', tingkat: 1, menit: 16, status: 'draf',
    kelompok: [{ id: 'g', petunjuk: 'Choose the one underlined part that must be changed.' }],
    soal: [{ id: 1, jenis: 'galat', kelompok: 'g', tanya: '[Rivers] in the north [flows] [slowly] because the land is [flat].', jawab: ['B'], betul: 'flow', bahas }, { id: 2, jenis: 'galat', kelompok: 'g', tanya: 'The [road] was [built] by [farmer] in the [valley].', jawab: ['C'], betul: 'farmers', bahas }],
  },
};
