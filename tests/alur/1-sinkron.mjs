import { KONFIG_PALSU, buatFirestore, pasangFirebase } from '../firebase-palsu.mjs';

export default ({ uji, pastikan, siapkan }) => {
  const server = { ubah: KONFIG_PALSU };
  const masuk = async (pg, alamat, uid) => {
    await pg.goto(`${alamat}#/setelan`);
    await pg.evaluate((u) => { window.__akun = u; window.__lama = true; }, uid);
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).click();
  };
  const sudahMasuk = async (pg, uid) => { await pg.waitForFunction(() => !window.__lama && location.hash === '#/hari-ini'); await pg.goto(`${pg.url().split('#')[0]}#/setelan`); await pg.getByText(`${uid}@contoh.test`).waitFor(); }; // setelah halaman dimuat ulang
  const tulis = (pg, id, isi) => pg.evaluate(async ([id, isi]) => { const { db } = await import('./js/db.js'); await db.simpan('tulisan', { id, isi }); }, [id, isi]);
  const baca = (pg) => pg.evaluate(async () => { const { db } = await import('./js/db.js'); return (await db.semua('tulisan')).map((x) => `${x.id}:${x.isi}`).sort().join(); });
  const sesiTerbaca = (pg) => pg.evaluate(async () => { const { akun } = await import('./js/sync.js'); while (!akun()) await new Promise((ok) => { setTimeout(ok, 50); }); }); // akun baru diketahui sesaat setelah halaman dimuat ulang
  const samakan = (pg) => pg.evaluate(async () => { await (await import('./js/sync.js')).sinkron({ tunggu: true }); });
  const perangkatLain = async (browser, awan) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'id-ID', serviceWorkers: 'block' });
    await pasangFirebase(ctx, awan);
    const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    return { ctx, pg };
  };

  uji('data perangkat ikut ke akun dan muncul di perangkat kedua', async ({ pg, ctx, browser, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    await tulis(pg, 'a', 'satu'); await tulis(pg, 'b', 'dua');
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    pastikan([...awan.data.keys()].every((k) => k.startsWith('users/oki/')), 'ada data di luar akun');
    const lain = await perangkatLain(browser, awan);
    await lain.pg.goto(alamat); // perangkat baru: masuk dari layar pertama, langsung ke Hari Ini tanpa mengisi ulang
    await lain.pg.evaluate(() => { window.__akun = 'oki'; });
    pastikan(await lain.pg.getByLabel('Nama panggilan').count() === 0, 'isian rencana muncul sebelum login');
    await lain.pg.getByRole('button', { name: 'Masuk dengan Google' }).click();
    await lain.pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
    await sesiTerbaca(lain.pg);
    pastikan(await baca(lain.pg) === 'a:satu,b:dua', `perangkat kedua berisi ${await baca(lain.pg)}`);
    await lain.pg.goto(`${alamat}#/hari-ini`);
    await lain.pg.getByRole('heading', { name: 'Halo, Oki' }).waitFor();
    // ubah dan hapus bolak-balik
    await tulis(lain.pg, 'a', 'satu baru');
    await lain.pg.evaluate(async () => { const { db } = await import('./js/db.js'); await db.hapus('tulisan', 'b'); });
    await samakan(lain.pg); await samakan(pg);
    pastikan(await baca(pg) === 'a:satu baru', `perangkat pertama berisi ${await baca(pg)}`);
    await lain.ctx.close();
  }, { server });

  uji('kata yang memuat garis miring tetap tersinkron, juga saat dihapus', async ({ pg, ctx, browser, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    const kata = (x) => x.evaluate(async () => { const { db } = await import('./js/db.js'); return (await db.semua('kata')).map((k) => k.id).sort().join(); });
    pastikan(await pg.evaluate(async () => { const { catatKataSendiri } = await import('./js/catat.js'); return [await catatKataSendiri({ k: ' And/Or.', arti: 'dan atau' }), await catatKataSendiri({ k: '...', arti: '' })].join(); }) === 'true,false', 'kata harus dirapikan, dan yang tanpa huruf ditolak');
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    const lain = await perangkatLain(browser, awan);
    await siapkan(lain.pg, alamat);
    await masuk(lain.pg, alamat, 'oki'); await sudahMasuk(lain.pg, 'oki'); await samakan(lain.pg);
    pastikan(await kata(lain.pg) === 'and/or', `perangkat kedua berisi "${await kata(lain.pg)}"`);
    await lain.pg.evaluate(async () => { const { db } = await import('./js/db.js'); await db.hapus('kata', 'and/or'); });
    await samakan(lain.pg); await samakan(pg);
    pastikan(await kata(pg) === '', 'kata yang dihapus masih ada di perangkat pertama');
    await lain.ctx.close();
  }, { server });

  uji('perangkat kedua yang sudah diisi: setelan akun yang dipakai', async ({ pg, ctx, browser, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat, { tanggal: '2099-03-14', target: 8 });
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    const lain = await perangkatLain(browser, awan);
    await siapkan(lain.pg, alamat, { tes: 'ibt', nama: 'Isian baru', setelan: { _u: Date.now() + 5000 } });
    await masuk(lain.pg, alamat, 'oki'); await sudahMasuk(lain.pg, 'oki'); await samakan(lain.pg);
    pastikan(/2099-03-14/.test(awan.data.get('users/oki/meta/setelan').j), 'tanggal tes di akun tertimpa isian awal perangkat baru');
    pastikan(await lain.pg.evaluate(async () => { const { db } = await import('./js/db.js'); return (await db.kv('setelan')).tes; }) === 'ielts-ac', 'setelan akun tidak dipakai');
    await lain.ctx.close();
  }, { server });

  uji('baris yang dihapus saat sedang terkirim tidak hidup lagi', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    await tulis(pg, 'a', 'x');
    awan.data.set('users/oki/tulisan/a', { j: '{"id":"a","isi":"x"}', u: 5, s: { __ts: awan.jam + 50 } }); // sudah sampai di server, jawabannya belum diterima
    await pg.evaluate(async () => { const { db } = await import('./js/db.js'); await db.hapus('tulisan', 'a'); });
    await samakan(pg);
    pastikan(await baca(pg) === '', `hidup lagi: ${await baca(pg)}`);
  }, { server });

  uji('keluar menahan setelan yang belum terkirim dan bertanya soal rekaman', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat, { isi: { rekaman: [{ id: 'r', tgl: '2099-01-01' }] } });
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    awan.putus = true;
    await pg.getByLabel('Target skor').selectOption('9');
    await pg.getByRole('button', { name: 'Keluar' }).click();
    await pg.getByRole('button', { name: 'Keluar dan hapus rekaman' }).click();
    await pg.getByText(/belum terkirim/i).waitFor();
    pastikan(await pg.evaluate(async () => { const { db } = await import('./js/db.js'); return (await db.semua('rekaman')).length; }) === 1, 'rekaman terhapus walaupun keluar ditahan');
  }, { server });

  uji('email yang tidak diizinkan ditolak dan data perangkat tidak disentuh', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    awan.ditolak = true;
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat); await tulis(pg, 'a', 'milik saya');
    await masuk(pg, alamat, 'asing');
    await pg.getByText(/belum diizinkan/i).waitFor();
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).waitFor();
    pastikan(await pg.evaluate(() => localStorage.getItem('palsu.uid')) === null, 'akun yang ditolak masih masuk');
    pastikan(await baca(pg) === 'a:milik saya', `data di perangkat: "${await baca(pg)}"`);
    pastikan(awan.data.size === 0, 'ada data yang terkirim');
    pastikan(await pg.evaluate(async () => { const { db } = await import('./js/db.js'); return !(await db.kv('pemilik')); }), 'perangkat dianggap milik akun yang ditolak');
  }, { server });

  uji('izin dicabut: terkunci, data tetap ada, terbuka lagi bila didaftarkan, dan bisa dihapus', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat); await tulis(pg, 'a', 'x');
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    awan.tolakTulis = true; // aturan lain yang menolak, mis. dokumen terlalu besar: bukan soal izin
    await tulis(pg, 'b', 'baru');
    await samakan(pg).catch(() => {});
    await pg.getByText(/Akan dicoba lagi/).waitFor();
    awan.ditolak = true;
    await samakan(pg).catch(() => {});
    await pg.getByRole('heading', { name: 'Akses dihentikan' }).waitFor();
    await pg.goto(`${alamat}#/latihan`); await pg.reload();
    await pg.getByRole('heading', { name: 'Akses dihentikan' }).waitFor();
    pastikan(await pg.locator('.menu').isHidden(), 'menu masih tampil saat terkunci');
    await pg.getByRole('button', { name: 'Unduh data saya' }).waitFor();
    awan.ditolak = false; awan.tolakTulis = false; await pg.reload();
    await pg.getByRole('heading', { name: 'Latihan', exact: true }).waitFor();
    await sesiTerbaca(pg); await samakan(pg);
    awan.ditolak = true; await tulis(pg, 'c', 'baru'); await samakan(pg).catch(() => {});
    await pg.getByText(/tidak lagi diizinkan/i).waitFor();
    await pg.getByRole('button', { name: 'Keluar' }).click();
    await pg.getByText(/tidak bisa dikirim/i).waitFor();
    pastikan(await baca(pg) === 'a:x,b:baru,c:baru', `data di perangkat: "${await baca(pg)}"`);
    await pg.getByRole('button', { name: 'Hapus semua data' }).click();
    await pg.getByRole('button', { name: 'Hapus semuanya' }).click();
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
    pastikan(awan.data.size === 0, `tersisa di server: ${[...awan.data.keys()]}`);
  }, { server });

  uji('akun baru: login dulu, lalu cukup memilih tes', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    for (const bahasa of ['en', 'id']) {
      await pg.goto(alamat);
      await pg.evaluate((b) => localStorage.setItem('scores.bahasa', b), bahasa);
      await pg.reload();
      await pg.getByRole('button', { name: /dengan Google|with Google/ }).waitFor();
      pastikan(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `layar login meluber (${bahasa})`);
    }
    await pg.evaluate(() => { window.__akun = 'dewi'; });
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).click();
    await pg.getByRole('heading', { name: 'Satu langkah lagi' }).waitFor();
    pastikan(await pg.getByLabel('Nama panggilan').inputValue() === 'dewi', 'nama dari akun tidak terisi');
    await pg.getByText('TOEFL iBT', { exact: true }).click();
    await pg.getByRole('button', { name: 'Buat rencana saya' }).click();
    await pg.getByRole('heading', { name: 'Halo, dewi' }).waitFor();
    await sesiTerbaca(pg); await samakan(pg);
    pastikan(/"ibt"/.test(awan.data.get('users/dewi/meta/setelan')?.j), 'rencana tidak tersimpan di akun');
  }, { server });

  uji('salah pilih akun: isian awal menyebut akunnya dan bisa ganti akun', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    const pilihAkun = async (uid) => { await pg.getByRole('button', { name: 'Masuk dengan Google' }).waitFor(); await pg.evaluate((u) => { window.__akun = u; }, uid); await pg.getByRole('button', { name: 'Masuk dengan Google' }).click(); };
    const panjang = 'nama.yang.sangat.panjang.sekali.untuk.diuji';
    await pg.goto(alamat); await pilihAkun(panjang);
    await pg.getByRole('heading', { name: 'Satu langkah lagi' }).waitFor();
    await pg.getByText(`${panjang}@contoh.test`).waitFor();
    pastikan(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'email panjang membuat layar meluber');
    pastikan(await pg.getByText(`${panjang}@contoh.test`).evaluate((e) => e.scrollWidth <= e.clientWidth), 'email panjang tertutup tombol Ganti akun');
    // dibuka saat Google tidak terjangkau: muncul sendiri setelah internet kembali
    const putus = (r) => r.abort();
    await ctx.route('**/firebase-auth.js', putus);
    await pg.reload();
    await pg.getByRole('heading', { name: 'Satu langkah lagi' }).waitFor();
    await pg.waitForTimeout(500);
    pastikan(await pg.getByRole('button', { name: 'Ganti akun' }).count() === 0, 'Google masih termuat, uji luring tidak berarti');
    await ctx.unroute('**/firebase-auth.js', putus);
    await pg.evaluate(() => dispatchEvent(new Event('online')));
    await pg.getByRole('button', { name: 'Ganti akun' }).click();
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
    const benar = 'oki';
    await pilihAkun(benar);
    await pg.getByText(`${benar}@contoh.test`).waitFor();
    pastikan(await pg.getByLabel('Nama panggilan').inputValue() === benar, 'nama akun sebelumnya terbawa');
  }, { server });

  uji('semua layar terkunci sebelum masuk, data lama tetap aman', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    awan.ditolak = true;
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat); await tulis(pg, 'a', 'lama');
    for (const l of ['hari-ini', 'latihan', 'mulai/isian', 'setelan', 'soal/ielts-ac-r-001', 'kebiasaan']) {
      await pg.goto('about:blank'); await pg.goto(`${alamat}#/${l}`);
      await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
      pastikan(await pg.locator('.menu').isHidden() && await pg.getByLabel('Nama panggilan').count() === 0, `${l} terbuka tanpa masuk`);
    }
    pastikan(await pg.getByText('Lanjut tanpa masuk').count() === 0, 'masih ada jalan tanpa masuk');
    await pg.getByRole('button', { name: 'Unduh data saya' }).waitFor();
    await pg.getByRole('button', { name: 'Masuk dengan Google' }).click();
    await pg.getByText(/belum diizinkan/i).waitFor();
    await pg.goto(`${alamat}#/latihan`);
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
    pastikan(await baca(pg) === 'a:lama', 'data lama berubah');
  }, { server });

  for (const lebar of [360, 1366]) uji(`ketentuan dan privasi bisa dibaca sebelum masuk, ${lebar} px`, async ({ pg, ctx, alamat }) => {
    await pasangFirebase(ctx, buatFirestore());
    for (const [bahasa, ketentuan, privasi, en] of [['id', 'Ketentuan dan penafian', 'Kebijakan privasi', ''], ['en', 'Terms and disclaimer', 'Privacy policy', '#en']]) for (const [nama, berkas] of [[ketentuan, 'ketentuan'], [privasi, 'privasi']]) {
      await pg.goto(`${alamat}privasi.html`);
      await pg.evaluate((b) => localStorage.setItem('scores.bahasa', b), bahasa);
      await pg.goto(alamat);
      await pg.getByRole('link', { name: nama }).click();
      await pg.waitForURL(`**/${berkas}.html${en}`);
      pastikan(await pg.locator('#en h3').count() === await pg.locator('.kartu:not(#en) h2').count(), `${berkas}: bagian Indonesia dan Inggris tidak sama banyak`);
      pastikan(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${berkas} meluber`);
      await pg.getByRole('link', { name: 'Kembali ke SCORES' }).click();
      await pg.locator('main h1').waitFor();
    }
  }, { server, lebar });

  uji('sesi Google yang tersisa tetap diperiksa izinnya', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    awan.ditolak = true;
    await pasangFirebase(ctx, awan);
    await pg.goto(`${alamat}privasi.html`);
    await pg.evaluate(() => localStorage.setItem('palsu.uid', 'asing')); // halaman tertutup sebelum izinnya sempat diperiksa
    await pg.goto(alamat);
    await pg.getByText(/belum diizinkan/i).waitFor();
    pastikan(await pg.evaluate(() => localStorage.getItem('palsu.uid')) === null, 'akun asing masih masuk');
  }, { server });

  uji('sesi berakhir mengunci, internet putus tidak', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    awan.putus = true;
    await pg.goto(`${alamat}#/hari-ini`); await pg.reload(); await sesiTerbaca(pg); await pg.waitForTimeout(300);
    await pg.goto(`${alamat}#/latihan`);
    await pg.getByRole('heading', { name: 'Latihan', exact: true }).waitFor();
    await pg.evaluate(() => localStorage.removeItem('palsu.uid')); await pg.reload();
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
    pastikan(await pg.getByRole('button', { name: 'Unduh data saya' }).count() === 0, 'data akun lain ditawarkan di layar masuk');
  }, { server });

  uji('orang kedua membatalkan: data orang pertama tetap dan tidak bocor', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    await pg.evaluate(() => localStorage.removeItem('palsu.uid')); // sesi berakhir sendiri
    await tulis(pg, 'rahasia', 'belum terkirim');
    await pg.reload();
    await masuk(pg, alamat, 'tamu');
    await pg.getByRole('button', { name: 'Batal' }).click();
    await pg.waitForTimeout(400);
    pastikan(await baca(pg) === 'rahasia:belum terkirim', `data di perangkat: "${await baca(pg)}"`);
    pastikan(![...awan.data.keys()].some((k) => k.startsWith('users/tamu')), 'data terkirim ke akun tamu');
    pastikan(await pg.evaluate(() => localStorage.getItem('palsu.uid')) === null, 'tamu masih masuk');
  }, { server });

  uji('orang kedua melanjutkan: perangkat berisi datanya sendiri', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat); await tulis(pg, 'a', 'milik oki');
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    await pg.evaluate(() => localStorage.removeItem('palsu.uid')); await pg.reload();
    await masuk(pg, alamat, 'tamu');
    await pg.getByRole('button', { name: 'Ganti akun' }).click();
    await sudahMasuk(pg, 'tamu');
    pastikan(await baca(pg) === '', 'tulisan akun lama masih ada');
    pastikan(![...awan.data.keys()].some((k) => k.startsWith('users/tamu/tulisan')), 'tulisan akun lama terkirim ke tamu');
  }, { server });

  uji('internet putus: perubahan menunggu lalu terkirim, keluar ditahan', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat);
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    awan.putus = true;
    await tulis(pg, 'a', 'saat putus');
    await pg.getByRole('button', { name: 'Keluar' }).click();
    await pg.getByText(/belum terkirim/i).waitFor();
    pastikan(await baca(pg) === 'a:saat putus', 'data hilang saat gagal keluar');
    awan.putus = false;
    await samakan(pg);
    pastikan(awan.data.has('users/oki/tulisan/a'), 'tidak terkirim setelah tersambung');
    await pg.getByRole('button', { name: 'Keluar' }).click();
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor(); // layar masuk, bukan Setelan
    pastikan(new URL(pg.url()).hash === '#/mulai', `setelah keluar berada di ${pg.url()}`);
    pastikan(await baca(pg) === '', 'data masih ada setelah keluar');
  }, { server });

  uji('hapus akun menghapus data di server', async ({ pg, ctx, alamat }) => {
    const awan = buatFirestore();
    await pasangFirebase(ctx, awan);
    await siapkan(pg, alamat); await tulis(pg, 'a', 'x');
    await masuk(pg, alamat, 'oki'); await sudahMasuk(pg, 'oki'); await samakan(pg);
    pastikan(awan.data.size > 1, 'data awal tidak terkirim');
    await pg.getByRole('button', { name: 'Hapus semua data' }).click();
    await pg.getByRole('button', { name: 'Hapus semuanya' }).click();
    await pg.getByText('Hanya untuk email yang didaftarkan').waitFor();
    pastikan(awan.data.size === 0, `tersisa di server: ${[...awan.data.keys()]}`);
  }, { server });
};
