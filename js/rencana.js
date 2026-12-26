// Rencana belajar harian. Logika murni: masukan yang sama selalu menghasilkan rencana yang sama (SPEC 4.2).
// Rencana hari ini hanya memakai riwayat SEBELUM hari ini, jadi tidak berubah saat tugasnya dikerjakan.
import { AKTIVITAS, BLOK_KECIL, TES, bagianTes } from './format-tes.js';
import { geser, selisih } from './util.js';

const EPOK = '2024-01-01'; // Senin, awal hitungan blok 7 hari
const SIMULASI = 14, TENANG = 2; // hari terakhir sebelum tes

/** Jatah latihan inti per bagian dalam 7 hari. Sisa pembagian yang seri bergantian tiap minggu. */
export function jatahMinggu(bagian, lemah, minggu) {
  const bobot = bagian.map((b) => (lemah.includes(b) ? 2 : 1));
  const total = bobot.reduce((a, b) => a + b, 0);
  const tepat = bobot.map((w) => (7 * w) / total);
  const jatah = tepat.map(Math.floor);
  const urut = bagian.map((_, i) => i).sort((a, b) => (tepat[b] % 1) - (tepat[a] % 1) || bobot[b] - bobot[a] || a - b);
  for (let sisa = 7 - jatah.reduce((a, b) => a + b, 0), i = 0; sisa > 0; sisa--, i++) {
    const seri = urut.filter((x) => Math.abs((tepat[x] % 1) - (tepat[urut[i]] % 1)) < 1e-9 && bobot[x] === bobot[urut[i]]);
    jatah[seri[(minggu + seri.indexOf(urut[i])) % seri.length]]++;
  }
  return Object.fromEntries(bagian.map((b, i) => [b, jatah[i]]));
}
const inti = (kerja) => kerja.filter((k) => k.bagian && k.jenis !== 'kata' && k.jenis !== 'salah');

/** Bagian yang dilatih pada satu hari. kerja: riwayat sebelum hari itu. */
export function pilihBagian({ hari, bagian, lemah, kerja, panjang = false, besokPanjang = false, berat = [] }) {
  const n = selisih(EPOK, hari), minggu = Math.floor(n / 7), awal = geser(hari, -(((n % 7) + 7) % 7));
  const jatah = jatahMinggu(bagian, lemah, minggu);
  const lalu = inti(kerja).filter((k) => k.tgl < hari);
  const sudah = new Set(lalu.filter((k) => k.tgl >= awal).map((k) => `${k.tgl} ${k.bagian}`));
  const terakhir = Object.fromEntries(bagian.map((b) => [b, lalu.filter((k) => k.bagian === b).reduce((a, k) => (k.tgl > a ? k.tgl : a), '')]));
  const kemarin = geser(hari, -1);
  const calon = bagian.map((b, i) => {
    const sisa = jatah[b] - [...sudah].filter((x) => x.endsWith(` ${b}`)).length;
    const nilai = sisa + (panjang && berat.includes(b) && sisa > 0 ? 1.5 : 0) - (besokPanjang && berat.includes(b) ? 1 : 0);
    return { b, i, sisa, nilai, kemarin: terakhir[b] === kemarin };
  });
  const adaLain = calon.some((c) => !c.kemarin && c.sisa > 0);
  return calon.filter((c) => !(c.kemarin && (adaLain || calon.length > 1 && c.sisa <= 0)))
    .concat(calon).slice(0, calon.length)
    .sort((a, b) => (a.kemarin && adaLain) - (b.kemarin && adaLain) || b.nilai - a.nilai || (terakhir[a.b] < terakhir[b.b] ? -1 : terakhir[a.b] > terakhir[b.b] ? 1 : a.i - b.i))[0].b;
}

/** Paket yang paling jarang, lalu paling lama tidak dikerjakan. */
export function paketBerikut(paket, jenis, kerja, kecuali = []) {
  const pakai = new Map();
  for (const k of kerja) if (k.paket) { const x = pakai.get(k.paket) || { n: 0, tgl: '' }; pakai.set(k.paket, { n: x.n + 1, tgl: k.tgl > x.tgl ? k.tgl : x.tgl }); }
  const kunci = (p) => pakai.get(p.id) || { n: 0, tgl: '' };
  return paket.filter((p) => p.jenis === jenis && !kecuali.includes(p.id)).sort((a, b) => kunci(a).n - kunci(b).n || (kunci(a).tgl < kunci(b).tgl ? -1 : kunci(a).tgl > kunci(b).tgl ? 1 : a.id < b.id ? -1 : 1))[0] || null;
}

