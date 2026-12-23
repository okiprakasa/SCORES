import { antreanKata, jawabKata, jawabSalah, jumlahKata, sebabTerbanyak, siapSalah, sudahHafal, tanggalUlang } from '../../js/ulang.js';
import { geser } from '../../js/util.js';

export default ({ sama, benar }) => {
  const H = '2027-01-10';
  let k = null;
  const jejak = [];
  for (let i = 0, hari = H; i < 6; i++) { k = jawabKata(k, { id: 'assess', benar: true, hari }); jejak.push([k.kotak, k.ulang]); hari = k.ulang; }
  sama('jarak 1, 3, 7, 16, 35 hari', jejak, [[1, '2027-01-11'], [2, '2027-01-14'], [3, '2027-01-21'], [4, '2027-02-06'], [5, '2027-03-13'], [5, '2027-04-17']]);
  const salah = jawabKata(k, { id: 'assess', benar: false, hari: '2027-04-17' });
  sama('salah kembali ke kotak 1', [salah.kotak, salah.ulang, salah.salah, salah.mulai], [1, '2027-04-18', 1, H]);
  // menjelang tes
  const tes = '2027-02-01', batas = '2027-01-29';
  const semua = Array.from({ length: 200 }, (_, i) => tanggalUlang(`kata${i}`, 5, H, tes));
  benar('semua muncul lagi paling lambat 3 hari sebelum tes', semua.every((t) => t <= batas && t > H));
  benar('tersebar, tidak menumpuk di satu hari', Math.max(...Object.values(semua.reduce((o, t) => { o[t] = (o[t] || 0) + 1; return o; }, {}))) < 60);
  sama('jarak pendek tidak diubah', tanggalUlang('a', 2, H, tes), '2027-01-13');
  sama('setelah batasnya lewat jarak biasa', tanggalUlang('a', 1, '2027-01-30', tes), '2027-01-31');
  // antrean
  const daftar = Array.from({ length: 60 }, (_, i) => `b${i}`);
  const punya = (n, ulang, mulai = '2026-12-01') => Array.from({ length: n }, (_, i) => ({ id: `l${i}`, kotak: 1 + (i % 5), ulang, mulai }));
  sama('hari pertama 8 kata baru', antreanKata({ kata: [], semua: daftar, hari: H }).baru.length, 8);
  sama('kata baru hari ini dihitung', antreanKata({ kata: punya(5, '2027-01-11', H), semua: daftar, hari: H }).baru.length, 3);
  sama('40 ulangan masih boleh kata baru', antreanKata({ kata: punya(40, H), semua: daftar, hari: H }).baru.length, 8);
  sama('41 ulangan menghentikan kata baru', antreanKata({ kata: punya(41, H), semua: daftar, hari: H }).baru.length, 0);
  sama('sekali duduk paling banyak 30', antreanKata({ kata: punya(80, H), semua: daftar, hari: H }).ulang.length, 30);
  sama('yang paling lama menunggu dulu', antreanKata({ kata: [...punya(2, H), { id: 'lama', kotak: 3, ulang: '2027-01-02', mulai: 'x' }], semua: [], hari: H }).ulang[0], 'lama');
  sama('kata yang dihentikan tidak muncul', antreanKata({ kata: [{ id: 'x', berhenti: true, ulang: H, kotak: 1 }], semua: ['x'], hari: H }), { ulang: [], baru: [], siap: 0 });
  // kata yang sudah hafal tidak memakai jatah, dan jumlahnya sama dengan antreannya
  const hafal = sudahHafal('b0', H);
  sama('sudah hafal langsung ke kotak 4', [hafal.kotak, hafal.ulang, hafal.mulai], [4, '2027-01-26', H]);
  sama('sudah hafal tidak mengurangi kata baru', antreanKata({ kata: [hafal], semua: daftar, hari: H }).baru, daftar.slice(1, 9));
  sama('kata sendiri tidak mengurangi kata baru', antreanKata({ kata: [{ id: 'x', sendiri: true, mulai: H, ulang: '2027-01-11', kotak: 1 }], semua: daftar, hari: H }).baru.length, 8);
  for (const [nama, k] of [['kosong', []], ['banyak', punya(41, H)], ['sebagian', punya(5, H, H)], ['hampir habis', daftar.slice(0, 57).map((id) => ({ id, kotak: 2, ulang: '2027-02-01', mulai: 'x' }))]]) {
    const a = antreanKata({ kata: k, semua: daftar, hari: H }), n = jumlahKata({ kata: k, total: nama === 'hampir habis' || nama === 'kosong' ? 60 : 60 + k.length, hari: H });
    sama(`jumlahKata sama dengan antreanKata: ${nama}`, [n.ulang, n.baru], [a.siap, a.baru.length]);
  }
  // Buku Kesalahan
  const s0 = { id: 'p.1', tgl: H, ulang: geser(H, 2), benar: 0, kali: 1, selesai: false };
  sama('muncul setelah 2 hari', [siapSalah([s0], geser(H, 1)).length, siapSalah([s0], geser(H, 2)).length], [0, 1]);
  const s1 = jawabSalah(s0, true, '2027-01-12');
  sama('benar sekali: 7 hari lagi', [s1.ulang, s1.selesai], ['2027-01-19', false]);
  sama('benar dua kali: selesai', [jawabSalah(s1, true, '2027-01-19').selesai, siapSalah([jawabSalah(s1, true, '2027-01-19')], '2028-01-01').length], [true, 0]);
  const s2 = jawabSalah(s1, false, '2027-01-19');
  sama('salah lagi: mulai dari awal', [s2.benar, s2.ulang, s2.kali, s2.selesai], [0, '2027-01-21', 2, false]);
  const sebab = (n, x, tgl = H) => Array.from({ length: n }, () => ({ sebab: x, tgl }));
  sama('tiga sebab terbanyak minggu ini', sebabTerbanyak([...sebab(3, 'kosakata'), ...sebab(5, 'bacaSoal'), ...sebab(1, 'waktu'), ...sebab(2, 'grammar'), ...sebab(9, 'tidakTahu', '2027-01-03'), { sebab: null, tgl: H }], H), [['bacaSoal', 5], ['kosakata', 3], ['grammar', 2]]);
};
