import { beruntun, jatahMinggu, lebihPanjang, paketBerikut, pilihBagian, rencanaDepan, rencanaHari, saranLemah, susunInti } from '../../js/rencana.js';
import { KODE_TES, bagianTes } from '../../js/format-tes.js';
import { geser } from '../../js/util.js';

const P = (id, bagian, jenis, tes) => ({ id, bagian, jenis, tes: [tes] });
const IELTS = [...Array(4)].flatMap((_, i) => [P(`w2-${i}`, 'writing', 'task2', 'ielts-ac'), P(`w1-${i}`, 'writing', 'task1', 'ielts-ac'), P(`s-${i}`, 'speaking', 'set', 'ielts-ac')]);
const IBT = [...Array(4)].flatMap((_, i) => [P(`e-${i}`, 'writing', 'email', 'ibt'), P(`d-${i}`, 'writing', 'diskusi', 'ibt'), P(`u-${i}`, 'writing', 'susun', 'ibt'), P(`i-${i}`, 'speaking', 'interview', 'ibt')]);
const LEMAH = ['writing', 'speaking'];
const SENIN = '2027-01-04';

export default ({ sama, benar }) => {
  const b = bagianTes('ielts-ac');
  sama('jatah minggu genap', jatahMinggu(b, LEMAH, 0), { listening: 1, reading: 1, writing: 3, speaking: 2 });
  sama('sisa bergantian minggu ganjil', jatahMinggu(b, LEMAH, 1), { listening: 1, reading: 1, writing: 2, speaking: 3 });
  sama('tanpa bagian lemah', Object.values(jatahMinggu(b, [], 0)).sort(), [1, 2, 2, 2]);
  for (const tes of KODE_TES) for (const lemah of [[], LEMAH, bagianTes(tes)]) for (const m of [0, 1, 5]) sama(`jatah ${tes} berjumlah 7`, Object.values(jatahMinggu(bagianTes(tes), lemah, m)).reduce((x, y) => x + y), 7);

  const masuk = { hari: SENIN, tes: 'ielts-ac', lemah: LEMAH, paket: IELTS };
  const depan = rencanaDepan(masuk, 56);
  sama('delapan minggu: pembagian 2:2:1:1 dengan sisa bergantian', b.map((x) => depan.filter((r) => r.bagian === x).length), [8, 8, 20, 20]);
  benar('tidak ada bagian yang sama dua hari berturut-turut', depan.every((r, i) => !i || r.bagian !== depan[i - 1].bagian), depan.map((r) => r.bagian[0]).join(''));
  benar('Task 2 penuh paling sedikit empat kali dalam delapan minggu', depan.filter((r) => r.tugas.some((t) => t.jenis === 'task2' && !t.langkah)).length >= 4, depan.filter((r) => r.panjang).map((r) => r.bagian).join());
  benar('hari biasa tidak lebih dari 34 menit', depan.every((r) => r.tugas.reduce((a, t) => a + t.menit, 0) <= (r.panjang ? 69 : 34.5)));
  const ITP = ['listening', 'structure', 'reading'].flatMap((x) => [...Array(6)].map((_, i) => P(`${x}-${i}`, x, 'latihan', 'itp')));
  const lamaItp = rencanaDepan({ hari: SENIN, tes: 'itp', lemah: [], paket: ITP, kata: 5, salah: 3 }, 14).filter((r) => !r.panjang).map((r) => r.tugas.reduce((a, t) => a + t.menit, 0));
  benar('hari biasa TOEFL ITP tetap terisi walaupun ada kata dan Buku Kesalahan', lamaItp.every((n) => n >= 27 && n <= 34.5), lamaItp.join());
  // penjelasan hari panjang di Hari Ini hanya muncul bila tugasnya memang lebih banyak
  benar('hari panjang dengan Task 2 penuh dijelaskan', depan.filter((r) => r.panjang && r.tugas.some((t) => t.jenis === 'task2' && !t.langkah)).every((r) => lebihPanjang(r, 30)));
  benar('hari biasa tidak disebut hari panjang', depan.filter((r) => !r.panjang).every((r) => !lebihPanjang(r, 30)));
  benar('hari panjang yang tugasnya sama banyak tidak disebut lebih banyak', !lebihPanjang(rencanaHari({ hari: geser(SENIN, 5), tes: 'ielts-ac', lemah: [], menit: 45, menitPanjang: 60, paket: IELTS.filter((p) => p.bagian === 'speaking').slice(0, 2) }), 45));
  sama('masukan sama, hasil sama', JSON.stringify(rencanaDepan(masuk, 20)), JSON.stringify(rencanaDepan(structuredClone(masuk), 20)));

  // hari yang terlewat tidak menumpuk
  const bolos = rencanaHari({ ...masuk, hari: geser(SENIN, 9), kerja: [{ tes: 'ielts-ac', bagian: 'writing', jenis: 'task1', paket: 'w1-0', tgl: SENIN }] });
  benar('setelah bolos tetap satu hari kerja', bolos.tugas.reduce((a, t) => a + t.menit, 0) <= 34.5);
  // rencana hari ini tidak berubah saat dikerjakan
  const pagi = rencanaHari(masuk);
  const sore = rencanaHari({ ...masuk, kerja: pagi.tugas.map((t) => ({ ...t, tes: 'ielts-ac', tgl: SENIN })) });
  sama('rencana hari ini tetap setelah dikerjakan', sore, pagi);

  // Task 2 dipecah, lalu dilanjutkan
  const K = (tgl, x) => ({ tes: 'ielts-ac', bagian: 'writing', tgl, ...x });
  const lanjut = susunInti({ tes: 'ielts-ac', bagian: 'writing', jatah: 20, paket: IELTS, kerja: [K(SENIN, { jenis: 'task2', langkah: 'kerangka', paket: 'w2-3', ref: 'x' })] });
  sama('kerangka dilanjutkan', lanjut, [{ bagian: 'writing', jenis: 'task2', menit: 20, paket: 'w2-3', langkah: 'isi', ref: 'x' }]);
  sama('jatah 15 menit: isi tulisan tetap dijadwalkan', susunInti({ tes: 'ielts-ac', bagian: 'writing', jatah: 10, paket: IELTS, kerja: [K(SENIN, { jenis: 'task2', langkah: 'kerangka', paket: 'w2-3', ref: 'x' })] })[0].langkah, 'isi');
  const sesudah = susunInti({ tes: 'ielts-ac', bagian: 'writing', jatah: 20, paket: IELTS, kerja: [K('2027-01-01', { jenis: 'task2', langkah: 'kerangka', paket: 'w2-3', ref: 'x' }), K(SENIN, { jenis: 'task2', langkah: 'isi', paket: 'w2-3', ref: 'x' })] });
  sama('setelah Task 2 selesai giliran Task 1', sesudah.map((t) => t.jenis), ['task1']);
  sama('tulisan yang sudah dinilai ditulis ulang', susunInti({ tes: 'ielts-ac', bagian: 'writing', jatah: 20, paket: IELTS, kerja: [], ulang: [{ bagian: 'writing', jenis: 'task2', paket: 'w2-1', ref: 'y' }] })[0], { bagian: 'writing', jenis: 'task2', menit: 20, paket: 'w2-1', langkah: 'ulang', ref: 'y' });
  sama('hari Writing iBT memuat ketiga jenis', susunInti({ tes: 'ibt', bagian: 'writing', jatah: 20, paket: IBT, kerja: [] }).map((t) => t.jenis).sort(), ['diskusi', 'email', 'susun']);
  sama('Speaking iBT dua set wawancara berbeda', susunInti({ tes: 'ibt', bagian: 'speaking', jatah: 20, paket: IBT, kerja: [] }).map((t) => t.paket), ['i-0', 'i-1']);
  sama('belum ada soal: buku', susunInti({ tes: 'ielts-ac', bagian: 'reading', jatah: 30, paket: IELTS, kerja: [] }), [{ bagian: 'reading', jenis: 'buku', menit: 20 }]);
  sama('waktu sedikit tetap dapat satu tugas', susunInti({ tes: 'ielts-ac', bagian: 'speaking', jatah: 5, paket: IELTS, kerja: [] }).length, 1);
  sama('paket yang belum pernah dikerjakan didahulukan', paketBerikut(IELTS, 'task1', [{ paket: 'w1-0', tgl: SENIN }]).id, 'w1-1');

  // menjelang tes
  const f = (sisa, x = {}) => rencanaHari({ ...masuk, tanggal: geser(SENIN, sisa), kata: 5, salah: 3, ...x });
  sama('fase', [30, 14, 3, 2, 1, 0, -1].map((n) => f(n).fase), ['biasa', 'simulasi', 'simulasi', 'tenang', 'tenang', 'tes', 'biasa']);
  sama('dua hari terakhir hanya mengulang', f(2).tugas.map((t) => t.jenis), ['kata', 'salah']);
  sama('hari tes tanpa tugas', f(0).tugas, []);
  benar('14 hari terakhir memakai aturan tes', f(10).tugas.filter((t) => t.bagian).every((t) => t.tes));
  sama('blok kecil di awal dan akhir', [f(30).tugas[0].jenis, f(30).tugas.at(-1).jenis], ['kata', 'salah']);
  sama('bagian tunggal boleh berturut-turut', pilihBagian({ hari: SENIN, bagian: ['writing'], lemah: [], kerja: [{ bagian: 'writing', tgl: geser(SENIN, -1), jenis: 'x' }] }), 'writing');

  sama('beruntun', [beruntun([geser(SENIN, -1), geser(SENIN, -2)], SENIN), beruntun([SENIN, geser(SENIN, -1), geser(SENIN, -3)], SENIN), beruntun([geser(SENIN, -3)], SENIN)], [2, 3, 0]);
  // SENIN = 4 Januari 2027. Satu hari libur per minggu tidak memutus, dua memutus (SPEC 4.9)
  sama('beruntun dengan hari libur', [beruntun([1, 2, 3, 5, 6, 7].map((n) => geser(SENIN, -n)), SENIN), beruntun([1, 3, 5, 6, 7].map((n) => geser(SENIN, -n)), SENIN), beruntun([], SENIN)], [6, 2, 0]);
  const S = (x) => Object.entries(x).flatMap(([bg, n]) => [0, 1, 2].map((i) => ({ tes: 'ielts-ac', bagian: bg, tgl: geser(SENIN, -i), skor: n })));
  sama('saran bagian lemah', saranLemah({ tes: 'ielts-ac', target: 8, lemah: LEMAH, skor: S({ listening: 6, reading: 8, writing: 6, speaking: 8 }) }), ['listening', 'writing']);
  sama('sudah sesuai: tanpa saran', saranLemah({ tes: 'ielts-ac', target: 8, lemah: LEMAH, skor: S({ listening: 8, reading: 8, writing: 6, speaking: 6 }) }), null);
  sama('data kurang: tanpa saran', saranLemah({ tes: 'ielts-ac', target: 8, lemah: LEMAH, skor: S({ writing: 6 }) }), null);
};
