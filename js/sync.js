// Masuk dengan Google dan sinkronisasi ke Firestore. Tanpa FIREBASE_CONFIG semua fungsi di sini diam, dan data tetap di perangkat.
// Perubahan terakhir menang memakai u (waktu ubah). s = waktu server, hanya untuk mengambil yang baru saja berubah supaya hemat kuota.
// Firestore: users/{uid}/{store}/{id} = { j: JSON | null, u, s, h: true bila dihapus }, users/{uid}/meta/setelan = { j, u, s }.
import { STORE_SINKRON, db, setKait } from './db.js';
import { FIREBASE_CONFIG } from './firebase-config.js';
import { muatSetelan, setKaitSetelan, setelan } from './setelan.js';

const CDN = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
export const tersedia = () => !!FIREBASE_CONFIG;
let fb = null;
let sedangMuat = null;
let berubah = () => {};
let jam = null;
let keadaan = 'diam'; // diam, kirim, galat, luring, ditolak
const pendengar = new Set();
const setKeadaan = (k) => { keadaan = k; pendengar.forEach((f) => f(k)); };
export const pantauKeadaan = (f) => { pendengar.add(f); f(keadaan); return () => pendengar.delete(f); };

const muat = () => (sedangMuat ||= (async () => {
  const [app, A, F] = await Promise.all([import(`${CDN}app.js`), import(`${CDN}auth.js`), import(`${CDN}firestore-lite.js`)]);
  const a = app.initializeApp(FIREBASE_CONFIG);
  const auth = A.initializeAuth(a, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], popupRedirectResolver: A.browserPopupRedirectResolver });
  await auth.authStateReady(); // sesi lama dibaca dulu, supaya akun() tidak keliru kosong
  fb = { auth, fs: F.getFirestore(a), A, F };
  return fb;
})().catch((e) => { sedangMuat = null; throw e; }));

export const akun = () => fb?.auth.currentUser || null;
/** SDK yang sudah dimuat, untuk js/kelompok.js. */
export const layanan = () => fb;
/** Siapkan SDK sebelum tombol masuk diketuk: jendela Google harus dibuka langsung dari ketukan (iPhone). */
export const siapkan = () => (tersedia() ? muat() : Promise.reject(new Error('belum dipasang')));
export const siap = () => !!fb;

/** Email akun ini ada di daftar pemilik? izin/saya tidak pernah ada; yang dilihat hanya boleh atau tidaknya dibaca (firestore.rules). */
const diizinkan = () => fb.F.getDoc(fb.F.doc(fb.fs, 'izin', 'saya')).then(() => true, (e) => { if (e.code === 'permission-denied') return false; throw e; });
export const ditolak = () => keadaan === 'ditolak';
/** Aplikasi hanya terbuka bagi akun yang terdaftar. 'masuk': belum masuk atau sesinya berakhir. 'dicabut': emailnya tidak lagi terdaftar. null: terbuka, juga tanpa internet setelah pernah masuk. */
export async function terkunci() {
  if (!tersedia()) return null;
  if (await db.kv('dicabut')) return 'dicabut';
  const p = await db.kv('pemilik');
  return !p || (fb && akun()?.uid !== p) ? 'masuk' : null;
}
/** Resolve akunnya bila emailnya terdaftar. Bila tidak, atau tidak bisa diperiksa, akunnya langsung dikeluarkan. */
export async function sahkan(user) {
  let boleh = false;
  try { boleh = await diizinkan(); } finally { if (!boleh) await batalMasuk(); }
  if (!boleh) throw Object.assign(new Error('email tidak diizinkan'), { code: 'scores/tidak-diizinkan' });
  return user;
}
/** Dipanggil langsung dari ketukan, setelah siapkan() selesai. Resolve akun, atau null bila dibatalkan. Email yang tidak diizinkan langsung dikeluarkan. */
export async function masuk() {
  const p = new fb.A.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  try {
    const { user } = await fb.A.signInWithPopup(fb.auth, p);
    return await sahkan(user);
  } catch (e) {
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code)) return null;
    throw e;
  }
}
/** Data di perangkat ini milik akun lain? Harus ditanyakan sebelum pakaiAkun(). */
export const milikAkunLain = async (uid) => { const p = await db.kv('pemilik'); return !!p && p !== uid; };
export async function pakaiAkun(uid) {
  if (await milikAkunLain(uid)) { await db.kosongkan(); await muatSetelan(); }
  await db.setKv('pemilik', uid);
  await db.setKv('dicabut', undefined);
  await sinkron();
}
/** Batal berganti akun: akun baru dikeluarkan, data di perangkat tidak disentuh. */
export const batalMasuk = () => fb.A.signOut(fb.auth);
export async function keluar() {
  await sinkron({ tunggu: true }).catch(() => {});
  const tertinggal = await belumTerkirim();
  if (tertinggal) return tertinggal;
  await fb.A.signOut(fb.auth);
  await db.kosongkan();
  await muatSetelan();
  return 0;
}
export async function belumTerkirim() {
  let n = 0;
  for (const s of STORE_SINKRON) n += (await db.mentah(s)).filter((r) => r._u !== r._k).length;
  const setelan = await db.kv('setelan');
  return n + (setelan && setelan._u !== (await db.kv('setelanTerkirim')) ? 1 : 0);
}

