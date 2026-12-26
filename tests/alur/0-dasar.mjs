import { contoh } from '../contoh.mjs';
import { LAYAR } from '../daftar-layar.mjs';
import { bukaLayar } from '../layar.mjs';

export default ({ uji, pastikan, siapkan }) => {
  uji('Hari Ini menjelaskan hari panjang, dan hanya di hari itu', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    const atur = async (panjang) => {
      await pg.evaluate(async (ya) => { const { ubahSetelan } = await import('./js/setelan.js'); const kini = new Date().getDay(); await ubahSetelan({ hariPanjang: ya ? kini : (kini + 3) % 7 }); }, panjang);
      await pg.goto('about:blank'); await pg.goto(`${alamat}#/hari-ini`);
      await pg.getByRole('heading', { name: 'Tugas hari ini' }).waitFor();
      return pg.getByText('Hari ini hari belajar panjang').count();
    };
    pastikan(await atur(true) === 1, 'hari panjang tidak dijelaskan');
    pastikan(await atur(false) === 0, 'penjelasan hari panjang muncul di hari biasa');
    pastikan(await pg.getByText('tersimpan sendiri di perangkat ini').count() === 0, 'progres disebut hanya tersimpan di perangkat');
  });

  uji('isian awal sampai Hari Ini', async ({ pg, alamat }) => {
    await pg.goto(alamat);
    await pg.locator('main h1').waitFor();
    pastikan(await pg.locator('main .kartu:visible').count() === 1, 'kartu kosong ikut tampil sebelum tes dipilih');
    await pg.getByRole('button', { name: 'Buat rencana saya' }).click();
    pastikan(await pg.getByText('Pilih dulu tes').isVisible(), 'pesan salah tidak muncul');
    await pg.getByLabel('Nama panggilan').fill('Oki');
    await pg.getByText('IELTS Academic').click();
    await pg.getByLabel('Tanggal tes').fill('2099-03-14');
    await pg.getByLabel('Target skor').selectOption('8');
    await pg.getByRole('button', { name: 'Buat rencana saya' }).click();
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
    await pg.reload();
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
    pastikan(await pg.getByText('hari lagi menuju IELTS Academic').isVisible(), 'sisa hari tidak tampil');
  });
  for (const lebar of [360, 1366]) uji(`semua layar terbuka dalam dua bahasa, ${lebar} px`, async ({ pg, alamat }) => {
    for (const bahasa of ['id', 'en']) for (const [tes, layar] of Object.entries(LAYAR)) {
      await siapkan(pg, alamat, { tes, bahasa, ...contoh(tes) });
      for (const l of layar) {
        await bukaLayar(pg, alamat, l, 60);
        await pg.locator('main h1').waitFor();
        const lebih = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        pastikan(lebih <= 0, `${l} ${tes} ${bahasa} meluber ${lebih} px`);
        pastikan(!(await pg.getByText(/gagal dibuka|did not open|tidak ditemukan|not found|\[object|^false$|undefined/).count()), `${l} ${tes} gagal dibuka atau menampilkan teks rusak`);
      }
    }
  }, { lebar });
  for (const lebar of [360, 1366]) uji(`logo dan nama aplikasi tampil sekali di menu utama, ${lebar} px`, async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    for (const l of ['hari-ini', 'latihan', 'kata', 'kemajuan', 'setelan']) {
      await bukaLayar(pg, alamat, l, 60);
      pastikan(await pg.locator('.merek').filter({ visible: true }).count() === 1, `logo di ${l}`);
    }
    await bukaLayar(pg, alamat, 'soal/ielts-ac-r-001>.tombol.utama', 60);
    pastikan(await pg.locator('.merek').filter({ visible: true }).count() === 0, 'logo tampil saat mengerjakan soal');
  }, { lebar });
  uji('data yang diunduh bisa dipulihkan di perangkat lain tanpa menimpa yang lebih baru', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ielts-ac', ...contoh('ielts-ac') });
    const baca = () => pg.evaluate(async () => { const { db } = await import('./js/db.js'); return JSON.stringify(await db.ekspor()); });
    const berkas = await baca(), jumlah = (x) => Object.values(JSON.parse(x).data).flat().length;
    pastikan(jumlah(berkas) > 0, 'contoh datanya kosong');
    await pg.evaluate(async () => { const { db } = await import('./js/db.js'); await db.kosongkan(); });
    await pg.goto(`${alamat}#/mulai`);
    await pg.reload();
    await pg.getByRole('link', { name: 'Pulihkan datanya' }).click();
    const pilih = (nama, isi) => pg.getByLabel('Pulihkan dari berkas').setInputFiles({ name: nama, mimeType: 'application/json', buffer: Buffer.from(isi) });
    await pilih('lain.json', '{"aplikasi":"smarts"}');
    await pg.getByText('Ini bukan berkas data SCORES.').waitFor();
    await pilih('scores.json', berkas);
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
    pastikan(jumlah(await baca()) === jumlah(berkas), 'sebagian data tidak kembali');
    const tulisan = JSON.parse(berkas).data.tulisan[0].id;
    await pg.evaluate(async (id) => { const { db } = await import('./js/db.js'); await db.simpan('tulisan', { ...(await db.ambil('tulisan', id)), isi: 'versi baru' }); }, tulisan);
    await bukaLayar(pg, alamat, 'setelan', 60);
    await pilih('scores.json', berkas);
    await pg.getByText('Semua isi berkas itu sudah ada di perangkat ini.').waitFor();
    pastikan(JSON.parse(await baca()).data.tulisan.find((x) => x.id === tulisan).isi === 'versi baru', 'data yang lebih baru tertimpa');
  });
  uji('ganti bahasa dan tema bertahan', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await pg.goto(`${alamat}#/setelan`);
    await pg.getByLabel('Tema').selectOption('gelap');
    await pg.getByLabel('Bahasa menu dan pembahasan').selectOption('en');
    await pg.getByRole('heading', { name: 'Settings' }).waitFor();
    await pg.reload();
    await pg.getByRole('heading', { name: 'Settings' }).waitFor();
    pastikan(await pg.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(23, 21, 43)'), 'tema gelap tidak bertahan');
  });
  uji('terbuka tanpa internet', async ({ pg, ctx, alamat }) => {
    await siapkan(pg, alamat);
    await pg.evaluate(() => navigator.serviceWorker.ready);
    await pg.reload();
    await ctx.setOffline(true);
    await pg.goto(`${alamat}#/setelan`);
    await pg.reload();
    await pg.getByRole('heading', { name: 'Setelan' }).waitFor();
    await pg.goto(`${alamat}#/hari-ini`);
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
  }, { sw: true });
  uji('versi baru ditawarkan lalu dipakai', async ({ pg, server, alamat }) => {
    await siapkan(pg, alamat);
    await pg.evaluate(() => navigator.serviceWorker.ready);
    await pg.reload();
    server.ubah['sw.js'] = (s) => s.replace(/VERSION = 'v[^']+'/, "VERSION = 'v99.0.0'");
    await pg.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await pg.getByRole('button', { name: 'Perbarui' }).click();
    await pg.waitForFunction(async () => (await caches.keys()).join() .includes('scores-app-v99.0.0') && !(await caches.keys()).some((k) => k.startsWith('scores-app-') && !k.endsWith('v99.0.0')));
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
  }, { sw: true });
  uji('data SMARTS di alamat yang sama tidak tersentuh', async ({ pg, server, alamat }) => {
    await pg.goto(`${server.asal}lain.html`);
    await pg.evaluate(async () => {
      localStorage.setItem('bahasa', 'zh'); sessionStorage.setItem('x', '1');
      await (await caches.open('sounding-v4.6.2')).put('/SMARTS/a', new Response('a'));
      await new Promise((ok) => { const r = indexedDB.open('sounding-calculator', 2); r.onupgradeneeded = () => r.result.createObjectStore('sounding', { keyPath: 'id' }).put({ id: 'a' }); r.onsuccess = () => { r.result.close(); ok(); }; });
    });
    await siapkan(pg, alamat);
    await pg.evaluate(() => navigator.serviceWorker.ready);
    await pg.goto(`${alamat}#/setelan`);
    await pg.getByRole('button', { name: 'Hapus semua data' }).click();
    await pg.getByRole('button', { name: 'Hapus semuanya' }).click();
    await pg.getByRole('button', { name: 'Buat rencana saya' }).waitFor();
    const sisa = await pg.evaluate(async () => [localStorage.getItem('bahasa'), (await caches.keys()).includes('sounding-v4.6.2'), (await indexedDB.databases()).some((d) => d.name === 'sounding-calculator'),
      await new Promise((ok) => { const r = indexedDB.open('sounding-calculator'); r.onsuccess = () => { const q = r.result.transaction('sounding').objectStore('sounding').count(); q.onsuccess = () => ok(q.result); }; })]);
    pastikan(JSON.stringify(sisa) === '["zh",true,true,1]', `berubah: ${JSON.stringify(sisa)}`);
  }, { sw: true });
  uji('alamat rusak tetap membuka Hari Ini', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await pg.goto('about:blank');
    await pg.goto(`${alamat}#/%E0%A4%A`);
    await pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
  });
  uji('penyimpanan diblokir memberi pesan, bukan layar kosong', async ({ pg, ctx, alamat }) => {
    await ctx.addInitScript(() => { IDBFactory.prototype.open = () => { throw new DOMException('diblokir', 'SecurityError'); }; });
    await pg.goto(alamat);
    await pg.getByRole('button', { name: 'Muat ulang' }).waitFor();
  });
  uji('halaman uji HP merekam dan memutar', async ({ pg, alamat }) => {
    await pg.goto(`${alamat}uji-hp.html`);
    await pg.getByRole('button', { name: 'Rekam', exact: true }).click();
    await pg.getByRole('button', { name: 'Berhenti' }).waitFor();
    await pg.waitForTimeout(2200);
    await pg.getByRole('button', { name: 'Berhenti' }).click();
    await pg.getByText(/^berhasil, \d+ detik, audio/).waitFor();
    pastikan(/Rekam: berhasil/.test(await pg.getByLabel('Hasil uji').inputValue()), 'hasil tidak tercatat');
  });
};
