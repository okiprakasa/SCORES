// Isi dunia belajar 3D (SPEC 4.1): menara, pulau, dan kristal. Logika murni: kemajuan masuk, daftar benda keluar.
// Benda: { id, kunci, titik: [[x, y, z]], sisi: [{ t: [indeks titik], w: warna, id }], alas: [x, y, z], pusat, lapis }. y ke atas.
// Setiap benda cembung dan sisinya urut berlawanan jarum jam dari luar, jadi panggung.js cukup membuang sisi yang membelakangi.

/** Panggungnya selalu gelap di kedua tema, jadi warnanya tetap: warna gelap di SPEC bagian 6. */
export const WARNA = { aksen: '#FFC629', kosong: '#5B567F', alas: '#3A3660', listening: '#7FB6FF', reading: '#7DD787', writing: '#FFA270', speaking: '#FF8DBB', structure: '#C3AEFF', rumput: '#6CC47A', tanah: '#A9765A', pasir: '#EBCF8F', daun: '#3FA35B', daunMuda: '#8BD66F', batang: '#8A5A3C', batu: '#A9A6C4', putih: '#F4F2FF', merah: '#F0605A', bunga: '#FF8DBB' };
export const DUNIA = ['menara', 'pulau', 'kristal'];
export const PENUH = 40; // hari belajar sampai pulau penuh
export const TONGGAK = { rumah: 5, mercusuar: 14, perahu: 21, kincir: 30 };

/** Prisma bersisi n: jari-jari r0 di y0 sampai r1 di y1. Jari-jari 0 menjadi ujung runcing. */
export function prisma({ n = 4, r0, r1 = r0, y0 = 0, y1, x = 0, z = 0, putar = Math.PI / 4, warna, id = null, kunci = id, lapis = 1, warnaSisi, idSisi, tutup = true }) {
  const cincin = (r, y) => Array.from({ length: n }, (_, i) => { const a = putar + (i * 2 * Math.PI) / n; return [x + r * Math.cos(a), y, z - r * Math.sin(a)]; });
  const titik = [...cincin(r0, y0), ...cincin(r1, y1)];
  const sisi = Array.from({ length: n }, (_, i) => { const j = (i + 1) % n; return { t: r1 === 0 ? [i, j, n + j] : r0 === 0 ? [i, n + j, n + i] : [i, j, n + j, n + i], w: warnaSisi?.(i) ?? warna, id: idSisi?.(i) ?? id }; });
  const urut = Array.from({ length: n }, (_, i) => i);
  if (tutup && r1 > 0) sisi.push({ t: urut.map((i) => n + i), w: warna, id });
  if (tutup && r0 > 0) sisi.push({ t: [...urut].reverse(), w: warna, id });
  return { id, kunci, titik, sisi, lapis, alas: [x, y0, z], pusat: [x, (y0 + y1) / 2, z] };
}
const balok = (lebar, sisa) => prisma({ ...sisa, n: 4, r0: lebar / Math.SQRT2 });

/** Papan tipis, mis. baling-baling: maju = jaraknya di depan pusat bendanya, supaya urutan gambarnya benar dari belakang. */
const papan = (x, y, z, [lx, ly, lz], maju, sisa) => { const b = balok(1, { ...sisa, y1: 1 }); return { ...b, maju, titik: b.titik.map(([a, c, d]) => [x + a * lx, y + (c - 0.5) * ly, z + maju + d * lz]) }; };

/** Tujuh hari terakhir. hari: [{ tgl, ada, menit }], yang terakhir hari ini. */
export function menara(hari) {
  const benda = hari.map(({ tgl, ada, menit }, i) => {
    const tinggi = ada ? Math.min(7, 1 + Math.round((menit || 0) / 8)) : 0;
    return balok(0.6, { id: tgl, kunci: `${tgl}|${tinggi}`, x: (i - (hari.length - 1) / 2) * 0.74, y1: 0.16 + tinggi * 0.26, warna: ada ? WARNA.aksen : WARNA.kosong });
  });
  const alas = [];
  for (let i = 0; i < hari.length; i++) alas.push(balok(0.74, { x: (i - (hari.length - 1) / 2) * 0.74, y0: -0.12, y1: 0, warna: i === hari.length - 1 ? WARNA.putih : WARNA.alas, kunci: `alas${i}`, lapis: 0 }));
  return { benda: [...alas, ...benda], lebar: 5.6, tinggi: 2.9, tengah: 0.72, putar: -0.45 };
}

