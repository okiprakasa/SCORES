// Service worker: semua berkas aplikasi disimpan supaya bisa dibuka tanpa internet. Audio disimpan terpisah per paket.
// VERSION dinaikkan alat/rilis.mjs bersama APP_VERSION. Browser ini juga menyimpan data SMARTS, jadi hanya cache berawalan scores- yang disentuh.
const VERSION = 'v1.7.0';
const CACHE = `scores-app-${VERSION}`;
const CACHE_AUDIO = 'scores-audio';
const CACHE_SDK = 'scores-sdk';
const CACHE_SOAL = 'scores-soal';
const ASSETS = [
  './', './index.html', './privasi.html', './ketentuan.html', './uji-hp.html', './manifest.webmanifest',
  './css/app.css', './css/tes.css', './css/laptop.css',
  './icons/ikon.svg', './icons/ikon-192.png',
  './js/app.js', './js/audio.js', './js/awal.js', './js/baca-hasil.js', './js/bacaan.js', './js/catat.js', './js/db.js', './js/dunia.js', './js/panggung.js', './js/pasang.js', './js/raya.js', './js/firebase-config.js', './js/fitur-bicara.js', './js/fitur-hari-ini.js',
  './js/fitur-kata.js', './js/fitur-kebiasaan.js', './js/fitur-kemajuan.js', './js/fitur-latihan.js', './js/fitur-mulai.js', './js/fitur-nilai.js', './js/fitur-setelan.js', './js/fitur-simulasi.js', './js/fitur-soal.js', './js/fitur-susun.js',
  './js/fitur-ulang.js', './js/fitur-tulis.js', './js/format-tes.js', './js/gabung.js', './js/grafik.js', './js/hari.js', './js/ikon.js', './js/kebiasaan.js', './js/kelompok.js', './js/komponen.js', './js/konten.js', './js/konversi.js', './js/nilai.js', './js/pewaktu.js',
  './js/prompt.js', './js/rekam.js', './js/rencana.js', './js/riwayat.js', './js/setelan.js', './js/simulasi.js', './js/soal-tampil.js', './js/suara.js', './js/sync.js', './js/tautan.js', './js/teks-en.js',
  './js/teks-id.js', './js/teks.js', './js/tombol-masuk.js', './js/uji-hp.js', './js/ulang.js', './js/util.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('scores-app-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'pakaiBaru') self.skipWaiting(); });

const simpan = async (nama, req, res) => { if (res.ok && res.status === 200) await (await caches.open(nama)).put(req, res.clone()); return res; };

self.addEventListener('fetch', (e) => {
  const { request: req } = e;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  // SDK Firebase: alamatnya memuat nomor versi, jadi tidak pernah berubah
  if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.open(CACHE_SDK).then(async (c) => (await c.match(req)) || simpan(CACHE_SDK, req, await fetch(req))));
    return;
  }
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  const jalur = url.pathname.slice(new URL('./', location).pathname.length);
  if (jalur.startsWith('audio/')) { // hanya diunduh lewat tombol, lihat js/audio.js
    e.respondWith(caches.open(CACHE_AUDIO).then(async (c) => {
      const ada = await c.match(url.pathname + url.search), rentang = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
      if (!ada || !rentang) return ada || fetch(req);
      const b = await ada.blob(), awal = +rentang[1], akhir = Math.min(rentang[2] ? +rentang[2] : b.size - 1, b.size - 1); // Safari menolak jawaban utuh saat meminta potongan
      return new Response(b.slice(awal, akhir + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${awal}-${akhir}/${b.size}`, 'Content-Length': String(akhir - awal + 1) } });
    }));
    return;
  }
  if (jalur.startsWith('soal/')) { // yang terbaru lebih dulu, salinan lama bila tanpa internet
    e.respondWith((async () => {
      const lama = await caches.match(req, { cacheName: CACHE_SOAL });
      const baru = fetch(req).then((r) => simpan(CACHE_SOAL, req, r));
      if (!lama) return baru.catch(() => Response.error());
      return Promise.race([baru.then((r) => (r.ok ? r : lama), () => lama), new Promise((ok) => { setTimeout(ok, 2500, lama); })]);
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const ada = await c.match(req, { ignoreSearch: true });
    if (ada) return ada;
    try { return await fetch(req); } catch (galat) {
      if (req.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
      throw galat;
    }
  })());
});
