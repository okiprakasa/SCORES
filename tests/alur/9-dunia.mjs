import { geser, tanggal } from '../../js/util.js';
import { bukaLayar } from '../layar.mjs';

const H = tanggal();
const kerja = (n) => [...Array(n)].map((_, i) => ({ id: `k${i}`, tgl: geser(H, -i), tes: 'ielts-ac', bagian: 'writing', jenis: 'task1', detik: 1500 }));
const gambar = (pg) => pg.locator('.panggung').evaluate((k) => k.toDataURL());

export default ({ uji, pastikan, siapkan }) => {
  uji('Pasang aplikasi: lewat browser bila ditawarkan, langkah tertulis bila tidak, dan hilang setelah terpasang', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    const tombol = pg.getByRole('button', { name: 'Pasang aplikasi' });
    await tombol.click();
    await pg.locator('dialog .langkah li').nth(2).waitFor(); // tanpa tawaran dari browser
    await pg.getByRole('button', { name: 'Mengerti' }).click();
    await pg.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__diminta = (window.__diminta || 0) + 1; }; dispatchEvent(e); });
    await tombol.click();
    pastikan(await pg.evaluate(() => window.__diminta) === 1 && await pg.locator('dialog').count() === 0, 'pemasangan bawaan browser tidak dipakai');
    await pg.getByRole('button', { name: 'Nanti saja' }).click();
    pastikan(await tombol.count() === 0, 'ajakan tidak tertutup');
    await pg.goto(`${alamat}#/setelan`);
    await tombol.waitFor(); // tetap ada di Setelan
    await pg.evaluate(() => dispatchEvent(new Event('appinstalled')));
    pastikan(await tombol.count() === 0, 'tombol masih tampil setelah terpasang');
  });
  uji('Pasang aplikasi: petunjuk iPhone menyebut Safari dan data yang terpisah', async ({ browser, alamat }) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    await siapkan(pg, alamat);
    await pg.getByRole('button', { name: 'Pasang aplikasi' }).click();
    await pg.getByText('Tambah ke Layar Utama').waitFor();
    await pg.getByText('terpisah dari Safari').waitFor();
    await ctx.close();
  });
  uji('Dunia 3D: berputar, balok diketuk menyebut menitnya, dan pilihannya diingat', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { isi: { kerja: kerja(5) } });
    await pg.getByText('Belajar 5 dari 7 hari terakhir').waitFor();
    await pg.waitForTimeout(1700); // animasi tumbuh selesai
    const awal = await gambar(pg);
    await pg.waitForTimeout(300);
    pastikan(await gambar(pg) === awal, 'masih bergerak setelah animasinya selesai: boros baterai');
    await pg.locator('.panggung').press('ArrowRight');
    await pg.waitForFunction((a) => document.querySelector('.panggung').toDataURL() !== a, awal);
    await pg.locator('.panggung').press('ArrowLeft');
    const k = await pg.locator('.panggung').boundingBox();
    let kena = false; // cari balok dari tengah ke bawah
    for (let y = 0.4; y < 0.9 && !kena; y += 0.1) { await pg.mouse.click(k.x + k.width * 0.6, k.y + k.height * y); kena = /25 menit belajar/.test(await pg.locator('.dunia-ket').innerText()); }
    pastikan(kena, 'balok yang diketuk tidak menyebut menitnya');
    await pg.getByRole('button', { name: 'Pulau' }).click();
    await pg.getByText('5 hari belajar. 9 hari belajar lagi, muncul mercusuar.').waitFor();
    await pg.reload();
    await pg.getByText('5 hari belajar. 9 hari').waitFor();
    await pg.getByRole('button', { name: 'Kristal' }).click();
    await pg.getByText('1 dari 4 bagian dilatih').waitFor();
  });
  uji('Kartu kata digeser: kanan berarti ingat, kiri belum ingat', async ({ browser, alamat }) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block' });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    const kata = (id, i) => ({ id, kotak: 1, ulang: geser(H, i - 9), mulai: '2026-01-01', benar: 1, salah: 0, sendiri: true, arti: 'x' });
    await siapkan(pg, alamat, { isi: { kata: ['trigger', 'induce', ...Array.from({ length: 39 }, (_, i) => `nanti ${i}`)].map((k, i) => kata(k, Math.min(i, 5))) } });
    await pg.goto(`${alamat}#/kata/ulang`);
    const cdp = await ctx.newCDPSession(pg);
    const usap = async (dx) => {
      await pg.getByRole('button', { name: 'Lihat artinya' }).click();
      await pg.getByText('Geser kartu ke kanan').waitFor();
      await pg.waitForTimeout(550); // kartu selesai membalik
      const k = await pg.locator('.kartu-kata').boundingBox(), x = k.x + k.width / 2, y = k.y + k.height * 0.8;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 6, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await pg.getByText('1/30').waitFor();
    await usap(130);
    await pg.getByText('2/30').waitFor();
    await usap(-130);
    await pg.getByText('3/31').waitFor(); // yang belum ingat ditanya lagi di akhir
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByText('kata untuk diulang').waitFor();
    const k = await pg.evaluate(async () => { const { db } = await import('./js/db.js'); return Promise.all(['trigger', 'induce'].map((x) => db.ambil('kata', x))); });
    pastikan(k[0].kotak === 2 && k[1].kotak === 1 && k[1].salah === 1, `hasil geseran salah: ${JSON.stringify(k)}`);
    await ctx.close();
  });
  uji('Pembahasan jawaban yang belum tepat tidak bergerak, supaya tombol sebabnya tidak meleset', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    const nama = await pg.evaluate(async () => {
      const { h, tambah } = await import('./js/util.js');
      const [buruk, baik] = ['buruk', 'baik'].map((x) => h('div', { class: `umpan ${x}` }, x));
      tambah(document.querySelector('main'), h('div', { class: 'hidup' }, buruk, baik));
      return [buruk, baik].map((e) => getComputedStyle(e).animationName);
    });
    pastikan(nama[0] === 'none' && nama[1] === 'umpan-baik', `animasi: ${nama}`);
  });
  uji('Mode tes tanpa animasi pembahasan, perayaan hanya setelah selesai, dan semuanya mati bila gerak dikurangi', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    await pg.evaluate(async () => { (await import('./js/raya.js')).rayakan(); });
    pastikan(await pg.locator('.raya').count() === 0, 'perayaan tampil padahal gerak dikurangi');
    await pg.emulateMedia({ reducedMotion: 'no-preference' });
    await pg.evaluate(async () => { (await import('./js/raya.js')).rayakan(); });
    await pg.locator('.raya').waitFor({ state: 'attached' });
    await pg.locator('.raya').waitFor({ state: 'detached', timeout: 4000 }); // hilang sendiri
    await bukaLayar(pg, alamat, 'soal/ielts-ac-r-001/tes', 0); // layar baru, bukan tombol di Hari Ini yang belum diganti
    await pg.locator('main:not(.datang) .tombol.utama').first().waitFor(); // gerakan masuk layar pembuka (0,3 detik) selesai dulu
    await pg.locator('.tombol.utama').first().click();
    await pg.locator('.panel-soal').waitFor({ state: 'attached' });
    pastikan(await pg.locator('.raya, .hidup, .datang').count() === 0, 'ada animasi di mode tes');
  });
};
