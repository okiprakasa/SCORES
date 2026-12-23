// Uji firestore.rules di emulator. Jalankan: npm --prefix tests run aturan (butuh Java 21).
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const env = await initializeTestEnvironment({ projectId: 'demo-scores', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host, port: +port } });
const sebagai = (uid, verifikasi = true) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: verifikasi }).firestore();
const [oki, istri, belum, tamu] = [sebagai('oki'), sebagai('istri'), sebagai('belum', false), env.unauthenticatedContext().firestore()];
const baris = (u = 1) => ({ j: '{"id":"a"}', u, s: serverTimestamp() });
const KODE = 'ABCDEFGH23';
let n = 0, gagal = 0;
const uji = async (nama, janji) => { n++; try { await janji; } catch (e) { gagal++; console.log(`  ✗ ${nama}: ${e.message.split('\n')[0]}`); } };
const boleh = (nama, j) => uji(nama, assertSucceeds(j));
const tolak = (nama, j) => uji(nama, assertFails(j));

await boleh('menulis tulisan sendiri', setDoc(doc(oki, 'users/oki/tulisan/a'), baris()));
await boleh('membaca milik sendiri', getDocs(collection(oki, 'users/oki/tulisan')));
await boleh('menandai terhapus', setDoc(doc(oki, 'users/oki/tulisan/b'), { j: null, u: 2, s: serverTimestamp(), h: true }));
await boleh('setelan', setDoc(doc(oki, 'users/oki/meta/setelan'), baris()));
await tolak('membaca milik orang lain', getDoc(doc(istri, 'users/oki/tulisan/a')));
await tolak('mendaftar milik orang lain', getDocs(collection(istri, 'users/oki/skor')));
await tolak('menulis ke orang lain', setDoc(doc(istri, 'users/oki/tulisan/a'), baris()));
await tolak('tamu membaca', getDoc(doc(tamu, 'users/oki/tulisan/a')));
await tolak('email belum terverifikasi', setDoc(doc(belum, 'users/belum/tulisan/a'), baris()));
await tolak('rekaman suara tidak punya tempat', setDoc(doc(oki, 'users/oki/rekaman/a'), baris()));
await tolak('meta selain setelan', setDoc(doc(oki, 'users/oki/meta/lain'), baris()));
await tolak('kolom tambahan', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), x: 1 }));
await tolak('waktu server palsu', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), s: new Date(0) }));
await tolak('dokumen terlalu besar', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), j: 'x'.repeat(200001) }));

const kelompok = (uid) => ({ nama: 'Kantor', pemilik: uid, dibuat: serverTimestamp() });
const anggota = (x = {}) => ({ panggilan: 'Oki', beruntun: 3, terakhir: '2027-01-05', ...x });
await tolak('kode pendek', setDoc(doc(oki, 'kelompok/ABC'), kelompok('oki')));
await tolak('kelompok atas nama orang lain', setDoc(doc(oki, `kelompok/${KODE}`), kelompok('istri')));
await boleh('membuat kelompok', setDoc(doc(oki, `kelompok/${KODE}`), kelompok('oki')));
await tolak('mendaftar semua kelompok', getDocs(collection(istri, 'kelompok')));
await boleh('melihat kelompok dari kodenya', getDoc(doc(istri, `kelompok/${KODE}`)));
await tolak('melihat anggota sebelum bergabung', getDocs(collection(istri, `kelompok/${KODE}/anggota`)));
await boleh('bergabung', setDoc(doc(istri, `kelompok/${KODE}/anggota/istri`), anggota({ panggilan: 'Istri' })));
await boleh('melihat anggota setelah bergabung', getDocs(collection(istri, `kelompok/${KODE}/anggota`)));
await tolak('menulis catatan anggota lain', setDoc(doc(oki, `kelompok/${KODE}/anggota/istri`), anggota()));
await tolak('menitipkan skor', setDoc(doc(istri, `kelompok/${KODE}/anggota/istri`), anggota({ skor: 7 })));
await tolak('tanggal berisi teks lain', setDoc(doc(istri, `kelompok/${KODE}/anggota/istri`), anggota({ terakhir: 'target 5.5' })));
await tolak('bergabung ke kelompok yang tidak ada', setDoc(doc(istri, 'kelompok/ZZZZZZZZ22/anggota/istri'), anggota()));
await tolak('mengganti pemilik', updateDoc(doc(istri, `kelompok/${KODE}`), { pemilik: 'istri' }));
await tolak('menghapus kelompok orang lain', deleteDoc(doc(istri, `kelompok/${KODE}`)));
await boleh('keluar dari kelompok', deleteDoc(doc(istri, `kelompok/${KODE}/anggota/istri`)));
await env.cleanup();
if (gagal) { console.log(`  ${gagal} dari ${n} gagal`); process.exit(1); }
console.log(`OK: ${n} aturan Firestore`);
process.exit(0);