// Nama dokumen Firestore tidak boleh memuat "/" (mis. kata "and/or"), jadi diganti huruf mirip yang tidak pernah diketik
const keAwan = (id) => id.replaceAll('/', '\u2215'), dariAwan = (id) => id.replaceAll('\u2215', '/');
const ref = (uid, s, id) => fb.F.doc(fb.fs, 'users', uid, s, keAwan(id));
async function kirim(uid) {
  const antre = [];
  for (const s of STORE_SINKRON) for (const r of await db.mentah(s)) if (r._u !== r._k) antre.push([s, r]);
  for (let i = 0; i < antre.length; i += 400) {
    const potong = antre.slice(i, i + 400);
    const b = fb.F.writeBatch(fb.fs);
    for (const [s, { _u, _k, _hapus, ...isi }] of potong) b.set(ref(uid, s, isi.id), { j: _hapus ? null : JSON.stringify(isi), u: _u, s: fb.F.serverTimestamp(), ...(_hapus ? { h: true } : {}) });
    await b.commit();
    for (const s of new Set(potong.map(([x]) => x))) await db.tandai(s, potong.filter(([x]) => x === s).map(([, r]) => r));
  }
  const setelan = await db.kv('setelan');
  if (setelan && setelan._u !== (await db.kv('setelanTerkirim'))) {
    const { _u = 0, ...isi } = setelan;
    await fb.F.setDoc(ref(uid, 'meta', 'setelan'), { j: JSON.stringify(isi), u: _u, s: fb.F.serverTimestamp() });
    await db.setKv('setelanTerkirim', _u);
  }
}
async function ambil(uid) {
  let ada = 0;
  for (const s of STORE_SINKRON) {
    const kunci = `ambil.${s}`;
    const sejak = (await db.kv(kunci)) || 0;
    const { docs } = await fb.F.getDocs(fb.F.query(fb.F.collection(fb.fs, 'users', uid, s), fb.F.where('s', '>', fb.F.Timestamp.fromMillis(sejak)), fb.F.orderBy('s')));
    if (!docs.length) continue;
    const lokal = new Map((await db.mentah(s)).map((r) => [r.id, r]));
    const tulis = [];
    for (const d of docs) {
      const { j, u, h } = d.data(), id = dariAwan(d.id);
      if ((lokal.get(id)?._u || 0) >= u) continue; // yang di perangkat ini lebih baru
      if (h) { if (lokal.has(id)) tulis.push({ id, _buang: true }); continue; }
      try { tulis.push({ ...JSON.parse(j), id, _u: u, _k: u }); } catch { /* baris rusak dilewati */ }
    }
    if (tulis.length) { await db.taruh(s, tulis); ada += tulis.length; }
    await db.setKv(kunci, docs.at(-1).data().s.toMillis() - 1);
  }
  const d = await fb.F.getDoc(ref(uid, 'meta', 'setelan'));
  const lokal = await db.kv('setelan');
  const pertama = (await db.kv('setelanTerkirim')) === undefined; // perangkat baru: setelan yang sudah ada di akun didahulukan
  if (d.exists() && (pertama || d.data().u > (lokal?._u || 0))) {
    await db.setKv('setelan', { ...JSON.parse(d.data().j), _u: d.data().u });
    await db.setKv('setelanTerkirim', d.data().u);
    await muatSetelan();
    ada++;
  }
  return ada;
}
let berjalan = null;
/** Ambil lalu kirim. Dipanggil saat aplikasi dibuka, internet kembali, dan beberapa detik setelah ada perubahan. */
export function sinkron({ tunggu = false } = {}) {
  const u = akun();
  if (!u) return Promise.resolve();
  if (!navigator.onLine) { setKeadaan('luring'); return tunggu ? Promise.reject(new Error('luring')) : Promise.resolve(); }
  if (berjalan && tunggu) return berjalan.catch(() => {}).then(() => sinkron({ tunggu })); // putaran yang sedang jalan mungkin tidak memuat perubahan terakhir
  berjalan ||= (async () => {
    try {
      if ((await db.kv('pemilik')) !== u.uid) return; // data di perangkat ini milik akun lain: jangan pernah dicampur
      setKeadaan('kirim');
      const dicabut = !!(await db.kv('dicabut'));
      if (!(await diizinkan())) {
        await db.setKv('dicabut', true);
        setKeadaan('ditolak');
        if (!dicabut) berubah();
        if (tunggu) throw Object.assign(new Error('izin dicabut'), { code: 'scores/tidak-diizinkan' });
        return;
      }
      if (dicabut) { await db.setKv('dicabut', undefined); berubah(true); } // didaftarkan lagi
      const ada = await ambil(u.uid);
      await kirim(u.uid);
      if (setelan().kelompok?.length) await (await import('./kelompok.js')).perbarui();
      setKeadaan('diam');
      if (ada) berubah();
      if (await belumTerkirim()) nanti(); // ada yang berubah selama pengiriman
    } catch (e) { console.warn('sinkron', e); if (e.code !== 'scores/tidak-diizinkan') setKeadaan('galat'); if (tunggu) throw e; } finally { berjalan = null; }
  })();
  return berjalan;
}
const nanti = () => { clearTimeout(jam); jam = setTimeout(sinkron, 5000); };

