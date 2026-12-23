// Simulasi satu bagian atau seluruh tes: susunan langkah, dan kemajuannya di kv "simulasi". Pengerjaannya memakai layar latihan biasa.
import { db } from './db.js';
import { SIMULASI, TES, bagianTes, keluarga, tugas } from './format-tes.js';
import { menitGabungan, pilihBagian } from './gabung.js';
import { geser, h, id, tanggal } from './util.js';
import { t } from './teks.js';

const UMUR = 7; // hari. Simulasi yang ditinggalkan lebih lama dianggap batal
const jalur = (x) => ({ susun: `susun/${x.paket}`, set: `bicara/${x.paket}`, interview: `bicara/${x.paket}`, ulang: `ulang/${x.paket}`, latihan: `soal/${x.paket}/tes` }[x.jenis] || `tulis/${x.paket}/penuh`);

/** Langkah satu bagian tes, atau null bila paketnya belum cukup. paket: semua paket tayang untuk tes itu. */
export function langkahBagian(tes, bagian, paket, kerja) {
  const aturan = SIMULASI[keluarga(tes)]?.[bagian], milik = paket.filter((p) => p.bagian === bagian);
  if (!aturan) return null;
  if (aturan.gabung) {
    const pilih = pilihBagian(milik, aturan.gabung, kerja);
    if (!pilih) return null;
    const x = { bagian, jenis: 'latihan', paket: pilih.join('+'), menit: menitGabungan(pilih.map((i) => milik.find((p) => p.id === i)), bagian, TES[tes].bagian[bagian].menit) };
    return [{ ...x, jalur: jalur(x) }];
  }
  const langkah = [];
  for (const jenis of aturan.urut.filter((j) => tugas(tes, j) || j === 'set')) {
    const pilih = pilihBagian(milik.filter((p) => p.jenis === jenis), 1, kerja);
    if (!pilih) return null;
    const x = { bagian, jenis, paket: pilih[0], menit: tugas(tes, jenis)?.menit || (jenis === 'set' ? TES[tes].bagian.speaking.menit : Math.round(TES[tes].bagian.speaking.menit / 2)) };
    langkah.push({ ...x, jalur: jalur(x) });
  }
  return langkah;
}
/** Semua bagian yang bisa disimulasikan, berurutan seperti di tes: [{ bagian, langkah | null }]. */
export const pilihanSimulasi = (tes, paket, kerja) => bagianTes(tes).map((bagian) => ({ bagian, langkah: langkahBagian(tes, bagian, paket, kerja) }));

export async function simulasiKini() {
  const s = await db.kv('simulasi');
  return s && s.tgl >= geser(tanggal(), -UMUR) ? s : null;
}
export const mulaiSimulasi = (tes, langkah, penuh) => db.setKv('simulasi', { id: id(), tes, tgl: tanggal(), penuh, langkah: langkah.map((x) => ({ ...x, selesai: false })) });
export const akhiriSimulasi = () => db.setKv('simulasi', undefined);
/** Dipanggil setiap satu latihan selesai. Langkah yang cocok dicentang. Soal berkunci hanya dihitung bila dikerjakan seperti tes dan ada skornya. */
export async function tandaiSimulasi(k, skor = null) {
  if (k.jenis === 'latihan' && (k.mode !== 'tes' || skor === null)) return;
  const s = await simulasiKini();
  const x = s?.tes === k.tes && k.langkah !== 'kerangka' && s.langkah.find((y) => !y.selesai && y.paket === (k.gabungan || k.paket));
  if (!x) return;
  Object.assign(x, { selesai: true, ref: k.ref || null, skor, benar: k.gabungan ? null : k.benar ?? null, dari: k.gabungan ? null : k.dari ?? null });
  await db.setKv('simulasi', s);
}
/** Tombol kembali ke simulasi yang sedang berjalan, atau null. Dipasang di layar hasil. */
export async function tombolSimulasi(kelas = 'tombol utama') {
  const s = await simulasiKini();
  if (!s) return null;
  const n = s.langkah.filter((x) => x.selesai).length;
  return h('a', { class: kelas, href: '#/simulasi' }, t(n < s.langkah.length ? 'simulasi.lanjut' : 'simulasi.lihatHasil', { n, dari: s.langkah.length }));
}
