// Pemeriksaan tugas Writing dan Speaking serta Build a Sentence. Dipanggil cek-soal.mjs. Bentuknya di SPEC 5.2.
import { hitungKata } from '../js/util.js';

const terisi = (s) => typeof s === 'string' && s.trim() !== '';
const rapi = (s) => String(s).replace(/\s+/g, ' ').trim();
/** Panjang contoh jawaban dalam kata: tidak kurang dari syarat tes, dan masih wajar ditulis atau diucapkan dalam waktunya. */
const CONTOH = { task1: [150, 220], surat: [150, 220], task2: [250, 340], email: [90, 170], diskusi: [100, 170], part2: [180, 290], interview: [70, 130] };
/** Susunan paket per tugas: jumlah soal. */
const JUMLAH = { task1: [1, 1], surat: [1, 1], task2: [1, 1], email: [1, 1], diskusi: [1, 1], interview: [4, 4], ulang: [7, 7], susun: [10, 10], part1: [6, 9], part2: [1, 1], part3: [4, 6] };

function periksaData(d, salah) {
  const angka = (n) => typeof n === 'number' && Number.isFinite(n);
  if (!d || !terisi(d.judul)) { salah('data grafik atau judulnya kosong'); return; }
  if (d.jenis === 'garis' || d.jenis === 'batang') {
    if (!(d.x?.length >= 2) || !d.seri?.length) salah('data.x atau data.seri kosong');
    if (!terisi(d.satuan)) salah('data.satuan kosong');
    for (const s of d.seri || []) if (!terisi(s.nama) || s.nilai?.length !== d.x?.length || !s.nilai.every(angka)) salah(`seri "${s.nama}" tidak sesuai jumlah x`);
    if (d.seri?.length > 5) salah('paling banyak 5 seri');
  } else if (d.jenis === 'pai') {
    for (const b of d.bagan || []) { const n = b.isi?.reduce((a, [, x]) => a + x, 0); if (!terisi(b.judul) || Math.abs(n - 100) > 0.5) salah(`pai "${b.judul}" berjumlah ${n}, seharusnya 100`); }
    if (!d.bagan?.length) salah('data.bagan kosong');
  } else if (d.jenis === 'tabel') {
    if (!d.kolom?.length || !d.baris?.length || d.baris.some((b) => b.length !== d.kolom.length)) salah('kolom dan baris tabel tidak sama banyak');
  } else if (d.jenis === 'proses') {
    if (!(d.langkah?.length >= 5) || !d.langkah.every(terisi)) salah('proses paling sedikit 5 langkah');
  } else salah(`data.jenis "${d.jenis}" tidak dikenal`);
}

/** Kalimat bisa disusun dari potongan, masing-masing dipakai paling banyak sekali. Mengembalikan jumlah potongan yang tersisa, atau -1. */
export function sisaPotongan(kalimat, potongan) {
  const rata = (s) => rapi(s).replace(/[.?!]$/, '').toLowerCase();
  const cari = (sisa, ada) => {
    if (!sisa) return ada.length;
    for (let i = 0; i < ada.length; i++) {
      const p = rata(ada[i]);
      if (sisa === p || sisa.startsWith(`${p} `)) { const n = cari(sisa.slice(p.length).trim(), ada.toSpliced(i, 1)); if (n >= 0) return n; }
    }
    return -1;
  };
  return cari(rata(kalimat), potongan);
}

export function periksaTugas(p, salah) {
  const jenis = new Map();
  for (const s of p.soal) {
    if (!JUMLAH[s.jenis]) continue;
    jenis.set(s.jenis, (jenis.get(s.jenis) || 0) + 1);
    const di = (pesan) => salah(`soal ${s.id}: ${pesan}`);
    if (CONTOH[s.jenis]) {
      const n = hitungKata(s.contoh || ''), [a, b] = CONTOH[s.jenis];
      if (n < a || n > b) di(`contoh jawaban ${n} kata, seharusnya ${a} sampai ${b}`);
    }
    if (['task1', 'surat', 'task2', 'email', 'diskusi', 'part2', 'interview'].includes(s.jenis)) for (const b of ['id', 'en']) if (!terisi(s.bahas?.[b])) di(`bahas.${b} kosong`);
    if (s.jenis === 'task1') periksaData(s.data, di);
    if (['surat', 'email'].includes(s.jenis) && !(s.poin?.length === 3 && s.poin.every(terisi))) di('poin harus tiga');
    if (s.jenis === 'part2' && !([3, 4].includes(s.poin?.length) && s.poin.every(terisi))) di('poin harus tiga atau empat');
    if (s.jenis === 'part1' && !terisi(s.tema)) di('tema kosong');
    if (s.jenis === 'email' && !(terisi(s.kepada) && terisi(s.perihal))) di('kepada atau perihal kosong');
    if (s.jenis === 'diskusi' && !(terisi(s.guru) && s.teman?.length === 2 && s.teman.every((x) => terisi(x.nama) && terisi(x.isi)))) di('guru atau dua teman kosong');
    if (s.jenis === 'susun') {
      if (!(s.potongan?.length >= 5 && s.potongan.length <= 9)) di('potongan harus 5 sampai 9');
      if (new Set(s.potongan?.map((x) => x.toLowerCase())).size !== s.potongan?.length) di('ada potongan yang sama');
      for (const j of s.jawab || []) {
        const sisa = sisaPotongan(j, s.potongan || []);
        if (sisa < 0) di(`"${j}" tidak bisa disusun dari potongan`);
        else if (sisa > 1) di(`"${j}" menyisakan ${sisa} potongan, paling banyak 1`);
        if (!/[.?!]$/.test(j)) di('jawab harus berakhir tanda baca');
      }
      if (s.potongan?.some((x) => /^[A-Z]/.test(x) && !/^(I|I['’]\w+)\b/.test(x) && !s.nama?.includes(x))) di('potongan berhuruf besar membocorkan awal kalimat (nama orang atau tempat: daftarkan di kolom nama)');
      if (rapi(s.potongan?.join(' ')).toLowerCase() === rapi(s.jawab?.[0]).replace(/[.?!]$/, '').toLowerCase()) di('potongan sudah urut');
    }
  }
  for (const [j, n] of jenis) { const [a, b] = JUMLAH[j]; if (n < a || n > b) salah(`${j}: ${n} soal, seharusnya ${a} sampai ${b}`); }
  if (jenis.has('part2') !== jenis.has('part1') || jenis.has('part2') !== jenis.has('part3')) salah('set Speaking IELTS harus berisi part1, part2, dan part3');
  if (jenis.has('interview') && !terisi(p.pengantar)) salah('pengantar interview kosong');
}