/** Hapus semua data di server dan akunnya, lalu data di perangkat ini. Butuh masuk ulang dari ketukan. sebelum: keluar dari semua kelompok. */
export async function hapusAkun(sebelum = async () => {}) {
  const u = akun();
  await fb.A.reauthenticateWithPopup(u, new fb.A.GoogleAuthProvider());
  await sebelum();
  for (const s of [...STORE_SINKRON, 'meta']) {
    const { docs } = await fb.F.getDocs(fb.F.collection(fb.fs, 'users', u.uid, s));
    for (let i = 0; i < docs.length; i += 400) { const b = fb.F.writeBatch(fb.fs); docs.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit(); }
  }
  await fb.A.deleteUser(u);
  await db.kosongkan();
  await muatSetelan();
}
export async function mulai(kait) {
  berubah = kait.berubah;
  if (!tersedia() || !(await db.kv('pemilik'))) return;
  setKait(nanti);
  setKaitSetelan(nanti);
  addEventListener('online', () => sinkron());
  document.addEventListener('visibilitychange', () => sinkron());
  try { await muat(); fb.A.onAuthStateChanged(fb.auth, (u) => { if (u) sinkron(); else berubah(); }); } catch (e) { console.warn('SDK', e); setKeadaan('luring'); }
}
export const pesanGalat = (e) => ({
  'auth/network-request-failed': navigator.onLine ? 'galat.google' : 'galat.jaringan', 'auth/popup-blocked': 'galat.jendela', 'auth/unauthorized-domain': 'galat.domain',
  'permission-denied': 'galat.izin', 'scores/tidak-diizinkan': 'galat.tidakDiizinkan', unavailable: 'galat.jaringan',
}[e?.code] || (navigator.onLine ? 'galat.umum' : 'galat.jaringan'));
