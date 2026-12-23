// Setelan pengguna: { nama, tes, per: { [tes]: { tanggal, target, lemah } }, menit, hariPanjang, menitPanjang, … }. Ikut sinkronisasi.
// Setelan khusus perangkat (tema, bahasa) ada di localStorage berawalan scores.
import { db } from './db.js';
import { bagianTes } from './format-tes.js';

const BAWAAN = { nama: '', tes: null, per: {}, menit: 30, hariPanjang: 6, menitPanjang: 60, ukuranBaca: 18 };
let s = { ...BAWAAN };
let kait = null;
export const setKaitSetelan = (f) => { kait = f; };
export const setelan = () => s;
export async function muatSetelan() { s = { ...BAWAAN, ...(await db.kv('setelan')) }; return s; }
export async function ubahSetelan(ubah) {
  s = { ...s, ...ubah, _u: Math.max(Date.now(), (s._u || 0) + 1) };
  await db.setKv('setelan', s);
  kait?.();
  return s;
}
export const ubahTes = (tes, ubah) => ubahSetelan({ tes, per: { ...s.per, [tes]: { ...s.per[tes], ...ubah } } });
/** Tes yang sedang dipelajari beserta tanggal, target, dan bagian lemahnya. */
export const tesKini = () => ({ tes: s.tes, tanggal: null, target: null, lemah: [], ...(s.per[s.tes] || {}) });
export const bagianKini = () => (s.tes ? bagianTes(s.tes) : []);
