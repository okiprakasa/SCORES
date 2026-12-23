// Pemeriksaan Reading, Listening, dan Structure: kelompok soal, panjang teks, dan tahap TOEFL iBT. Bentuknya di SPEC 5.2.
import { PANJANG, TES } from '../js/format-tes.js';
import { nilaiSoal } from '../js/nilai.js';
import { hitungKata } from '../js/util.js';

const JENIS = ['pilihan', 'tfng', 'ynng', 'heading', 'cocok', 'isian', 'lengkapi', 'galat'];
const nomor = (soal) => soal.reduce((a, s) => a + (s.pilih || 1), 0);
const antara = (n, [a, b]) => n >= a && n <= b;

export function periksaBerkunci(p, salah) {
  const kelompok = new Map((p.kelompok || []).map((k) => [k.id, k]));
  if (kelompok.size !== (p.kelompok || []).length) salah('id kelompok ganda');
  for (const k of kelompok.values()) {
    if (!k.petunjuk?.trim()) salah(`kelompok ${k.id}: petunjuk kosong`);
    const isi = p.soal.filter((s) => s.kelompok === k.id);
    if (!isi.length) salah(`kelompok ${k.id}: tidak dipakai`);
    if (isi.some((s) => s.jenis === 'heading') && !(k.pilihan?.length > isi.length)) salah(`kelompok ${k.id}: judul harus lebih banyak daripada soal`);
    const letak = isi.map((s) => p.soal.indexOf(s));
    if (letak.length && letak.at(-1) - letak[0] !== letak.length - 1) salah(`kelompok ${k.id}: soalnya tidak berurutan`);
  }
  const teks = new Map((p.teks || []).map((x) => [x.p, x]));
  const banyakTeks = (p.teks || []).some((x) => x.jenis);
  for (const s of p.soal) {
    const di = (pesan) => salah(`soal ${s.id}: ${pesan}`);
    if (/\n|•/.test(s.tanya)) di('tanya satu baris saja. Subjudul ditulis di kolom bab');
    if (!JENIS.includes(s.jenis)) di(`jenis "${s.jenis}" tidak dikenal`);
    if (s.kelompok && !kelompok.has(s.kelompok)) di(`kelompok "${s.kelompok}" tidak ada`);
    if (['tfng', 'ynng', 'heading', 'cocok', 'isian', 'galat'].includes(s.jenis) && !s.kelompok) di('harus punya kelompok berisi petunjuk');
    if (['heading', 'cocok'].includes(s.jenis) && !kelompok.get(s.kelompok)?.pilihan) di('pilihan bersama tidak ada di kelompoknya');
    if (s.jenis === 'isian' && (s.tanya.match(/___+/g) || []).length !== 1) di('tanya harus memuat ___ tepat sekali');
    if (s.jenis === 'isian' && !(s.batasKata > 0)) di('batasKata kosong');
    if (s.jenis === 'pilihan' && !s.pilihan) di('pilihan kosong');
    if (s.jenis === 'pilihan' && p.bagian === 'structure' && (s.tanya.match(/___+/g) || []).length !== 1) di('kalimatnya harus memuat ___ tepat sekali');
    if (s.jenis === 'galat') {
      const garis = [...s.tanya.matchAll(/\[([^[\]]+)\]/g)].map((m) => m[1]);
      if (garis.length !== 4) di(`harus ada empat bagian [bergaris bawah], bukan ${garis.length}`);
      if (!s.betul?.trim() || s.betul === garis['ABCD'.indexOf(s.jawab?.[0])]) di('betul (bentuk yang seharusnya) kosong atau sama dengan yang salah');
    }
    if (TES[p.tes?.[0]]?.keluarga === 'itp' && s.jenis === 'pilihan' && s.pilihan?.length !== 4) di('TOEFL ITP selalu empat pilihan');
    if (banyakTeks && !teks.has(s.p)) di(`teks "${s.p}" tidak ada`);
    if (banyakTeks && s.bukti && s.bukti.p !== s.p) di('bukti harus dari teks yang sama');
    if (s.jenis === 'lengkapi') {
      const [kata] = s.jawab || [];
      const garis = (s.tanya.match(/_/g) || []).length;
      if (!kata?.toLowerCase().startsWith(String(s.awal).toLowerCase()) || !s.awal) di('awal bukan permulaan kuncinya');
      else if (s.tanya !== s.awal + '_'.repeat(kata.length - s.awal.length)) di(`tanya harus "${s.awal}" diikuti ${kata.length - s.awal.length} garis bawah, bukan ${garis}`);
      if ((teks.get(s.p)?.isi.split(`{${s.id}}`).length || 0) !== 2) di(`{${s.id}} harus ada tepat sekali di teks ${s.p}`);
    }
    if (Array.isArray(s.jawab) && s.jawab.length) {
      if (s.pilih > 1 ? !nilaiSoal(s, s.jawab).benar : !s.jawab.every((j) => nilaiSoal(s, j).benar)) di('kuncinya sendiri dinilai salah oleh js/nilai.js');
    }
  }
  // kunci pilihan ganda tidak menumpuk di satu huruf, dan tidak selalu yang terpanjang
  const pg = p.soal.filter((s) => s.jenis === 'pilihan' && !s.pilih && s.pilihan);
  if (pg.length >= 8) {
    const letak = {};
    for (const s of pg) { const i = s.pilihan.indexOf(s.jawab?.[0]); letak[i] = (letak[i] || 0) + 1; }
    if (Math.max(...Object.values(letak)) > pg.length * 0.5) salah('lebih dari separuh kunci ada di huruf yang sama');
    if (pg.filter((s) => s.pilihan.every((x) => x === s.jawab[0] || x.length < s.jawab[0].length)).length > pg.length * 0.5) salah('kunci terlalu sering menjadi pilihan terpanjang');
  }
  const huruf = p.soal.filter((s) => s.jenis === 'galat').map((s) => s.jawab?.[0]);
  if (huruf.length >= 8 && 'ABCD'.split('').some((x) => { const n = huruf.filter((y) => y === x).length; return n < huruf.length * 0.12 || n > huruf.length * 0.4; })) salah('huruf yang salah harus tersebar di A sampai D');
  const tf = p.soal.filter((s) => ['tfng', 'ynng'].includes(s.jenis));
  if (tf.length >= 5 && new Set(tf.map((s) => s.jawab?.[0])).size < 3) salah('soal True/False/Not Given harus memuat ketiga jawabannya');

  // panjang teks dan jumlah soal
  const tes = p.tes?.[0];
  if (p.bagian === 'reading' && PANJANG[`${tes}/reading`]) {
    const { kata, soal } = PANJANG[`${tes}/reading`];
    const n = p.teks.reduce((a, x) => a + hitungKata(x.isi), 0);
    if (!antara(n, kata)) salah(`bacaan ${n} kata, seharusnya ${kata.join(' sampai ')}`);
    if (!antara(nomor(p.soal), soal)) salah(`${nomor(p.soal)} nomor soal, seharusnya ${soal.join(' sampai ')}`);
  }
  // paket yang menjadi satu bagian dari satu set: jumlah nomornya harus pas, supaya nomor soal di simulasi sama dengan tesnya
  const bag = TES[tes]?.bagian[p.bagian];
  if (bag?.awal) {
    const mau = (bag.awal[p.ke] ?? bag.soal + 1) - bag.awal[p.ke - 1];
    if (!(p.ke >= 1 && p.ke <= bag.awal.length)) salah(`ke harus 1 sampai ${bag.awal.length}`);
    else if (nomor(p.soal) !== mau) salah(`bagian ${p.ke}: ${nomor(p.soal)} nomor soal, seharusnya ${mau}`);
  }
  for (const x of p.teks || []) {
    if (!x.jenis) continue;
    const batas = PANJANG[`${TES[tes]?.keluarga}/${p.bagian}/${x.jenis}`];
    const isi = x.isi.replace(/^\(jeda [\d.]+\)$/gm, '').replace(/\{(\w+)\}/g, (_, id) => p.soal.find((s) => String(s.id) === id)?.jawab?.[0] ?? '');
    const n = hitungKata(isi.replace(/^[A-Z][\w .']{0,30}: /gm, '')), punya = p.soal.filter((s) => s.p === x.p);
    if (batas?.kata && !antara(n, batas.kata)) salah(`teks ${x.p}: ${n} kata, seharusnya ${batas.kata.join(' sampai ')}`);
    if (batas?.soal && !antara(nomor(punya), batas.soal)) salah(`teks ${x.p}: ${nomor(punya)} soal, seharusnya ${batas.soal.join(' sampai ')}`);
  }
  if (p.tahap) {
    const aturan = TES[tes].bagian[p.bagian].tahap;
    for (const [nama, jumlah] of Object.entries(aturan)) {
      const n = nomor(p.soal.filter((s) => p.tahap[nama]?.includes(s.p)));
      if (n !== jumlah) salah(`tahap ${nama}: ${n} soal, seharusnya ${jumlah}`);
    }
    const semua = Object.values(p.tahap).flat();
    if (new Set(semua).size !== semua.length || semua.length !== teks.size) salah('setiap teks harus ada di tepat satu tahap');
  }
}
