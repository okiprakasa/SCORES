// Menggabungkan beberapa paket menjadi satu bagian tes penuh, mis. tiga bacaan IELTS dengan 60 menit bersama. Logika murni.

/** id gabungan: "ielts-ac-r-001+ielts-ac-r-004+ielts-ac-r-009". Setiap teks dan soal menyimpan paket asalnya. */
export function gabung(id, daftar, menit) {
  const n = (p, x) => `${p.id}.${x}`;
  return {
    id, tes: daftar[0].tes, bagian: daftar[0].bagian, judul: '', menit, gabungan: daftar.map((p) => p.id),
    kelompok: daftar.flatMap((p) => (p.kelompok || []).map((k) => ({ ...k, id: n(p, k.id) }))),
    teks: daftar.flatMap((p) => p.teks.map((x) => ({ ...x, p: n(p, x.p), huruf: x.p, grup: p.id, judul: p.bagian === 'reading' && x === p.teks[0] ? p.judul : undefined, asal: { paket: p.id, p: x.p, sidik: p.audio?.sidik } }))),
    soal: daftar.flatMap((p) => p.soal.map((s) => ({ ...s, id: n(p, s.id), grup: p.id, ...(s.p && { p: n(p, s.p) }), ...(s.kelompok && { kelompok: n(p, s.kelompok) }), ...(s.bukti && { bukti: { ...s.bukti, p: n(p, s.bukti.p), huruf: s.bukti.p } }), asal: { paket: p.id, soal: s.id } }))),
  };
}

/**
 * Paket untuk satu simulasi: yang paling lama tidak dikerjakan lebih dulu, lalu diurutkan dari yang mudah.
 * paket: daftar satu bagian. jumlah: banyak teks. kerja: riwayat. Mengembalikan id, atau null bila paketnya kurang.
 */
export function pilihBagian(paket, jumlah, kerja) {
  const terakhir = new Map();
  for (const k of kerja) if (k.paket && k.tgl > (terakhir.get(k.paket) || '')) terakhir.set(k.paket, k.tgl);
  const lama = (p) => terakhir.get(p.id) || '';
  if (paket.some((p) => p.ke)) { // Listening IELTS: satu set utuh, bagian 1 sampai 4
    const set = [];
    for (let i = 0; i + jumlah <= paket.length; i += jumlah) set.push(paket.slice(i, i + jumlah));
    const utuh = set.filter((s) => s.every((p, i) => p.ke === i + 1));
    const urut = utuh.map((s) => [s.map(lama).sort().at(-1), s]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    return urut[0]?.[1].map((p) => p.id) || null;
  }
  if (paket.length < jumlah) return null;
  const urut = [...paket].sort((a, b) => (lama(a) < lama(b) ? -1 : lama(a) > lama(b) ? 1 : 0));
  return urut.slice(0, jumlah).sort((a, b) => a.tingkat - b.tingkat).map((p) => p.id);
}
