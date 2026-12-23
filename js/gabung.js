// Menggabungkan beberapa paket menjadi satu bagian tes penuh, mis. tiga bacaan IELTS dengan 60 menit bersama. Logika murni.

/** id gabungan: "ielts-ac-r-001+ielts-ac-r-004+ielts-ac-r-009". Setiap teks dan soal menyimpan paket asalnya. */
export function gabung(id, daftar, menit) {
  const n = (p, x) => `${p.id}.${x}`;
  return {
    id, tes: daftar[0].tes, bagian: daftar[0].bagian, judul: '', menit, gabungan: daftar.map((p) => p.id),
    kelompok: daftar.flatMap((p) => (p.kelompok || []).map((k) => ({ ...k, id: n(p, k.id) }))),
    teks: daftar.flatMap((p) => (p.teks || []).map((x) => ({ ...x, p: n(p, x.p), huruf: x.p, grup: p.id, judul: x.jenis ? x.judul : p.bagian === 'reading' && x === p.teks[0] ? p.judul : undefined, asal: { paket: p.id, p: x.p, sidik: p.audio?.sidik } }))),
    soal: daftar.flatMap((p) => p.soal.map((s) => ({ ...s, id: n(p, s.id), grup: p.id, ...(s.p && { p: n(p, s.p) }), ...(s.kelompok && { kelompok: n(p, s.kelompok) }), ...(s.bukti && { bukti: { ...s.bukti, p: n(p, s.bukti.p), huruf: s.bukti.p } }), asal: { paket: p.id, soal: s.id } }))),
  };
}

/** Lama satu bagian penuh. Listening mengikuti audionya, bagian lain memakai waktu resmi, kecuali satu paket sudah berisi seluruh bagian. */
export const menitGabungan = (daftar, bagian, resmi) => (daftar.length === 1 || bagian === 'listening' ? daftar.reduce((a, p) => a + p.menit, 0) : resmi);

/** Set utuh dari paket yang bagiannya berurutan (ke 1 sampai jumlah). Potongan set yang salah satu paketnya ditarik dilewati. */
export function setUtuh(paket, jumlah) {
  const set = [];
  let kini = [];
  for (const p of paket) {
    kini = p.ke === kini.length + 1 ? [...kini, p] : p.ke === 1 ? [p] : [];
    if (kini.length === jumlah) { set.push(kini); kini = []; }
  }
  return set;
}
/**
 * Jumlah benar satu set yang dikerjakan bagian demi bagian di mode tes, atau bagian mana yang belum: { benar, dari } atau { sisa: [paket] }.
 * kerja: riwayat yang masih berlaku. kini: { paket, benar, dari } yang baru selesai.
 */
export function nilaiSet(set, kerja, kini) {
  const milik = set.map((p) => (p.id === kini.paket ? kini : kerja.filter((k) => k.paket === p.id && k.mode === 'tes' && !k.gabungan && k.dari > 0).reduce((a, k) => (!a || k._u > a._u ? k : a), null)));
  const sisa = set.filter((_, i) => !milik[i]);
  return sisa.length ? { sisa } : { benar: milik.reduce((a, k) => a + k.benar, 0), dari: milik.reduce((a, k) => a + k.dari, 0) };
}

/**
 * Paket untuk satu simulasi: yang paling lama tidak dikerjakan lebih dulu, lalu diurutkan dari yang mudah.
 * paket: daftar satu bagian. jumlah: banyak teks. kerja: riwayat. Mengembalikan id, atau null bila paketnya kurang.
 */
export function pilihBagian(paket, jumlah, kerja) {
  const terakhir = new Map();
  for (const k of kerja) if (k.paket && k.tgl > (terakhir.get(k.paket) || '')) terakhir.set(k.paket, k.tgl);
  const lama = (p) => terakhir.get(p.id) || '';
  if (paket.some((p) => p.ke)) { // satu set utuh yang bagiannya berurutan, mis. Listening IELTS bagian 1 sampai 4
    const urut = setUtuh(paket, jumlah).map((s) => [s.map(lama).sort().at(-1), s]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    return urut[0]?.[1].map((p) => p.id) || null;
  }
  if (paket.length < jumlah) return null;
  const urut = [...paket].sort((a, b) => (lama(a) < lama(b) ? -1 : lama(a) > lama(b) ? 1 : 0));
  return urut.slice(0, jumlah).sort((a, b) => a.tingkat - b.tingkat).map((p) => p.id);
}
