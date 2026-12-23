import { geser, tanggal } from '../../js/util.js';
import { JALUR_UJI, PAKET_UJI } from '../contoh-soal.mjs';
import { bukaDraf } from '../layar.mjs';

const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return db.semua(s); }, store);
const buka = async (pg, alamat, siapkan, opsi = {}) => { await bukaDraf(pg, { [JALUR_UJI]: PAKET_UJI }); await siapkan(pg, alamat, opsi); await pg.goto(`${alamat}#/soal/uji-r-900`); };
const kotak = (pg, n) => pg.locator(`#kotak-${n}`);

export default ({ uji, pastikan, siapkan }) => {
  uji('Reading IELTS mode tes: semua jenis soal, tab, bendera, hasil, bukti, dan Buku Kesalahan', async ({ pg, alamat }) => {
    await buka(pg, alamat, siapkan);
    await pg.getByRole('button', { name: 'Seperti tes' }).click();
    await pg.getByText('Waktu 20 menit').waitFor();
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    pastikan(/^(20:00|19:5\d)$/.test(await pg.getByRole('timer').innerText()), 'pewaktu tidak mulai dari 20 menit');
    // tab menyimpan guliran masing-masing
    await pg.evaluate(() => scrollTo(0, 900));
    await pg.getByRole('tab', { name: 'Soal' }).click();
    pastikan(await pg.evaluate(() => scrollY) === 0 && !(await pg.locator('.panel-baca').isVisible()), 'tab soal tidak mulai dari atas');
    await pg.getByRole('tab', { name: 'Bacaan' }).click();
    pastikan(await pg.evaluate(() => scrollY) === 900, 'posisi bacaan hilang');
    await pg.getByRole('tab', { name: 'Soal' }).click();
    await kotak(pg, 1).getByRole('combobox').selectOption({ label: 'i. Paid for by one person' });
    await kotak(pg, 2).getByText('TRUE', { exact: true }).click(); // sengaja salah
    await kotak(pg, 3).getByRole('textbox').fill('herb'); // salah ejaan
    await kotak(pg, 4).getByRole('combobox').selectOption({ label: 'B' });
    pastikan(await pg.getByRole('button', { name: 'Periksa jawaban' }).count() === 0, 'mode tes tidak boleh membahas di tengah');
    await pg.getByRole('button', { name: 'Tandai soal 5 untuk ditinjau' }).click();
    pastikan(await pg.getByRole('button', { name: 'Soal 5, belum dijawab, ditandai' }).isVisible(), 'bendera tidak tampil di daftar nomor');
    await kotak(pg, 6).getByText('Volunteers').click();
    await kotak(pg, 6).getByText('Researchers').click();
    await kotak(pg, 6).getByText('Sailors').click();
    pastikan(!(await kotak(pg, 6).getByLabel('Sailors').isChecked()), 'pilihan ketiga harus ditolak');
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('1 soal belum dijawab').waitFor();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('4/7').waitFor(); // soal pilih dua bernilai dua
    await pg.getByText('Perkiraan skor IELTS Academic').waitFor();
    await pg.getByText('Hampir benar, ejaannya belum tepat').waitFor();
    const [kerja] = await isiDb(pg, 'kerja'), [skor] = await isiDb(pg, 'skor'), salah = await isiDb(pg, 'salah');
    pastikan(kerja.benar === 4 && kerja.dari === 7 && kerja.jenis === 'latihan' && kerja.mode === 'tes', `kerja salah: ${JSON.stringify(kerja)}`);
    pastikan(skor?.sumber === 'scores' && skor.pasti === false, 'skor tidak tercatat sebagai perkiraan');
    pastikan(salah.map((s) => s.soal).sort().join() === '2,3,5' && salah.every((s) => s.ulang === geser(tanggal(), 2)), `Buku Kesalahan salah: ${JSON.stringify(salah.map((s) => [s.soal, s.ulang]))}`);
    // sebab dengan satu ketukan
    await pg.getByRole('button', { name: 'Kosakata' }).first().click();
    await pg.waitForFunction(async () => { const { db } = await import('./js/db.js'); return (await db.ambil('salah', 'uji-r-900.2')).sebab === 'kosakata'; });
    // bukti disorot di bacaan
    await pg.getByRole('button', { name: 'Lihat di bacaan' }).first().click();
    await pg.locator('.bukti').waitFor();
    pastikan((await pg.locator('.bukti').innerText()).includes('no heating') && await pg.locator('.bukti').isVisible(), 'kalimat bukti salah');
    pastikan(await pg.evaluate(async () => { const { db } = await import('./js/db.js'); return (await db.kv('soal:uji-r-900')) === undefined; }), 'draf harus terhapus setelah selesai');
  });

  uji('Reading IELTS mode belajar: langsung dibahas, dilanjutkan setelah ditutup, laptop berdampingan', async ({ pg, alamat }) => {
    await buka(pg, alamat, siapkan);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    pastikan(await pg.locator('.panel-baca').isVisible() && await pg.locator('.panel-tanya').isVisible() && !(await pg.getByRole('tab').first().isVisible()), 'bacaan dan soal harus berdampingan');
    await kotak(pg, 3).getByRole('textbox').fill('  Herbs. ');
    await kotak(pg, 3).getByRole('button', { name: 'Periksa jawaban' }).click();
    await kotak(pg, 3).getByText('Benar', { exact: true }).waitFor();
    pastikan(await kotak(pg, 3).getByRole('textbox').isDisabled(), 'jawaban harus terkunci');
    await kotak(pg, 5).getByText('More books').click();
    await kotak(pg, 5).getByRole('button', { name: 'Periksa jawaban' }).click();
    await kotak(pg, 5).getByText('Belum tepat', { exact: true }).waitFor();
    await pg.waitForFunction(async () => { const { db } = await import('./js/db.js'); return (await db.semua('salah')).length === 1; });
    // tandai kalimat dan simpan kata dari bacaan
    const letak = await pg.locator('.paragraf span', { hasText: 'It was paid for by a baker' }).evaluate((x) => { const r = x.getClientRects()[0]; return { x: r.x + 12, y: r.y + r.height / 2 }; });
    await pg.mouse.click(letak.x, letak.y); // huruf "It"
    await pg.getByRole('button', { name: 'Simpan "It"' }).waitFor();
    await pg.getByRole('button', { name: 'Tandai kalimat' }).click();
    pastikan(await pg.locator('.ditandai').count() === 1, 'kalimat tidak tertandai');
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: 'Reading', exact: true }).waitFor();
    await pg.goto(`${alamat}#/soal/uji-r-900`);
    await pg.getByText('2 soal sudah dijawab').waitFor();
    await pg.getByRole('button', { name: 'Lanjutkan', exact: true }).click();
    await kotak(pg, 5).getByText('Belum tepat', { exact: true }).waitFor();
    pastikan(await pg.locator('.ditandai').count() === 1, 'tanda hilang setelah dilanjutkan');
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('1/7').waitFor();
    pastikan((await isiDb(pg, 'salah')).length === 1, 'soal yang tidak dikerjakan di mode belajar tidak boleh masuk Buku Kesalahan');
    pastikan((await isiDb(pg, 'skor')).length === 0, 'mode belajar tidak boleh mencatat skor');
  }, { lebar: 1366 });

  uji('Pilihan sebab berjajar juga pada soal TRUE/FALSE', async ({ pg, alamat }) => {
    await buka(pg, alamat, siapkan);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await kotak(pg, 2).getByText('TRUE', { exact: true }).click();
    await kotak(pg, 2).getByRole('button', { name: 'Periksa jawaban' }).click();
    const letak = (n) => kotak(pg, 2).getByRole('button', { name: n }).boundingBox();
    const [a, b, tanya] = [await letak('Kosakata'), await letak('Tata bahasa'), await kotak(pg, 2).getByText('Kenapa belum tepat?').boundingBox()];
    pastikan(a.y === b.y && b.x > a.x && tanya.y < a.y, `sebab tidak berjajar: ${JSON.stringify([a, b, tanya])}`);
  }, { lebar: 1366 });
  uji('Reading TOEFL iBT: teks rumpang, tahap kedua menurut hasil, tahap pertama terkunci', async ({ pg, alamat }) => {
    const { readFileSync } = await import('node:fs');
    const { AKAR } = await import('../../alat/umum.mjs');
    const p = JSON.parse(readFileSync(`${AKAR}/soal/ibt/reading/ibt-r-001.json`, 'utf8'));
    await bukaDraf(pg);
    await siapkan(pg, alamat, { tes: 'ibt' });
    await pg.goto(`${alamat}#/soal/ibt-r-001/tes`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    const jawab = async (teks) => {
      for (const s of p.soal.filter((x) => x.p === teks)) {
        if (s.jenis === 'lengkapi') await pg.getByLabel(new RegExp(`^Soal ${s.id}: `)).fill(s.jawab[0].slice(s.awal.length));
        else await kotak(pg, s.id).getByText(s.jawab[0], { exact: true }).click();
      }
    };
    for (const [i, teks] of p.tahap.satu.entries()) { await jawab(teks); if (i < p.tahap.satu.length - 1) await pg.getByRole('button', { name: 'Berikutnya' }).click(); }
    await pg.getByRole('button', { name: 'Lanjut ke tahap kedua' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Lanjut ke tahap kedua' }).click();
    await pg.getByText('5/6').waitFor();
    pastikan(await pg.getByRole('button', { name: 'Sebelumnya' }).count() === 0, 'tahap pertama harus terkunci');
    pastikan(await kotak(pg, p.soal.find((s) => s.p === p.tahap.sulit[0]).id).isVisible(), 'semua benar harus membuka tahap sulit');
    await jawab(p.tahap.sulit[0]);
    await pg.getByRole('button', { name: 'Berikutnya' }).click();
    await jawab(p.tahap.sulit[1]);
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('29/29').waitFor();
    await pg.getByText('Tahap kedua Anda: lebih sulit.').waitFor();
  });

  uji('TOEFL iBT: waktu habis di tahap satu tidak mencatat skor, dan dialog tahap kedua ikut tertutup', async ({ pg, alamat }) => {
    await pg.clock.install();
    await siapkan(pg, alamat, { tes: 'ibt' });
    await pg.goto(`${alamat}#/soal/ibt-r-001/tes`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    for (let i = 0; i < 3; i++) await pg.getByRole('button', { name: 'Berikutnya' }).click();
    await pg.getByRole('button', { name: 'Lanjut ke tahap kedua' }).click();
    await pg.locator('dialog').waitFor();
    await pg.clock.fastForward(20 * 60 * 1000 + 1000);
    await pg.clock.runFor(1000);
    await pg.getByText('0/20').waitFor();
    pastikan(await pg.locator('dialog').count() === 0, 'dialog tahap kedua masih terbuka');
    await pg.getByText('Tahap kedua belum dikerjakan, jadi skor tidak dihitung.').waitFor();
    pastikan((await isiDb(pg, 'skor')).length === 0, 'skor tidak boleh tercatat dari satu tahap');
  });
  uji('Jawaban tersimpan saat aplikasi ditinggalkan, dan "Mulai dari awal" bertanya dulu', async ({ pg, alamat }) => {
    await buka(pg, alamat, siapkan);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByRole('tab', { name: 'Soal' }).click();
    await kotak(pg, 5).getByText('More books').click();
    // aplikasi digeser tutup: layar disembunyikan, lalu mati tanpa sempat menjalankan apa pun lagi
    const draf = await pg.evaluate(async () => { Object.defineProperty(document, 'hidden', { value: true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise((ok) => setTimeout(ok, 300)); const { db } = await import('./js/db.js'); return db.kv('soal:uji-r-900'); });
    pastikan(draf?.jawab[5] === 'More books', 'jawaban terakhir belum tersimpan');
    await pg.reload();
    await pg.getByRole('button', { name: 'Mulai dari awal' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Batal' }).click();
    await pg.getByRole('button', { name: 'Lanjutkan', exact: true }).click();
    await pg.getByRole('tab', { name: 'Soal' }).click();
    pastikan(await kotak(pg, 5).getByLabel('More books').isChecked(), 'jawaban lama hilang');
  });
  uji('Dua minggu sebelum tes, tugas Reading langsung membuka mode tes', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tanggal: geser(tanggal(), 10), isi: {} });
    const jalur = await pg.evaluate(async () => { const { jalurTugas } = await import('./js/hari.js'); return [jalurTugas({ bagian: 'reading', jenis: 'latihan', paket: 'x', tes: true }), jalurTugas({ bagian: 'reading', jenis: 'latihan', paket: 'x' })].join(); });
    pastikan(jalur === 'soal/x/tes,soal/x', jalur);
  });

  uji('Waktu tes habis: jawaban dinilai tanpa menunggu', async ({ pg, alamat }) => {
    await pg.clock.install();
    await buka(pg, alamat, siapkan);
    await pg.getByRole('button', { name: 'Seperti tes' }).click();
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByRole('tab', { name: 'Soal' }).click();
    await kotak(pg, 5).getByText('Natural light').click();
    await pg.clock.fastForward(20 * 60 * 1000 + 1000);
    await pg.clock.runFor(1000);
    await pg.getByText('1/7').waitFor();
    pastikan((await isiDb(pg, 'kerja')).length === 1, 'pengerjaan harus tercatat sekali');
  });
};