/** Latihan inti satu bagian sebanyak jatah menit. Selalu paling sedikit satu. */
export function susunInti({ tes, bagian, jatah, kerja, paket, ulang = [] }) {
  const ada = paket.filter((p) => p.bagian === bagian && p.tes.includes(tes));
  const tugas = [];
  const pakai = [];
  let sisa = jatah * 1.15;
  const ambil = (t) => { tugas.push({ bagian, ...t }); pakai.push(t.paket); sisa -= t.menit; };
  const riwayat = kerja.filter((k) => k.bagian === bagian).sort((a, b) => (a.tgl < b.tgl ? -1 : 1));
  const bentuk = (AKTIVITAS[TES[tes].keluarga][bagian] || []).filter((a) => ada.some((p) => p.jenis === a.jenis));

  // 1. Task 2 yang kerangkanya sudah jadi diselesaikan dulu
  const kerangka = riwayat.findLast((k) => k.langkah === 'kerangka');
  if (kerangka && !riwayat.some((k) => k.langkah === 'isi' && k.ref === kerangka.ref)) {
    const a = bentuk.find((x) => x.langkah === 'isi');
    if (a) ambil({ jenis: a.jenis, langkah: 'isi', paket: kerangka.paket, ref: kerangka.ref, menit: a.menit });
  }
  // 2. Tulisan yang sudah dinilai ditulis ulang: latihan yang paling cepat menaikkan skor
  const perbaiki = ulang.find((u) => u.bagian === bagian);
  if (!tugas.length && perbaiki) { const menit = Math.min(20, Math.max(...bentuk.filter((a) => a.jenis === perbaiki.jenis).map((a) => a.menit), 10)); ambil({ jenis: perbaiki.jenis, langkah: 'ulang', paket: perbaiki.paket, ref: perbaiki.ref, menit }); }
  // 3. Tugas panjang hanya bila waktunya cukup
  const panjang = !tugas.length && bentuk.find((a) => a.panjang && a.menit <= sisa);
  if (panjang) { const p = paketBerikut(ada, panjang.jenis, kerja); if (p) ambil({ jenis: panjang.jenis, langkah: panjang.langkah, paket: p.id, menit: panjang.menit }); }
  // 4. Sisanya bergiliran: jenis yang paling lama tidak dikerjakan lebih dulu
  const lama = (a) => riwayat.findLastIndex((k) => k.jenis === a.jenis);
  const giliran = bentuk.filter((a) => !a.panjang && a.langkah !== 'isi');
  for (let putar = 0; putar < 6; putar++) {
    const kali = (a) => tugas.filter((t) => t.jenis === a.jenis).length;
    const muat = giliran.filter((a) => (a.menit <= sisa || !tugas.length) && kali(a) < (a.banyak || 1)).sort((a, b) => kali(a) - kali(b) || lama(a) - lama(b));
    const pilih = muat.map((a) => [a, paketBerikut(ada, a.jenis, kerja, pakai)]).find(([, p]) => p);
    if (!pilih) break;
    ambil({ jenis: pilih[0].jenis, langkah: pilih[0].langkah, paket: pilih[1].id, menit: pilih[0].menit });
  }
  // Belum ada soalnya di aplikasi: buku atau latihan resmi, lalu skornya dicatat
  if (!tugas.length) ambil({ jenis: 'buku', menit: Math.min(jatah, 20) });
  return tugas.map(({ langkah, ref, paket: p, ...t }) => ({ ...t, ...(p && { paket: p }), ...(langkah && { langkah }), ...(ref && { ref }) }));
}

/** Rencana ini benar-benar lebih panjang dari hari biasa? Hari biasa paling banyak menit x 1,15 (susunInti). */
export const lebihPanjang = (r, menit) => r.panjang && r.tugas.reduce((a, x) => a + x.menit, 0) > menit * 1.15;
export const kunciTugas = (t) => [t.jenis, t.langkah || '', t.paket || t.bagian || ''].join(':');

