// Halaman uji perangkat: rekam, putar, bagikan, pilih berkas, teks otomatis, salin, tempel, dan audio dari Blob.
// Hasilnya disalin pemilik ke CATATAN-HP.md. Hanya berbahasa Indonesia karena bukan bagian aplikasi.
import { Pengenal, akhiran, bisaRekam, jenisRekaman, lepas, mintaMikrofon, mulaiRekam } from './rekam.js';
import { $, h, ganti, salin, tanggal } from './util.js';

const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const hasil = new Map();
let rekaman = null;
const ringkas = h('textarea', { rows: 12, readonly: true, 'aria-label': 'Hasil uji' });
const tulisHasil = () => { ringkas.value = [`Tanggal: ${tanggal()}`, `Dibuka sebagai: ${terpasang ? 'aplikasi terpasang' : 'halaman browser'}`, `Browser: ${navigator.userAgent}`, ...[...hasil].map(([k, v]) => `${k}: ${v}`)].join('\n'); };
const catat = (nama, isi, ket) => { hasil.set(nama, isi); if (ket) ket.textContent = isi; tulisHasil(); };
const kartu = (judul, petunjuk, jalan, tombol = 'Coba') => {
  const ket = h('p', { class: 'redup', role: 'status' }, 'Belum dicoba');
  hasil.set(judul, 'belum dicoba');
  const b = h('button', { class: 'tombol utama', onclick: () => jalan(ket, b) }, tombol);
  return h('section', { class: 'kartu' }, h('h2', {}, judul), h('p', {}, petunjuk), b, ket);
};
const galat = (e) => `GAGAL (${e?.name || 'galat'}: ${e?.message || e})`;

/** Nada satu detik sebagai WAV, supaya tidak perlu mengunduh berkas. */
function nada() {
  const n = 16000, b = new DataView(new ArrayBuffer(44 + n * 2));
  const teks = (i, s) => [...s].forEach((c, k) => b.setUint8(i + k, c.charCodeAt(0)));
  teks(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); teks(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, n, true); b.setUint32(28, n * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); teks(36, 'data'); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.sin((i / n) * 2 * Math.PI * 440) * 9000, true);
  return new Blob([b], { type: 'audio/wav' });
}
const putar = (blob) => new Promise((ok, gagal) => { const a = new Audio(URL.createObjectURL(blob)); a.onended = () => ok(a.duration); a.onerror = () => gagal(a.error); a.play().catch(gagal); });

