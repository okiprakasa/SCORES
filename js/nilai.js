// Memeriksa jawaban Reading, Listening, dan Structure. Logika murni.
const rapi = (s) => String(s ?? '').normalize('NFKC').replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
/** Huruf besar, tanda baca di ujung, dan pemisah ribuan diabaikan. Ejaan, kata sandang, dan bentuk jamak tidak. */
export const samakan = (s) => rapi(s).toLowerCase().replace(/^["'(]+|["').,;:!?]+$/g, '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/\s*-\s*/g, '-').replace(/([$£€])\s+(?=\d)/g, '$1').trim();
export const banyakKata = (s, angka = false) => { const k = rapi(s).replace(/([$£€])\s+(?=\d)/g, '$1').split(' ').filter(Boolean); if (!angka) return k.length; const i = k.findIndex((x) => /^[$£€]?\d[\d.,:]*(?:%|st|nd|rd|th|am|pm)?$/i.test(x)); return k.length - (i < 0 ? 0 : 1); };

function jarak(a, b) { // Levenshtein, hanya untuk membedakan salah ketik dari jawaban lain
  let baris = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const x = [i]; for (let j = 1; j <= b.length; j++) x[j] = Math.min(x[j - 1] + 1, baris[j] + 1, baris[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); baris = x; }
  return baris[b.length];
}
const kosong = (j) => j == null || (Array.isArray(j) ? !j.length : !rapi(j));

/** Satu soal: { poin, dari, benar, sebab }. sebab: kosong, batas (terlalu banyak kata), ejaan, beda, sebagian. */
export function nilaiSoal(soal, jawab) {
  const dari = soal.pilih || 1;
  if (kosong(jawab)) return { poin: 0, dari, benar: false, sebab: 'kosong' };
  if (dari > 1) {
    const dipilih = new Set([jawab].flat());
    const poin = dipilih.size > dari ? 0 : soal.jawab.filter((j) => dipilih.has(j)).length;
    return { poin, dari, benar: poin === dari, ...(poin < dari && { sebab: poin ? 'sebagian' : 'beda' }) };
  }
  const x = [jawab].flat()[0];
  if (soal.jenis === 'lengkapi') {
    const a = samakan(x), awal = samakan(soal.awal);
    const benar = soal.jawab.some((j) => samakan(j) === a || samakan(j) === awal + a);
    return { poin: +benar, dari, benar, ...(!benar && { sebab: 'beda' }) };
  }
  if (!soal.batasKata) { const benar = soal.jawab.includes(x); return { poin: +benar, dari, benar, ...(!benar && { sebab: 'beda' }) }; }
  if (banyakKata(x, soal.angka) > soal.batasKata) return { poin: 0, dari, benar: false, sebab: 'batas' };
  const a = samakan(x), kunci = soal.jawab.map(samakan);
  const benar = kunci.includes(a);
  return { poin: +benar, dari, benar, ...(!benar && { sebab: kunci.some((k) => k.length > 3 && !/\d/.test(k) && jarak(a, k) <= (k.length > 7 ? 2 : 1)) ? 'ejaan' : 'beda' }) };
}
/** Semua soal: { benar, dari, per: { id: hasil } }. */
export function nilaiPaket(soal, jawab) {
  const per = Object.fromEntries(soal.map((s) => [s.id, nilaiSoal(s, jawab[s.id])]));
  const n = Object.values(per);
  return { benar: n.reduce((a, x) => a + x.poin, 0), dari: n.reduce((a, x) => a + x.dari, 0), per };
}
/** Tahap kedua TOEFL iBT menurut hasil tahap pertama. */
export const tahapBerikut = (benar, dari, batas) => (dari > 0 && benar / dari >= batas - 1e-9 ? 'sulit' : 'mudah');
