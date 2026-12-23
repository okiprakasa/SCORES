// Kelompok hari beruntun (SPEC 4.9). Yang terkirim hanya nama panggilan, hari beruntun, dan tanggal belajar terakhir.
// Firestore: kelompok/{kode} = { nama, pemilik, dibuat }, kelompok/{kode}/anggota/{uid} = { panggilan, beruntun, terakhir }.
import { db } from './db.js';
import { beruntun } from './rencana.js';
import { setelan, ubahSetelan } from './setelan.js';
import { layanan } from './sync.js';
import { tanggal } from './util.js';

const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 huruf tanpa I, O, 0, dan 1 yang mudah tertukar
export const PALING_BANYAK = 5;
export const kodeBaru = () => [...crypto.getRandomValues(new Uint8Array(10))].map((x) => HURUF[x % 32]).join('');
/** Kode dari ketikan atau tautan undangan, atau null bila bentuknya salah. */
export const rapikanKode = (s) => { const k = String(s).trim().split('/').at(-1).toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJ-NP-Z2-9]{10,16}$/.test(k) ? k : null; };
export const kelompokSaya = () => setelan().kelompok || [];
const simpan = (daftar) => ubahSetelan({ kelompok: daftar });

const dok = (kode) => { const { F, fs } = layanan(); return F.doc(fs, 'kelompok', kode); };
const anggota = (kode, uid) => { const { F, fs } = layanan(); return F.doc(fs, 'kelompok', kode, 'anggota', uid); };
async function catatan() {
  const tgl = (await db.semua('kerja')).map((k) => k.tgl);
  return { panggilan: (setelan().nama || '?').slice(0, 30), beruntun: Math.min(beruntun(tgl, tanggal()), 4999), terakhir: tgl.reduce((a, b) => (b > a ? b : a), '') };
}
export async function buatKelompok(nama) {
  const { F, auth } = layanan(), { uid } = auth.currentUser, kode = kodeBaru();
  await F.setDoc(dok(kode), { nama: nama.trim().slice(0, 40), pemilik: uid, dibuat: F.serverTimestamp() });
  await F.setDoc(anggota(kode, uid), await catatan());
  await simpan([...kelompokSaya(), { kode, nama: nama.trim().slice(0, 40) }]);
  return kode;
}
/** Bergabung lewat kode. null bila kelompoknya tidak ada. */
export async function gabungKelompok(kode) {
  const { F, auth } = layanan(), d = await F.getDoc(dok(kode));
  if (!d.exists()) return null;
  await F.setDoc(anggota(kode, auth.currentUser.uid), await catatan());
  const { nama } = d.data();
  if (!kelompokSaya().some((k) => k.kode === kode)) await simpan([...kelompokSaya(), { kode, nama }]);
  return nama;
}
/** Catatan di kelompok dihapus lebih dulu, baru dilupakan di perangkat ini. */
export async function keluarKelompok(kode) {
  const { F, auth } = layanan();
  await F.deleteDoc(anggota(kode, auth.currentUser.uid));
  await simpan(kelompokSaya().filter((k) => k.kode !== kode));
}
/** Anggota, dari hari beruntun terbanyak. Yang terlewat lebih dari sehari dihitung nol, karena catatannya hanya diperbarui saat ia belajar. */
export async function isiKelompok(kode) {
  const { F, fs, auth } = layanan(), { docs } = await F.getDocs(F.collection(fs, 'kelompok', kode, 'anggota'));
  return docs.map((d) => ({ ...d.data(), saya: d.id === auth.currentUser.uid })).sort((a, b) => b.beruntun - a.beruntun || a.panggilan.localeCompare(b.panggilan));
}
/** Dipanggil setiap selesai sinkronisasi. Hanya mengirim bila ada yang berubah. */
export async function perbarui() {
  const daftar = kelompokSaya();
  if (!daftar.length) return;
  const isi = await catatan(), sidik = JSON.stringify([isi, daftar.map((k) => k.kode)]);
  if ((await db.kv('kelompokTerkirim')) === sidik) return;
  const { F, auth } = layanan();
  for (const { kode } of daftar) await F.setDoc(anggota(kode, auth.currentUser.uid), isi).catch((e) => { if (e.code !== 'permission-denied') throw e; }); // kelompoknya sudah dihapus pembuatnya
  await db.setKv('kelompokTerkirim', sidik);
}
/** Sebelum akun dihapus, catatannya di semua kelompok ikut dihapus. */
export async function keluarSemua() { for (const { kode } of kelompokSaya()) await keluarKelompok(kode); }
