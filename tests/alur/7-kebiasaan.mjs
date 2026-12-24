import { readFile } from 'node:fs/promises';
import { geser, tanggal } from '../../js/util.js';
import { KONFIG_PALSU, buatFirestore, pasangFirebase } from '../firebase-palsu.mjs';

export default ({ uji, pastikan, siapkan }) => {
  const kerja = (n) => [...Array(n)].map((_, i) => ({ id: `k${i}`, tgl: geser(tanggal(), -i), tes: 'ielts-ac', bagian: 'writing', jenis: 'task1', detik: 600 }));
  const masuk = async (pg, alamat, uid) => {
    await pg.goto(`${alamat}#/setelan`);
    await pg.evaluate((u) => { window.__akun = u; window.__lama = true; }, uid);
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).click();
    await pg.waitForFunction((u) => !window.__lama && document.body?.innerText.includes(u), `${uid}@contoh.test`);
  };

  uji('Kebiasaan: hari beruntun, lencana, dan berkas pengingat kalender', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tanggal: geser(tanggal(), 60), isi: { kerja: kerja(8), tulisan: [{ id: 'a', tes: 'ielts-ac', jenis: 'task1', hasil: [] }] } });
    await pg.getByRole('link', { name: /hari beruntun/ }).click();
    await pg.getByText('Terpanjang: 8 hari').waitFor();
    pastikan(await pg.locator('.lencana-daftar .dapat').count() === 2, 'lencana yang didapat harus dua');
    pastikan(await pg.getByRole('heading', { name: 'Kelompok' }).count() === 0, 'kelompok tampil padahal Firebase belum dipasang');
    await pg.getByRole('button', { name: 'Minggu' }).click();
    await pg.getByLabel('Jam belajar').fill('05:45');
    const [unduhan] = await Promise.all([pg.waitForEvent('download'), pg.getByRole('button', { name: 'Tambahkan ke kalender' }).click()]);
    const isi = await readFile(await unduhan.path(), 'utf8');
    pastikan(unduhan.suggestedFilename() === 'scores-pengingat.ics' && isi.includes('T054500') && isi.includes('BYDAY=MO,TU,WE,TH,FR,SA;UNTIL='), isi);
  });

  uji('Kelompok: buat, undang, bergabung, hanya tiga kolom terkirim, lalu keluar', async ({ pg, ctx, browser, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat, { isi: { kerja: kerja(3) } });
    await masuk(pg, alamat, 'oki');
    await pg.goto(`${alamat}#/kebiasaan`);
    await pg.getByLabel('Atau buat kelompok baru').fill('Belajar Bareng');
    await pg.getByRole('button', { name: 'Buat kelompok' }).click();
    await pg.getByRole('heading', { name: 'Belajar Bareng' }).waitFor();
    const kode = await pg.locator('.kode').innerText();
    pastikan(/^[A-HJ-NP-Z2-9]{10}$/.test(kode), `kode ${kode}`);
    await pg.getByText('Sudah belajar hari ini', { exact: true }).waitFor();

    const lain = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block' });
    await pasangFirebase(lain, awan);
    const p2 = await lain.newPage(); p2.setDefaultTimeout(8000);
    await siapkan(p2, alamat, { nama: 'Teman', tes: 'ibt' });
    await masuk(p2, alamat, 'teman');
    await p2.goto(`${alamat}#/latihan`); await p2.goto(`${alamat}#/kebiasaan/${kode}`); // lewat tautan undangan
    await p2.getByRole('button', { name: 'Gabung ke kelompok' }).click();
    await p2.locator('.anggota li').nth(1).waitFor();
    pastikan((await p2.locator('.anggota').innerText()).includes('Oki') && (await p2.locator('.anggota').innerText()).includes('3 hari'), 'anggota lain tidak terlihat');
    const kolom = [...awan.data].filter(([k]) => /\/anggota\//.test(k)).map(([, d]) => Object.keys(d).sort().join());
    pastikan(kolom.length === 2 && kolom.every((k) => k === 'beruntun,panggilan,terakhir'), `kolom terkirim: ${kolom}`);

    // belajar hari ini langsung terlihat setelah sinkron, tanpa membuka layar kelompok lagi
    await p2.goto(`${alamat}#/latihan`); await p2.reload();
    await p2.evaluate(async () => { const { akun } = await import('./js/sync.js'); while (!akun()) await new Promise((ok) => { setTimeout(ok, 50); }); });
    await p2.evaluate(async () => { const { catatKerja } = await import('./js/catat.js'); await catatKerja({ tes: 'ibt', bagian: 'writing', jenis: 'email' }); await (await import('./js/sync.js')).sinkron({ tunggu: true }); });
    pastikan(awan.data.get(`kelompok/${kode}/anggota/teman`).beruntun === 1, 'hari beruntun tidak diperbarui');
    await p2.goto(`${alamat}#/latihan`); await p2.goto(`${alamat}#/kebiasaan`);
    await p2.getByRole('button', { name: 'Keluar dari kelompok' }).click();
    await p2.locator('dialog').getByRole('button', { name: 'Keluar dari kelompok' }).click();
    await p2.getByRole('heading', { name: 'Belajar Bareng' }).waitFor({ state: 'detached' });
    pastikan(!awan.data.has(`kelompok/${kode}/anggota/teman`), 'catatan di kelompok tidak terhapus');
    await lain.close();
  }, { server: { ubah: KONFIG_PALSU } });

  uji('Undangan kelompok tetap ada setelah isian awal dan login', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    awan.data.set('kelompok/ABCDEFGHJK', { nama: 'Belajar Bareng', pemilik: 'oki', dibuat: 1 });
    await pasangFirebase(ctx, awan);
    await pg.goto(`${alamat}#/kebiasaan/ABCDEFGHJK`); // belum pernah memakai SCORES
    await pg.getByRole('link', { name: 'Lanjut tanpa masuk' }).click();
    await pg.getByLabel('Nama panggilan').fill('Teman');
    await pg.getByText('TOEFL iBT', { exact: true }).click();
    await pg.getByRole('button', { name: /Buat rencana/ }).last().click();
    await pg.getByRole('heading', { name: 'Kebiasaan' }).waitFor();
    await pg.goto(`${alamat}#/setelan`);
    await pg.evaluate(() => { window.__akun = 'teman'; });
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).click(); // setelah login langsung ke layar kelompok, bukan Setelan
    await pg.waitForFunction(() => document.querySelector('#kode-kelompok')?.value === 'ABCDEFGHJK');
  }, { server: { ubah: KONFIG_PALSU } });
};
