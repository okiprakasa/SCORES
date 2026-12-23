// Penyimpanan di perangkat (IndexedDB). Aplikasi selalu bekerja dari sini, jadi tetap jalan tanpa internet.
// Setiap baris membawa _u (waktu ubah, selalu naik) dan _k (_u terakhir yang sudah terkirim). _k !== _u berarti belum terkirim.
// Baris yang dihapus menjadi nisan { id, _hapus: true } sampai penghapusannya terkirim.
const NAMA = 'scores';
const VERSI = 1;
export const STORE_SINKRON = ['kerja', 'tulisan', 'bicara', 'kata', 'salah', 'skor'];
const STORE = [...STORE_SINKRON, 'rekaman'];

let janji = null;
function buka() {
  janji ||= new Promise((ok, gagal) => {
    const r = indexedDB.open('scores', VERSI);
    r.onupgradeneeded = () => {
      for (const s of STORE) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' });
      if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv');
    };
    r.onsuccess = () => {
      r.result.onclose = () => { janji = null; }; // iOS memutus basis data setelah lama di latar belakang
      r.result.onversionchange = () => { r.result.close(); janji = null; };
      ok(r.result);
    };
    r.onerror = () => { janji = null; gagal(r.error); };
  });
  return janji;
}
async function tx(store, mode, isi, ulang = true) {
  const d = await buka();
  let t;
  try { t = d.transaction(store, mode); } catch (e) {
    if (!['InvalidStateError', 'UnknownError'].includes(e.name) || !ulang) throw e; // sambungan diputus iOS
    janji = null;
    return tx(store, mode, isi, false);
  }
  return new Promise((ok, gagal) => {
    let hasil;
    t.oncomplete = () => ok(hasil instanceof IDBRequest ? hasil.result : hasil);
    t.onerror = t.onabort = () => gagal(t.error || new Error('Penyimpanan dibatalkan'));
    hasil = isi(typeof store === 'string' ? t.objectStore(store) : t);
  });
}

let kait = null;
/** Dipanggil setiap ada perubahan yang perlu dikirim. */
export const setKait = (f) => { kait = f; };
const waktu = (lama) => Math.max(Date.now(), (lama || 0) + 1);

export const db = {
  mentah: (s) => tx(s, 'readonly', (x) => x.getAll()),
  semua: async (s) => (await db.mentah(s)).filter((r) => !r._hapus),
  ambil: async (s, id) => { const r = await tx(s, 'readonly', (x) => x.get(id)); return r?._hapus ? undefined : r; },
  /** Baca lalu tulis dalam satu transaksi, supaya dua simpanan beruntun tidak saling menimpa _u. */
  async simpan(s, baris) {
    const rec = { ...baris };
    await tx(s, 'readwrite', (x) => {
      const q = x.get(rec.id);
      q.onsuccess = () => { rec._u = waktu(q.result?._u); rec._k = q.result?._k; x.put(rec); };
    });
    if (s !== 'rekaman') kait?.(s);
    return rec;
  },
  async hapus(s, id) {
    if (s === 'rekaman') return tx(s, 'readwrite', (x) => { x.delete(id); });
    await tx([s, 'kv'], 'readwrite', (t) => {
      const x = t.objectStore(s), q = x.get(id), p = t.objectStore('kv').get('pemilik');
      // Bila perangkat sudah terhubung ke akun, baris ini mungkin sudah sampai di server walaupun belum ditandai, jadi selalu tinggalkan nisan
      p.onsuccess = () => { if (!q.result) return; if (p.result || q.result._k) x.put({ id, _hapus: true, _u: waktu(q.result._u), _k: q.result._k }); else x.delete(id); };
    });
    return kait?.(s);
  },
  /** Tulis apa adanya, dipakai sinkronisasi. */
  taruh: (s, baris) => tx(s, 'readwrite', (x) => { for (const r of baris) if (r._buang) x.delete(r.id); else x.put(r); }),
  /** Tandai baris yang sudah terkirim. Baris yang berubah selama pengiriman dibiarkan, supaya ikut kiriman berikutnya. */
  tandai: (s, baris) => tx(s, 'readwrite', (x) => {
    for (const r of baris) { const q = x.get(r.id); q.onsuccess = () => { if (q.result?._u !== r._u) return; if (r._hapus) x.delete(r.id); else x.put({ ...q.result, _k: r._u }); }; }
  }),
  kv: (k) => tx('kv', 'readonly', (x) => x.get(k)),
  setKv: (k, v) => tx('kv', 'readwrite', (x) => { if (v === undefined) x.delete(k); else x.put(v, k); }),
  kosongkan: () => tx([...STORE, 'kv'], 'readwrite', (t) => { for (const s of [...STORE, 'kv']) t.objectStore(s).clear(); }),

  /** Data pengguna untuk diunduh. Rekaman suara tidak ikut. _u ikut, supaya saat dipulihkan yang lebih baru tidak tertimpa. */
  async ekspor() {
    const data = {};
    for (const s of STORE_SINKRON) data[s] = (await db.semua(s)).map(({ _k, ...r }) => r);
    return { aplikasi: 'scores', versi: 1, dibuat: new Date().toISOString(), setelan: await db.kv('setelan'), data };
  },
  /** Masukkan isi berkas unduhan ke perangkat ini. Baris yang lebih baru di sini tidak tertimpa. Hasil: banyaknya baris yang masuk. */
  async pulihkan({ data = {} }) {
    let n = 0;
    for (const s of STORE_SINKRON) {
      const baris = (Array.isArray(data[s]) ? data[s] : []).filter((r) => r && typeof r === 'object' && typeof r.id === 'string' && r.id && r.id.length <= 300 && !r._hapus);
      if (!baris.length) continue;
      await tx(s, 'readwrite', (x) => {
        for (const { _k, ...r } of baris) {
          const u = Number.isFinite(r._u) && r._u > 0 ? Math.min(r._u, Date.now()) : 1, q = x.get(r.id);
          q.onsuccess = () => { if (q.result && q.result._u >= u) return; n++; x.put({ ...r, _u: u, _k: q.result?._k }); };
        }
      });
      kait?.(s);
    }
    return n;
  },
};

/** Minta browser tidak menghapus data saat penyimpanan penuh. */
export async function mintaTetap() {
  try { return (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { return false; }
}
