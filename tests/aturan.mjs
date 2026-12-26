// Uji firestore.rules di emulator. Jalankan: npm --prefix tests run aturan (butuh Java 21).
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { susunAturan } from '../alat/izin.mjs';

const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const env = await initializeTestEnvironment({ projectId: 'demo-scores', firestore: { rules: susunAturan(readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), ['oki@example.com', 'istri@example.com', 'belum@example.com']), host, port: +port } });
const sebagai = (uid, verifikasi = true, email = `${uid}@example.com`) => env.authenticatedContext(uid, { email, email_verified: verifikasi }).firestore();
const [oki, istri, belum, tamu] = [sebagai('oki'), sebagai('istri'), sebagai('belum', false), env.unauthenticatedContext().firestore()];
const [asing, okiBesar] = [sebagai('asing'), sebagai('oki', true, 'Oki@Example.com')]; // asing tidak ada di daftar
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
await boleh('email terdaftar lolos pemeriksaan izin', getDoc(doc(oki, 'izin/saya')));
await boleh('huruf besar pada email tidak berpengaruh', getDoc(doc(okiBesar, 'izin/saya')));
await tolak('email lain gagal pemeriksaan izin', getDoc(doc(asing, 'izin/saya')));
await tolak('email terdaftar yang belum terverifikasi', getDoc(doc(belum, 'izin/saya')));
await tolak('tamu memeriksa izin', getDoc(doc(tamu, 'izin/saya')));
await tolak('menulis izin sendiri', setDoc(doc(asing, 'izin/saya'), { ya: true }));
await tolak('email lain menulis datanya', setDoc(doc(asing, 'users/asing/tulisan/a'), baris()));
await tolak('email lain membaca milik orang', getDocs(collection(asing, 'users/oki/tulisan')));
await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'users/asing/tulisan/lama'), baris()));
await boleh('yang izinnya dicabut membaca datanya', getDocs(collection(asing, 'users/asing/tulisan')));
await boleh('yang izinnya dicabut menghapus datanya', deleteDoc(doc(asing, 'users/asing/tulisan/lama')));
await tolak('rekaman suara tidak punya tempat', setDoc(doc(oki, 'users/oki/rekaman/a'), baris()));
await tolak('meta selain setelan', setDoc(doc(oki, 'users/oki/meta/lain'), baris()));
await tolak('kolom tambahan', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), x: 1 }));
await tolak('penanda hapus berisi teks', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), h: 'x'.repeat(300000) }));
await tolak('waktu server palsu', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), s: new Date(0) }));
await tolak('dokumen terlalu besar', setDoc(doc(oki, 'users/oki/tulisan/c'), { ...baris(), j: 'x'.repeat(200001) }));

const kelompok = (uid) => ({ nama: 'Kantor', pemilik: uid, dibuat: serverTimestamp() });
const anggota = (x = {}) => ({ panggilan: 'Oki', beruntun: 3, terakhir: '2027-01-05', ...x });
await tolak('kode pendek', setDoc(doc(oki, 'kelompok/ABC'), kelompok('oki')));
await tolak('kelompok atas nama orang lain', setDoc(doc(oki, `kelompok/${KODE}`), kelompok('istri')));
await boleh('membuat kelompok', setDoc(doc(oki, `kelompok/${KODE}`), kelompok('oki')));
await tolak('mendaftar semua kelompok', getDocs(collection(istri, 'kelompok')));
await boleh('melihat kelompok dari kodenya', getDoc(doc(istri, `kelompok/${KODE}`)));
await tolak('email lain melihat kelompok', getDoc(doc(asing, `kelompok/${KODE}`)));
await tolak('email lain bergabung', setDoc(doc(asing, `kelompok/${KODE}/anggota/asing`), anggota()));
await tolak('email lain membuat kelompok', setDoc(doc(asing, 'kelompok/ABCDEFGH24'), kelompok('asing')));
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