const LETAK = { rumah: [-0.62, -0.5], mercusuar: [1.2, -0.75], perahu: [0.5, 2.15], kincir: [-1.25, 0.55] };
/** Tempat benda kecil: spiral bunga matahari, melewati tempat yang disediakan untuk tonggak. */
const TEMPAT = Array.from({ length: 90 }, (_, i) => { const r = 0.2 * Math.sqrt(i + 0.5), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; })
  .filter(([x, z]) => Math.hypot(x, z) < 1.65 && Object.values(LETAK).every(([a, b]) => Math.hypot(x - a, z - b) > 0.5))
  .map((p, i, semua) => semua[(i * 7 + 3) % semua.length]); // melompat-lompat, supaya pulau yang baru dimulai tidak menumpuk di tengah
const RUPA = {
  pohon: (x, z, k) => [prisma({ n: 5, r0: 0.06, y1: 0.22, x, z, warna: WARNA.batang, kunci: `${k}a` }), prisma({ n: 6, r0: 0.23, r1: 0, y0: 0.2, y1: 0.86, x, z, warna: WARNA.daun, kunci: `${k}b` })],
  semak: (x, z, k) => [prisma({ n: 6, r0: 0.18, r1: 0.1, y1: 0.24, x, z, warna: WARNA.daunMuda, kunci: k })],
  bunga: (x, z, k) => [prisma({ n: 5, r0: 0.03, y1: 0.22, x, z, warna: WARNA.daun, kunci: `${k}a` }), prisma({ n: 6, r0: 0.07, r1: 0.13, y0: 0.22, y1: 0.33, x, z, warna: WARNA.bunga, kunci: `${k}b` })],
  batu: (x, z, k) => [prisma({ n: 5, r0: 0.16, r1: 0.08, y1: 0.17, x, z, warna: WARNA.batu, kunci: k })],
  rumah: (x, z, k) => [balok(0.58, { x, z, y1: 0.42, warna: WARNA.putih, kunci: `${k}a` }), prisma({ n: 4, r0: 0.53, r1: 0, y0: 0.42, y1: 0.84, x, z, warna: WARNA.merah, kunci: `${k}b` })],
  mercusuar: (x, z, k) => [prisma({ n: 8, r0: 0.18, r1: 0.15, y1: 0.38, x, z, warna: WARNA.putih, kunci: `${k}a` }), prisma({ n: 8, r0: 0.15, r1: 0.12, y0: 0.38, y1: 0.78, x, z, warna: WARNA.merah, kunci: `${k}b` }), prisma({ n: 8, r0: 0.11, y0: 0.78, y1: 0.94, x, z, warna: WARNA.aksen, kunci: `${k}c` }), prisma({ n: 8, r0: 0.16, r1: 0, y0: 0.94, y1: 1.12, x, z, warna: WARNA.merah, kunci: `${k}d` })],
  perahu: (x, z, k) => [prisma({ n: 6, r0: 0.12, r1: 0.26, y0: -0.3, y1: -0.14, x, z, warna: WARNA.batang, kunci: `${k}a` }), prisma({ n: 3, r0: 0.18, r1: 0, y0: -0.12, y1: 0.42, x, z, warna: WARNA.putih, kunci: `${k}b` })],
  kincir: (x, z, k) => [prisma({ n: 6, r0: 0.2, r1: 0.13, y1: 0.7, x, z, warna: WARNA.pasir, kunci: `${k}a` }), prisma({ n: 6, r0: 0.19, r1: 0, y0: 0.7, y1: 0.92, x, z, warna: WARNA.structure, kunci: `${k}b` }),
    papan(x, 0.72, z, [0.1, 0.92, 0.04], 0.24, { warna: WARNA.putih, kunci: `${k}c` }), papan(x, 0.72, z, [0.92, 0.1, 0.04], 0.25, { warna: WARNA.putih, kunci: `${k}d` })],
};
const KECIL = ['pohon', 'bunga', 'pohon', 'semak', 'pohon', 'batu'];
/** Benda pada setiap hari belajar: hari ke-5 selalu rumah, dan seterusnya. */
export function isiPulau(jumlah) {
  const tonggak = Object.fromEntries(Object.entries(TONGGAK).map(([k, v]) => [v, k]));
  let kecil = 0;
  return Array.from({ length: Math.min(jumlah, PENUH) }, (_, i) => { const ke = i + 1; return tonggak[ke] ? { ke, jenis: tonggak[ke], di: LETAK[tonggak[ke]] } : { ke, jenis: KECIL[kecil % KECIL.length], di: TEMPAT[kecil++] }; });
}
/** Tonggak berikutnya: { jenis, sisa }, atau null bila semuanya sudah muncul. */
export function tonggakBerikut(jumlah) {
  const x = Object.entries(TONGGAK).find(([, hari]) => hari > jumlah);
  return x ? { jenis: x[0], sisa: x[1] - jumlah } : null;
}
export function pulau(jumlah) {
  const tanah = [
    prisma({ n: 14, r0: 2.5, y0: -0.36, y1: -0.3, warna: '#2F6FB5', kunci: 'laut', lapis: 0 }),
    prisma({ n: 12, r0: 2.0, r1: 1.95, y0: -0.3, y1: -0.14, warna: WARNA.pasir, kunci: 'pasir', lapis: 0.2 }),
    prisma({ n: 12, r0: 1.85, r1: 1.78, y0: -0.14, y1: 0, warna: WARNA.rumput, kunci: 'rumput', lapis: 0.4 }),
  ];
  const isi = isiPulau(jumlah).flatMap(({ ke, jenis, di }) => RUPA[jenis](...di, `p${ke}`).map((b, i) => ({ ...b, id: `${ke}|${jenis}`, sisi: b.sisi.map((s) => ({ ...s, id: `${ke}|${jenis}` })), bagian: i, alas: [di[0], jenis === 'perahu' ? -0.3 : 0, di[1]], pusat: [di[0], 0, di[1] + (b.maju || 0)] })));
  return { benda: [...tanah, ...isi], lebar: 5.4, tinggi: 3.6, tengah: -0.1, putar: 0.5 };
}

