// Menghubungkan rencana.js dengan data di perangkat: rencana hari ini, tugas yang selesai, dan alamat layarnya.
import { db } from './db.js';
import { paketKata, paketTes } from './konten.js';
import { beruntun, kunciTugas, rencanaDepan, rencanaHari, saranLemah } from './rencana.js';
import { setelan, tesKini } from './setelan.js';
import { jumlahKata, siapSalah } from './ulang.js';
import { geser, tanggal } from './util.js';

/** Tulisan yang sudah dinilai sebelum hari ini dan belum ditulis ulang. */
export function perluUlang(tulisan, tes, hari) {
  return tulisan.filter((x) => x.tes === tes && x.hasil?.length && !x.tanpaUlang).map((x) => ({ x, h: x.hasil.at(-1) }))
    .filter(({ x, h }) => h.tgl < hari && h.tgl >= geser(hari, -21) && !(x.versi || []).slice(h.versi).some((v) => v.tgl < hari))
    .sort((a, b) => (a.h.tgl < b.h.tgl ? 1 : -1)).map(({ x }) => ({ bagian: 'writing', jenis: x.jenis, paket: x.paket, ref: x.id }));
}
export async function hariIni() {
  const hari = tanggal(), s = setelan(), t = tesKini();
  const [kerja, tulisan, skor, kata, salah, paket, daftarKata] = await Promise.all([...['kerja', 'tulisan', 'skor', 'kata', 'salah'].map(db.semua), paketTes(t.tes).catch(() => []), paketKata(t.tes).catch(() => [])]);
  // Blok yang sudah selesai hari ini tetap tercantum, supaya jatah tugas lainnya tidak berubah di tengah hari
  const sudah = (jenis) => +kerja.some((k) => k.tes === t.tes && k.tgl === hari && k.jenis === jenis);
  const n = jumlahKata({ kata, total: daftarKata.reduce((a, p) => a + p.jumlah, 0), hari });
  const masukan = { hari, ...t, menit: s.menit, hariPanjang: s.hariPanjang, menitPanjang: s.menitPanjang, kerja, paket, ulang: perluUlang(tulisan, t.tes, hari), kata: n.ulang + n.baru || sudah('kata'), salah: siapSalah(salah.filter((s) => s.tes === t.tes), hari).length || sudah('salah') };
  const rencana = rencanaHari(masukan);
  const beres = kerja.filter((k) => k.tes === t.tes && k.tgl === hari);
  const selesai = new Set(beres.map(kunciTugas));
  const menit = {};
  for (const k of kerja) menit[k.tgl] = (menit[k.tgl] || 0) + (k.detik || 0) / 60;
  const latihan = {}; // jumlah latihan per bagian dalam tujuh hari terakhir, untuk kristal
  for (const k of kerja) if (k.tes === t.tes && k.bagian && k.tgl > geser(hari, -7) && k.tgl <= hari) latihan[k.bagian] = (latihan[k.bagian] || 0) + 1;
  return {
    latihan, rencana, tugas: rencana.tugas.map((x) => ({ ...x, selesai: selesai.has(kunciTugas(x)) })), menit,
    beruntun: beruntun(kerja.map((k) => k.tgl), hari), hariBelajar: new Set(kerja.map((k) => k.tgl)),
    depan: rencanaDepan({ ...masukan, hari: geser(hari, 1), kerja: [...kerja, ...rencana.tugas.filter((x) => x.bagian).map((x) => ({ ...x, tes: t.tes, tgl: hari }))] }, 6),
    saran: s.saranDitolak === hari.slice(0, 7) ? null : saranLemah({ ...t, skor }),
    judul: Object.fromEntries(paket.map((p) => [p.id, p.judul])), kosong: !kerja.length,
  };
}
export function jalurTugas(x) {
  if (x.jenis === 'kata' || x.jenis === 'salah') return x.jenis === 'kata' ? 'kata/ulang' : 'kata/salah';
  if (x.jenis === 'buku') return `kemajuan/catat/${x.bagian}`;
  if (x.jenis === 'susun') return `susun/${x.paket}`;
  if (x.jenis === 'ulang') return `ulang/${x.paket}`;
  if (x.bagian === 'speaking') return `bicara/${x.paket}`;
  if (x.bagian === 'writing') return `tulis/${x.paket}/${x.langkah || 'penuh'}${x.ref ? `/${x.ref}` : ''}`;
  return `soal/${x.paket}${x.tes ? '/tes' : ''}`; // dua minggu terakhir langsung seperti tes
}
/** Nama tugas untuk layar, mis. "Task 2: kerangka dan pembuka". Kuncinya di teks: jenis.* dan langkah.*. */
export const namaTugas = (t, x) => `${t(`jenis.${x.jenis}`)}${x.langkah ? `: ${t(`langkah.${x.langkah}`)}` : ''}`;
