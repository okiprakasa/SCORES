// Paket soal: daftar dan isinya. Berkas yang pernah dibuka disimpan service worker, jadi tetap bisa dipakai tanpa internet.
import { TES } from './format-tes.js';
import { gabung } from './gabung.js';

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
  if (id.includes('+')) { // satu bagian tes penuh dari beberapa paket
    const daftar = await Promise.all(id.split('+').map(bukaPaket)), { tes, bagian } = daftar[0];
    const gabungan = gabung(id, daftar, bagian === 'listening' ? daftar.reduce((a, p) => a + p.menit, 0) : TES[tes[0]].bagian[bagian].menit);
    if (daftar.every((p) => p.audio)) gabungan.audio = { kb: daftar.reduce((a, p) => a + p.audio.kb, 0) };
    gabungan.tinjau = daftar[0].tinjau;
    isi.set(id, gabungan);
    return gabungan;
  }
  const p = (await semuaPaket()).find((x) => x.id === id);
  if (!p) throw new Error(`paket ${id} tidak ada`);
  const paket = await ambil(p.jalur);
  isi.set(id, paket);
  return paket;
}
let daftarKata = null;
/** Daftar paket kata yang tayang: [{ id, judul, tes, tingkat, jumlah }]. */
export async function paketKata(tes) {
  daftarKata ||= ambil('kata.json').then((d) => d.paket.filter((p) => p.status === 'tayang'), (e) => { daftarKata = null; throw e; });
  return (await daftarKata).filter((p) => p.tes.includes(tes));
}
export async function isiPaketKata(id) {
  if (!isi.has(`kata/${id}`)) isi.set(`kata/${id}`, await ambil(`kata/${id}.json`));
  return isi.get(`kata/${id}`);
}
/** Semua kata untuk satu tes, berurutan menurut paketnya. */
export async function semuaKata(tes) {
  const paket = await Promise.all((await paketKata(tes)).map((p) => isiPaketKata(p.id)));
  return paket.flatMap((p) => p.kata.map((k) => ({ ...k, id: k.k, paket: p.id })));
}
/** Paket yang memuat satu soal, beserta soalnya. null hanya bila soalnya sudah ditarik. Gagal memuat (mis. luring) melempar galat. */
export async function bukaSoal(idPaket, idSoal) {
  if (!(await semuaPaket()).some((p) => p.id === idPaket)) return null;
  const paket = await bukaPaket(idPaket);
  const s = paket.soal.find((x) => String(x.id) === String(idSoal));
  return s ? { paket, s } : null;
}
/** Cari kata di semua paket, termasuk bentuk berakhiran sederhana: "assessed" menemukan "assess". */
export async function cariKata(kata) {
  await paketKata('');
  const semua = (await Promise.all((await daftarKata).map((p) => isiPaketKata(p.id)))).flatMap((p) => p.kata);
  const calon = [kata, kata.replace(/(?:s|es|d|ed|ing|ly)$/, ''), kata.replace(/(?:ed|ing|es)$/, 'e'), kata.replace(/(?:ies|ied)$/, 'y')];
  return semua.find((x) => calon.includes(x.k)) || null;
}
/** Simpan semua paket untuk satu tes supaya bisa dikerjakan tanpa internet. Berkasnya kecil, tanpa audio. */
export async function siapkanLuring(tes) {
  if (!navigator.onLine || navigator.connection?.saveData || !navigator.serviceWorker?.controller) return;
  const simpan = await caches.open('scores-soal');
  const kata = (await paketKata(tes).catch(() => [])).map((p) => `kata/${p.id}.json`);
  for (const jalur of [...kata, ...(await paketTes(tes)).map((p) => p.jalur)]) {
    const url = new URL(`../soal/${jalur}`, import.meta.url).href;
    if (!(await simpan.match(url))) await fetch(url).catch(() => {});
  }
}