/** Rencana satu hari. kata dan salah: jumlah kartu dan kesalahan yang siap diulang (0 berarti bloknya tidak ada). */
export function rencanaHari({ hari, tes, tanggal = null, lemah = [], menit = 30, hariPanjang = 6, menitPanjang = 60, kerja = [], paket = [], ulang = [], kata = 0, salah = 0 }) {
  const lalu = kerja.filter((k) => k.tes === tes && k.tgl < hari);
  const sisa = tanggal ? selisih(hari, tanggal) : null;
  const fase = sisa === null || sisa < 0 ? 'biasa' : sisa === 0 ? 'tes' : sisa <= TENANG ? 'tenang' : sisa <= SIMULASI ? 'simulasi' : 'biasa';
  const hariKe = (tgl) => new Date(`${tgl}T12:00:00Z`).getUTCDay();
  const panjang = hariKe(hari) === hariPanjang;
  const total = panjang ? menitPanjang : menit;
  const kecil = [kata > 0 && { jenis: 'kata', menit: BLOK_KECIL }, salah > 0 && { jenis: 'salah', menit: BLOK_KECIL }].filter(Boolean);
  if (fase === 'tes' || fase === 'tenang') return { hari, fase, sisa, panjang, bagian: null, tugas: fase === 'tes' ? [] : kecil };
  const bagian = bagianTes(tes);
  const berat = bagian.filter((b) => (AKTIVITAS[TES[tes].keluarga][b] || []).some((a) => a.panjang && a.menit <= menitPanjang && a.menit > menit));
  const pilih = pilihBagian({ hari, bagian, lemah, kerja: lalu, panjang, besokPanjang: hariKe(geser(hari, 1)) === hariPanjang, berat });
  const jatah = Math.max(5, total - kecil.length * BLOK_KECIL);
  const utama = susunInti({ tes, bagian: pilih, jatah, kerja: lalu, paket, ulang }).map((t) => (fase === 'simulasi' ? { ...t, tes: true } : t));
  return { hari, fase, sisa, panjang, bagian: pilih, tugas: [...kecil.filter((t) => t.jenis === 'kata'), ...utama, ...kecil.filter((t) => t.jenis === 'salah')] };
}
/** Bagian untuk beberapa hari ke depan, seandainya semuanya dikerjakan. */
export function rencanaDepan(masukan, jumlah = 7) {
  const kerja = [...(masukan.kerja || [])];
  return Array.from({ length: jumlah }, (_, i) => {
    const r = rencanaHari({ ...masukan, hari: geser(masukan.hari, i), kerja });
    if (r.bagian) kerja.push(...r.tugas.filter((t) => t.bagian).map((t) => ({ ...t, tes: masukan.tes, tgl: r.hari })));
    return r;
  });
}
const senin = (t) => geser(t, -((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Hari belajar beruntun sampai hari ini, atau sampai kemarin bila hari ini belum belajar. Satu hari libur per minggu (Senin sampai Minggu) tidak memutus dan tidak dihitung. */
export function beruntun(tgl, hari) {
  const ada = new Set(tgl), libur = new Set();
  let n = 0;
  for (let t = ada.has(hari) ? hari : geser(hari, -1); ; t = geser(t, -1)) {
    if (ada.has(t)) { n++; continue; }
    const m = senin(t);
    if (libur.has(m)) return n;
    libur.add(m);
  }
}
/** Bagian yang sebaiknya lebih sering dilatih, dari rata-rata tiga skor terakhir. null bila datanya belum cukup atau sudah sesuai. */
export function saranLemah({ tes, target, lemah, skor }) {
  if (!target) return null;
  const bagian = bagianTes(tes);
  const pembagi = TES[tes].hitung === 'jumlah' ? 10 : 1;
  const jarak = bagian.map((b) => {
    const n = skor.filter((s) => s.tes === tes && s.bagian === b).sort((x, y) => (x.tgl < y.tgl ? 1 : -1)).slice(0, 3).map((s) => s.skor);
    return { b, n: n.length, jarak: target / pembagi - n.reduce((x, y) => x + y, 0) / n.length };
  });
  if (jarak.some((j) => j.n < 3)) return null;
  const rata = jarak.reduce((a, j) => a + j.jarak, 0) / jarak.length;
  const baru = jarak.filter((j) => j.jarak > 0 && j.jarak >= rata).sort((x, y) => y.jarak - x.jarak).slice(0, 2).map((j) => j.b);
  return baru.length && (baru.length !== lemah.length || baru.some((b) => !lemah.includes(b))) ? bagian.filter((b) => baru.includes(b)) : null;
}
