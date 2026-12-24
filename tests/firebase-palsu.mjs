// Firebase tiruan untuk e2e: auth dan firestore/lite di memori Node, dipakai bersama oleh beberapa konteks browser (perangkat).
// Hanya fungsi yang dipakai js/sync.js dan js/kelompok.js. Aturan Firestore diuji terpisah di tests/aturan.mjs.
const APP = 'export const initializeApp = (k) => ({ k });';
const AUTH = `
const baca = () => { const u = localStorage.getItem('palsu.uid'); return u ? { uid: u, email: u + '@contoh.test', displayName: u } : null; };
const dengar = new Set();
let pulih = false;
const sesi = new Promise((ok) => setTimeout(() => { pulih = true; ok(); }, 300)); // seperti aslinya: akun baru diketahui setelah sesi dibaca
const auth = { get currentUser() { return pulih ? baca() : null; }, authStateReady: () => sesi };
const beri = () => dengar.forEach((f) => f(baca()));
export const indexedDBLocalPersistence = {}, browserLocalPersistence = {}, browserPopupRedirectResolver = {};
export const initializeAuth = () => auth;
export class GoogleAuthProvider { setCustomParameters() {} }
export const signInWithPopup = async () => { await sesi; localStorage.setItem('palsu.uid', window.__akun || 'oki'); beri(); return { user: baca() }; };
export const reauthenticateWithPopup = async () => ({});
export const signOut = async () => { localStorage.removeItem('palsu.uid'); beri(); };
export const deleteUser = async () => { localStorage.removeItem('palsu.uid'); beri(); };
export const onAuthStateChanged = (a, f) => { dengar.add(f); sesi.then(() => f(baca())); return () => dengar.delete(f); };`;
const FS = `
const kirim = (x) => window.__fs(JSON.stringify(x)).then((r) => { const h = JSON.parse(r); if (h?.galat) throw Object.assign(new Error(h.galat), { code: h.galat }); return h; });
const jadiTs = (d) => d && Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v && v.__ts ? new Timestamp(v.__ts) : v]));
export class Timestamp { constructor(m) { this.m = m; } toMillis() { return this.m; } static fromMillis(m) { return new Timestamp(m); } toJSON() { return { __ts: this.m }; } }
export const getFirestore = () => ({});
export const doc = (a, ...p) => { if (p.some((x) => x.includes('/')) || p.includes('.') || p.includes('..')) throw new Error('nama dokumen tidak sah: ' + p.join(' ')); return dok(a, ...p); };
const dok = (a, ...p) => ({ jalur: [a.jalur, ...p].filter(Boolean).join('/'), id: p.at(-1) });
export const collection = (a, ...p) => ({ jalur: [a.jalur, ...p].filter(Boolean).join('/') });
export const where = (k, op, v) => ({ k, op, v }); export const orderBy = (k) => ({ urut: k }); export const limit = (n) => ({ n });
export const query = (c, ...s) => ({ ...c, s });
export const serverTimestamp = () => ({ __server: true });
const satu = (r, jalur) => ({ id: jalur.split('/').at(-1), ref: { jalur }, exists: () => !!r, data: () => jadiTs(r) });
export const getDoc = async (r) => satu(await kirim({ a: 'ambil', jalur: r.jalur }), r.jalur);
export const getDocs = async (q) => { const docs = (await kirim({ a: 'daftar', jalur: q.jalur, s: q.s || [] })).map(([j, d]) => satu(d, j)); return { docs, empty: !docs.length, size: docs.length }; };
export const setDoc = (r, d, o) => kirim({ a: 'tulis', isi: [[r.jalur, d, !!o?.merge]] });
export const updateDoc = (r, d) => kirim({ a: 'tulis', isi: [[r.jalur, d, true]] });
export const deleteDoc = (r) => kirim({ a: 'tulis', isi: [[r.jalur, null]] });
export const writeBatch = () => { const isi = []; return { set: (r, d) => isi.push([r.jalur, d]), delete: (r) => isi.push([r.jalur, null]), commit: () => kirim({ a: 'tulis', isi }) }; };`;

export const buatFirestore = () => ({ data: new Map(), jam: 1e12, putus: false, ditolak: false }); // ditolak: email yang masuk tidak ada di daftar izin
/** Pasang di satu konteks browser. awan = buatFirestore(), boleh dipakai beberapa konteks. */
export async function pasangFirebase(ctx, awan) {
  const js = (body) => (r) => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body });
  await ctx.route('**/firebase-app.js', js(APP));
  await ctx.route('**/firebase-auth.js', js(AUTH));
  await ctx.route('**/firebase-firestore-lite.js', js(FS));
  await ctx.exposeFunction('__fs', (teks) => {
    if (awan.putus) return JSON.stringify({ galat: 'unavailable' });
    const x = JSON.parse(teks);
    if (awan.tolakTulis && x.a === 'tulis' && x.isi.some(([, d]) => d)) return JSON.stringify({ galat: 'permission-denied' });
    if (awan.ditolak && (x.jalur === 'izin/saya' || (x.a === 'tulis' && x.isi.some(([, d]) => d)))) return JSON.stringify({ galat: 'permission-denied' });
    if (x.a === 'ambil') return JSON.stringify(awan.data.get(x.jalur) || null);
    if (x.a === 'daftar') {
      const n = x.jalur.split('/').length + 1, nilai = (v) => (v?.__ts ?? v);
      let h = [...awan.data].filter(([j]) => j.startsWith(`${x.jalur}/`) && j.split('/').length === n);
      for (const s of x.s) { if (s.op === '>') h = h.filter(([, d]) => nilai(d[s.k]) > nilai(s.v)); if (s.urut) h.sort((a, b) => nilai(a[1][s.urut]) - nilai(b[1][s.urut])); if (s.n) h = h.slice(0, s.n); }
      return JSON.stringify(h);
    }
    for (const [j, d, gabung] of x.isi) {
      if (!d) { awan.data.delete(j); continue; }
      const isi = Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v?.__server ? { __ts: ++awan.jam } : v]));
      awan.data.set(j, gabung ? { ...awan.data.get(j), ...isi } : isi);
    }
    return 'null';
  });
}
export const KONFIG_PALSU = { 'js/firebase-config.js': () => 'export const FIREBASE_CONFIG = { projectId: "palsu" };\n' };
