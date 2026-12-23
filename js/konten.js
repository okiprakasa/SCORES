// Paket soal: daftar dan isinya. Berkas yang pernah dibuka disimpan service worker, jadi tetap bisa dipakai tanpa internet.
let daftar = null;
const isi = new Map();
const ambil = async (jalur) => { const r = await fetch(new URL(`../soal/${jalur}`, import.meta.url)); if (!r.ok) throw new Error(`soal/${jalur}: ${r.status}`); return r.json(); };

/** Semua paket tayang: [{ id, tes[], bagian, jenis, judul, tingkat, menit, jalur }]. */
export async function semuaPaket() {
  daftar ||= ambil('daftar.json').then((d) => d.paket.filter((p) => p.status === 'tayang'), (e) => { daftar = null; throw e; });
  return daftar;
}
export const paketTes = async (tes) => (await semuaPaket()).filter((p) => p.tes.includes(tes));
export async function bukaPaket(id) {
  if (isi.has(id)) return isi.get(id);
  const p = (await semuaPaket()).find((x) => x.id === id);
  if (!p) throw new Error(`paket ${id} tidak ada`);
  const paket = await ambil(p.jalur);
  isi.set(id, paket);
  return paket;
}
/** Simpan semua paket untuk satu tes supaya bisa dikerjakan tanpa internet. Berkasnya kecil, tanpa audio. */
export async function siapkanLuring(tes) {
  if (!navigator.onLine || navigator.connection?.saveData || !navigator.serviceWorker?.controller) return;
  const simpan = await caches.open('scores-soal');
  for (const p of await paketTes(tes)) {
    const url = new URL(`../soal/${p.jalur}`, import.meta.url).href;
    if (!(await simpan.match(url))) await fetch(url).catch(() => {});
  }
}
