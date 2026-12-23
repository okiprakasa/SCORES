import { gabung, menitGabungan, nilaiSet, pilihBagian } from '../../js/gabung.js';
import { beruntunTerbaik, buatKalender, lencana } from '../../js/kebiasaan.js';
import { geser } from '../../js/util.js';

export default ({ sama, benar }) => {
  const hari = [...Array(9)].map((_, i) => ({ tgl: geser('2027-01-04', i) }));
  sama('beruntun terbaik', [beruntunTerbaik(hari.map((k) => k.tgl)), beruntunTerbaik([])], [9, 0]);
  const l = lencana({ kerja: hari, tulisan: [{}], bicara: [], kata: Array(49).fill({}) });
  sama('lencana yang didapat', l.filter((x) => x.dapat).map((x) => x.id), ['tulisan1', 'beruntun7']);
  sama('lencana hampir didapat', l.find((x) => x.id === 'kata50').n, 49);

  const gabungan = [1, 2, 3, 4].map((n) => ({ id: `g${n}`, tgl: '2027-01-04', mode: 'tes', gabungan: 'l1+l2+l3+l4' }));
  sama('satu simulasi dihitung satu latihan seperti tes', lencana({ kerja: [...gabungan, { id: 'x', tgl: '2027-01-04', mode: 'tes' }], tulisan: [], bicara: [], kata: [] }).find((x) => x.id === 'tes3').n, 2);

  // 6 Januari 2027 hari Rabu. Pengingat Senin dan Sabtu dimulai Sabtu 9 Januari
  const ics = buatKalender({ judul: 'Belajar, IELTS; penuh', ket: 'Buka SCORES.', alamat: 'https://contoh.test/', jam: '19:30', hari: [6, 1], menit: 30, mulai: '2027-01-06', sampai: '2027-03-06', kode: 'x' });
  benar('kalender mulai pada hari yang dipilih', ics.includes('DTSTART:20270109T193000\r\n'), ics);
  benar('kalender berulang sampai tanggal tes', ics.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,SA;UNTIL=20270306T235959\r\n'), ics);
  benar('kalender: koma dan titik koma aman, baris berakhir CRLF', ics.includes('SUMMARY:Belajar\\, IELTS\\; penuh\r\n') && !/[^\r]\n/.test(ics), ics);
  benar('kalender: baris paling panjang 75 byte', ics.split('\r\n').every((b) => Buffer.byteLength(b) <= 75), ics);
  benar('kalender tanpa tanggal tes tidak berakhir', !buatKalender({ judul: 'a', ket: 'b', alamat: 'c', jam: '06:00', hari: [0], menit: 30, mulai: '2027-01-06', kode: 'x' }).includes('UNTIL'));

  // penggabungan paket untuk simulasi
  const P = (id, n) => ({ id, tes: ['ielts-ac'], bagian: 'reading', judul: id, kelompok: [{ id: 'a', petunjuk: 'x' }], teks: [{ p: 'A', isi: 'x' }, { p: 'B', isi: 'y' }], soal: Array.from({ length: n }, (_, i) => ({ id: i + 1, jenis: 'tfng', kelompok: 'a', bukti: { p: 'B', kutip: 'y' }, pilih: i ? 1 : 2 })) });
  const g = gabung('r1+r2', [P('r1', 2), P('r2', 3)], 60);
  sama('gabungan: id unik dan paket asalnya', g.soal.map((s) => `${s.id}=${s.asal.paket}/${s.asal.soal}`), ['r1.1=r1/1', 'r1.2=r1/2', 'r2.1=r2/1', 'r2.2=r2/2', 'r2.3=r2/3']);
  benar('gabungan: kelompok dan bukti menunjuk paketnya sendiri', g.soal.at(-1).kelompok === 'r2.a' && g.soal.at(-1).bukti.p === 'r2.B' && g.teks.some((x) => x.p === 'r2.B') && g.teks[3].huruf === 'B');
  sama('gabungan: hanya bacaan pertama tiap paket berjudul', g.teks.map((x) => x.judul), ['r1', undefined, 'r2', undefined]);

  const { teks: _, ...tanpaTeks } = P('s1', 2);
  sama('gabungan: paket Structure tanpa teks', [gabung('s1+s2', [tanpaTeks, { ...tanpaTeks, id: 's2' }], 25)].map((x) => [x.teks.length, x.soal.length, x.menit])[0], [0, 4, 25]);
  sama('lama gabungan: Listening menurut audionya, bagian lain waktu resminya', [menitGabungan([{ menit: 7 }, { menit: 9 }], 'listening', 35), menitGabungan([{ menit: 9 }, { menit: 16 }], 'structure', 25), menitGabungan([{ menit: 20 }], 'reading', 30)], [16, 25, 20]);

  const B = (id, ke, tingkat = 1) => ({ id, ke, tingkat });
  const l8 = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => B(`l${n}`, ((n - 1) % 4) + 1));
  sama('simulasi listening memilih set utuh yang belum pernah', pilihBagian(l8, 4, [{ paket: 'l2', tgl: '2027-01-01' }]), ['l5', 'l6', 'l7', 'l8']);
  sama('simulasi: set yang satu paketnya ditarik dilewati, set lain tetap ada', pilihBagian(l8.slice(1), 4, []), ['l5', 'l6', 'l7', 'l8']);
  const K = (paket, benar, x = {}) => ({ paket, benar, dari: 10, mode: 'tes', _u: 1, ...x });
  sama('skor set: belum lengkap, menyebut bagian yang tersisa', nilaiSet(l8.slice(0, 4), [K('l1', 9), K('l2', 8, { mode: 'belajar' }), K('l4', 5, { gabungan: 'x' })], { paket: 'l3', benar: 7, dari: 10 }), { sisa: [l8[1], l8[3]] });
  sama('skor set: memakai pengerjaan terakhir tiap bagian', nilaiSet(l8.slice(0, 4), [K('l1', 9), K('l1', 6, { _u: 5 }), K('l2', 8), K('l4', 5)], { paket: 'l3', benar: 7, dari: 10 }), { benar: 26, dari: 40 });
  sama('simulasi listening tanpa set utuh', pilihBagian(l8.slice(1, 4), 4, []), null);
  const r = [B('a', undefined, 3), B('b', undefined, 1), B('c', undefined, 2), B('d', undefined, 1)];
  sama('simulasi reading: yang lama dulu, urut dari yang mudah', pilihBagian(r, 3, [{ paket: 'b', tgl: '2027-01-02' }]), ['d', 'c', 'a']);
  sama('simulasi reading kurang paket', pilihBagian(r.slice(0, 2), 3, []), null);
};