ganti($('#uji'),
  h('h1', {}, 'Uji HP'), h('p', {}, terpasang ? 'Dibuka sebagai aplikasi terpasang.' : 'Dibuka di browser. Pasang juga ke layar utama, lalu ulangi uji ini dari sana, karena hasilnya bisa berbeda.'),
  kartu('Audio dari Blob', 'Terdengar nada satu detik.', (ket) => putar(nada()).then(() => catat('Audio dari Blob', 'berhasil', ket), (e) => catat('Audio dari Blob', galat(e), ket)), 'Putar nada'),
  kartu('Rekam', 'Ketuk, izinkan mikrofon, bicara 5 detik, lalu ketuk lagi untuk berhenti.', async (ket, b) => {
    if (rekaman?.henti) { const r = rekaman; rekaman = null; b.textContent = 'Rekam lagi'; try { const x = await r.henti(); lepas(r.aliran); rekaman = { jadi: x }; catat('Rekam', x ? `berhasil, ${x.detik} detik, ${x.blob.type}, ${Math.round(x.blob.size / 1024)} KB` : 'GAGAL (rekaman kosong)', ket); } catch (e) { catat('Rekam', galat(e), ket); } return; }
    if (!bisaRekam()) { catat('Rekam', `GAGAL (MediaRecorder tidak ada, jenis: ${jenisRekaman()})`, ket); return; }
    try { const aliran = await mintaMikrofon(); rekaman = { ...mulaiRekam(aliran), aliran }; b.textContent = 'Berhenti'; ket.textContent = 'Sedang merekam'; } catch (e) { catat('Rekam', galat(e), ket); }
  }, 'Rekam'),
  kartu('Putar ulang rekaman', 'Suara Anda terdengar jelas dan utuh.', (ket) => { if (!rekaman?.jadi) { ket.textContent = 'Rekam dulu'; return; } putar(rekaman.jadi.blob).then((d) => catat('Putar ulang rekaman', `berhasil, durasi ${d}`, ket), (e) => catat('Putar ulang rekaman', galat(e), ket)); }, 'Putar rekaman'),
  kartu('Bagikan rekaman', 'Menu bagikan terbuka dan rekaman bisa dipilih ke aplikasi lain, misalnya Claude.', (ket) => {
    if (!rekaman?.jadi) { ket.textContent = 'Rekam dulu'; return; }
    const { blob } = rekaman.jadi;
    const berkas = new File([blob], `uji.${akhiran(blob.type)}`, { type: blob.type.split(';')[0] });
    if (!navigator.canShare?.({ files: [berkas] })) { catat('Bagikan rekaman', 'tidak didukung', ket); return; }
    navigator.share({ files: [berkas] }).then(() => catat('Bagikan rekaman', 'berhasil', ket), (e) => catat('Bagikan rekaman', e.name === 'AbortError' ? 'menu terbuka, lalu dibatalkan' : galat(e), ket));
  }, 'Bagikan'),
  (() => {
    const ket = h('p', { class: 'redup', role: 'status' }, 'Belum dicoba');
    hasil.set('Pilih berkas rekaman', 'belum dicoba');
    return h('section', { class: 'kartu' }, h('h2', {}, 'Pilih berkas rekaman'), h('p', {}, 'Pilih rekaman dari perekam bawaan HP.'),
      h('input', { type: 'file', accept: 'audio/*,video/mp4', 'aria-label': 'Pilih berkas rekaman', onchange: (e) => { const f = e.target.files[0]; if (f) putar(f).then((d) => catat('Pilih berkas rekaman', `berhasil, ${f.type || 'tanpa jenis'}, ${d} detik`, ket), (x) => catat('Pilih berkas rekaman', `${f.type}: ${galat(x)}`, ket)); } }), ket);
  })(),
  kartu('Teks otomatis', 'Ucapkan satu kalimat bahasa Inggris. Suara Anda bisa dikirim ke Google atau Apple untuk diubah menjadi teks.', (ket) => {
    if (!Pengenal) { catat('Teks otomatis', 'tidak tersedia', ket); return; }
    const p = new Pengenal(); p.lang = 'en-US';
    let dapat = false;
    p.onresult = (e) => { dapat = true; catat('Teks otomatis', `berhasil: "${e.results[0][0].transcript}"`, ket); };
    p.onerror = (e) => { dapat = true; catat('Teks otomatis', `GAGAL (${e.error})`, ket); };
    p.onend = () => { if (!dapat) catat('Teks otomatis', 'GAGAL (berhenti tanpa hasil)', ket); };
    try { p.start(); ket.textContent = 'Silakan bicara'; } catch (e) { catat('Teks otomatis', galat(e), ket); }
  }, 'Bicara'),
  kartu('Salin', 'Setelah berhasil, tempel di aplikasi Catatan untuk memastikan.', async (ket) => catat('Salin', (await salin('Uji salin dari SCORES')) ? 'berhasil' : 'GAGAL', ket), 'Salin teks uji'),
  kartu('Tempel', 'HP mungkin meminta izin menempel.', (ket) => { if (!navigator.clipboard?.readText) { catat('Tempel', 'tidak tersedia, tempel dengan tangan', ket); return; } navigator.clipboard.readText().then((s) => catat('Tempel', `berhasil: "${s.slice(0, 40)}"`, ket), (e) => catat('Tempel', galat(e), ket)); }, 'Tempel'),
  h('section', { class: 'kartu' }, h('h2', {}, 'Hasil'), h('p', {}, 'Salin, lalu kirim ke Claude Code untuk dicatat di CATATAN-HP.md.'), ringkas, h('button', { class: 'tombol utama', onclick: async (e) => { e.target.textContent = (await salin(ringkas.value)) ? 'Tersalin' : 'Pilih teksnya lalu salin'; } }, 'Salin hasil')),
  h('a', { class: 'tombol', href: './' }, 'Buka SCORES'));
tulisHasil();
