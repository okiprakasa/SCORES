import { banyakKata, nilaiPaket, nilaiSoal, samakan, tahapBerikut } from '../../js/nilai.js';

export default ({ sama, benar }) => {
  const isian = (jawab, batasKata = 2, x = {}) => ({ jenis: 'isian', jawab, batasKata, ...x });
  const ok = (s, j) => nilaiSoal(s, j).benar, sebab = (s, j) => nilaiSoal(s, j).sebab;
  for (const j of ['solar panels', 'Solar Panels', '  solar   panels ', 'SOLAR PANELS.', '“solar panels”']) benar(`isian diterima: ${j}`, ok(isian(['solar panels']), j));
  for (const [j, s] of [['solar panel', 'ejaan'], ['solar panells', 'ejaan'], ['the solar panels', 'batas'], ['wind farms', 'beda'], ['', 'kosong'], ['   ', 'kosong'], [undefined, 'kosong']]) sama(`isian ditolak: ${j}`, [ok(isian(['solar panels']), j), sebab(isian(['solar panels']), j)], [false, s]);
  benar('ribuan dengan dan tanpa koma', ok(isian(['1,500'], 1), '1500') && ok(isian(['1500'], 1), '1,500'));
  benar('angka berbeda bukan salah ketik', sebab(isian(['1984'], 1), '1985') !== undefined && !ok(isian(['1984'], 1), '1985'));
  benar('mata uang dengan spasi', ok(isian(['£20'], 1), '£ 20'));
  benar('tanda kutip melengkung', ok(isian(["farmers' market"], 2), 'farmers’ market'));
  benar('tanda hubung berbeda jenis', ok(isian(['well-known'], 1), 'well–known'));
  sama('kata berhubung dihitung satu', banyakKata('well-known author'), 2);
  sama('satu angka tidak dihitung bila boleh', [banyakKata('15 June', true), banyakKata('two metres 20', true), banyakKata('15 June')], [1, 2, 2]);
  benar('dua kata dan satu angka', ok(isian(['20 solar panels'], 2, { angka: true }), '20 solar panels'));
  sama('samakan tidak menghapus kata sandang', samakan('The Library'), 'the library');
  const pg = { jenis: 'pilihan', pilihan: ['A1', 'B1', 'C1'], jawab: ['B1'] };
  sama('pilihan', [ok(pg, 'B1'), ok(pg, 'A1'), ok(pg, null)], [true, false, false]);
  const dua = { jenis: 'pilihan', pilih: 2, jawab: ['A', 'C'] };
  sama('pilih dua: nilai sebagian', [['C', 'A'], ['A', 'B'], ['B', 'D'], ['A'], ['A', 'B', 'C']].map((j) => nilaiSoal(dua, j).poin), [2, 1, 0, 1, 0]);
  sama('pilih dua: sebab sebagian', nilaiSoal(dua, ['A', 'B']).sebab, 'sebagian');
  const kata = { jenis: 'lengkapi', awal: 'set', jawab: ['settled'] };
  sama('Complete the Words: sisanya atau katanya utuh', ['tled', 'settled', 'TLED', 'tle', 'settle'].map((j) => ok(kata, j)), [true, true, true, false, false]);
  sama('jumlah paket', (({ benar: b, dari }) => [b, dari])(nilaiPaket([{ id: 1, ...pg }, { id: 2, ...dua }, { id: 3, ...isian(['x']) }], { 1: 'B1', 2: ['A', 'B'] })), [2, 4]);
  sama('tahap kedua', [tahapBerikut(12, 20, 0.6), tahapBerikut(11, 20, 0.6), tahapBerikut(0, 0, 0.6)], ['sulit', 'mudah', 'mudah']);
};
