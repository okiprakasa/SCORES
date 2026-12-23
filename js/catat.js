// Mencatat hasil belajar: pengerjaan (kerja), skor, dan kesalahan untuk Buku Kesalahan.
import { db } from './db.js';
import { tandaiSimulasi } from './simulasi.js';
import { geser, id, tanggal } from './util.js';

/** Satu tugas selesai. Dipakai rencana harian, hari beruntun, dan pemilihan paket berikutnya. skor: hanya untuk simulasi yang sedang berjalan. */
export async function catatKerja(k, skor = null) {
  await db.simpan('kerja', { id: id(), tgl: tanggal(), detik: 0, ...k });
  await tandaiSimulasi(k, skor);
}
export const catatSkor = (s) => db.simpan('skor', { id: id(), tgl: tanggal(), ...s });

/** Soal berkunci yang salah. Kesalahan yang sama tidak dobel: hitungannya naik dan jadwalnya diulang dari awal. */
export async function catatSalah({ tes, bagian, paket, soal, jawab = '' }) {
  const kunci = `${paket}.${soal}`;
  const lama = await db.ambil('salah', kunci);
  return db.simpan('salah', { sebab: null, ...lama, id: kunci, asal: 'soal', tes, bagian, paket, soal, jawab: String(jawab).slice(0, 300), tgl: tanggal(), kali: (lama?.kali || 0) + 1, benar: 0, ulang: geser(tanggal(), 2), selesai: false });
}
/** Kesalahan bahasa dari penilaian Writing dan Speaking, setelah disetujui pengguna. */
export const catatSalahBahasa = ({ tes, bagian, ref, salah, benar, jenis }) => db.simpan('salah', { id: id(), asal: 'nilai', tes, bagian, ref, salah: salah.slice(0, 500), betul: benar.slice(0, 500), jenis, tgl: tanggal(), kali: 1, benar: 0, ulang: geser(tanggal(), 2), selesai: false, sebab: null });
/** Bentuk kata yang disimpan, sekaligus namanya di Firestore: huruf kecil, tanpa tanda baca di tepi. */
export const rapikanKata = (k) => String(k).toLowerCase().replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').slice(0, 60);
/** Kata dari bacaan atau tulisan sendiri. false bila katanya sudah ada di daftar ulang. */
export async function catatKataSendiri({ k: ketikan, arti, contoh = '' }) {
  const k = rapikanKata(ketikan);
  if (!k || await db.ambil('kata', k)) return false;
  const hari = tanggal();
  await db.simpan('kata', { id: k, sendiri: true, arti: arti.slice(0, 200), contoh: contoh.slice(0, 300), kotak: 1, mulai: hari, terakhir: hari, ulang: geser(hari, 1), benar: 0, salah: 0 });
  return true;
}