/** bagian: ['writing', …]. latihan: { writing: 2 } dalam tujuh hari terakhir. Setiap bagian mendapat dua kolom sisi. */
export function kristal(bagian, latihan) {
  const n = bagian.length * 2, milik = (i) => bagian[Math.floor(i / 2)];
  const umum = { n, putar: 0, warna: WARNA.kosong, tutup: false, warnaSisi: (i) => (latihan[milik(i)] ? WARNA[milik(i)] : WARNA.kosong), idSisi: milik };
  const kunci = bagian.map((b) => (latihan[b] ? 1 : 0)).join('');
  const bawah = prisma({ ...umum, r0: 0, r1: 1.15, y0: -1.3, y1: 0, kunci: `bawah${kunci}` }), atas = prisma({ ...umum, r0: 1.15, r1: 0.62, y0: 0, y1: 0.62, kunci: `atas${kunci}` });
  atas.sisi.push({ t: Array.from({ length: n }, (_, i) => n + i), w: bagian.every((b) => latihan[b]) ? WARNA.aksen : WARNA.putih, id: null });
  return { benda: [bawah, atas].map((b) => ({ ...b, alas: [0, -0.3, 0] })), lebar: 3.4, tinggi: 2.5, tengah: -0.3, putar: 0.3 };
}
