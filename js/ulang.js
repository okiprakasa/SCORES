// Jadwal ulang: kata dengan lima kotak, dan Buku Kesalahan. Logika murni; tanggal hari ini selalu datang dari pemanggil.
import { geser, selisih } from './util.js';

export const JARAK = [1, 3, 7, 16, 35];
export const BARU_PER_HARI = 8, BATAS_TUMPUK = 40, SEBELUM_TES = 3, SEKALI_DUDUK = 30;
const sebar = (id) => [...String(id)].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 9973, 7);

/** Tanggal muncul berikutnya. Menjelang tes jaraknya dipotong, dan harinya disebar supaya tidak menumpuk di satu hari. */
export function tanggalUlang(id, kotak, hari, tes = null) {
  const biasa = geser(hari, JARAK[kotak - 1]);
  if (!tes) return biasa;
  const batas = geser(tes, -SEBELUM_TES), sisa = selisih(hari, batas);
  if (sisa <= 0 || biasa <= batas) return biasa;
  return geser(batas, -(sebar(id) % Math.min(7, sisa)));
}
/** Keadaan satu kata setelah dijawab. k kosong berarti kata baru. */
export function jawabKata(k, { id, benar, hari, tes = null }) {
  const kotak = benar ? Math.min(5, (k?.kotak || 0) + 1) : 1;
  return { ...k, id, kotak, mulai: k?.mulai || hari, terakhir: hari, benar: (k?.benar || 0) + (benar ? 1 : 0), salah: (k?.salah || 0) + (benar ? 0 : 1), ulang: tanggalUlang(id, kotak, hari, tes) };
}
/** Kata baru yang ternyata sudah dikuasai: langsung ke kotak 4, dan tidak memakai jatah kata baru hari itu. */
export const sudahHafal = (id, hari, tes = null) => ({ ...jawabKata({ kotak: 3, mulai: hari }, { id, benar: true, hari, tes }), hafal: true });
/** Berapa kata baru yang boleh dimulai hari ini. siap: jumlah ulangan yang menunggu. */
const jatahBaru = (kata, siap, hari) => (siap > BATAS_TUMPUK ? 0 : Math.max(0, BARU_PER_HARI - kata.filter((k) => k.mulai === hari && !k.hafal && !k.sendiri).length));
const menunggu = (kata, hari) => kata.filter((k) => !k.berhenti && k.ulang <= hari);
/** Jumlah kartu yang menunggu, tanpa membuka isi paket kata. total: jumlah kata di semua paket. */
export function jumlahKata({ kata, total, hari }) {
  const siap = menunggu(kata, hari).length;
  return { ulang: siap, baru: Math.min(jatahBaru(kata, siap, hari), Math.max(0, total - kata.filter((k) => !k.sendiri).length)) };
}
/** Kartu untuk sekali duduk: ulangan yang paling lama menunggu dulu, lalu kata baru. semua: id kata paket menurut urutan belajar. */
export function antreanKata({ kata, semua, hari }) {
  const punya = new Map(kata.map((k) => [k.id, k]));
  const siap = menunggu(kata, hari).sort((a, b) => (a.ulang === b.ulang ? a.kotak - b.kotak : a.ulang < b.ulang ? -1 : 1)).map((k) => k.id);
  const baru = semua.filter((id) => !punya.has(id)).slice(0, jatahBaru(kata, siap.length, hari));
  const ulang = siap.slice(0, SEKALI_DUDUK - baru.length);
  return { ulang, baru, siap: siap.length };
}

/** Buku Kesalahan: muncul setelah 2 hari, lalu 7 hari. Dua kali benar berturut-turut berarti selesai. */
export function jawabSalah(s, benar, hari) {
  const n = benar ? (s.benar || 0) + 1 : 0;
  return { ...s, benar: n, selesai: n >= 2, terakhir: hari, kali: (s.kali || 1) + (benar ? 0 : 1), ulang: n >= 2 ? null : geser(hari, n ? 7 : 2) };
}
export const siapSalah = (salah, hari) => salah.filter((s) => !s.selesai && s.ulang <= hari).sort((a, b) => (a.ulang < b.ulang ? -1 : a.ulang > b.ulang ? 1 : 0));
export const SEBAB = ['kosakata', 'grammar', 'bacaSoal', 'waktu', 'tidakTahu'];
/** Tiga sebab terbanyak dalam tujuh hari terakhir: [[sebab, jumlah]]. */
export function sebabTerbanyak(salah, hari) {
  const awal = geser(hari, -6), n = {};
  for (const s of salah) if (s.sebab && s.tgl >= awal && s.tgl <= hari) n[s.sebab] = (n[s.sebab] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1] || SEBAB.indexOf(a[0]) - SEBAB.indexOf(b[0])).slice(0, 3);
}
