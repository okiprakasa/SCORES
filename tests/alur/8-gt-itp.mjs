import { GT_UJI, ITP_UJI } from '../contoh-soal.mjs';
import { audioUji, bukaDraf } from '../layar.mjs';

const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return db.semua(s); }, store);

export default ({ uji, pastikan, siapkan }) => {
  uji('General Training: bagian 2 mulai dari nomor 15, satu layar per teks, dan pembahasannya lengkap', async ({ pg, alamat }) => {
    await bukaDraf(pg, GT_UJI);
    await siapkan(pg, alamat, { tes: 'ielts-gt' });
    await pg.goto(`${alamat}#/soal/uji-g-902`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Statement 2a', { exact: true }).first().waitFor();
    pastikan(/\b15\b/.test(await pg.locator('#kotak-1').innerText()), 'nomor pertama bukan 15');
    pastikan(await pg.locator('#kotak-2').count() === 0, 'soal teks kedua ikut tampil di layar teks pertama');
    pastikan((await pg.locator('main').innerText()).includes('Pool 2'), 'judul teksnya tidak tampil');
    pastikan((await pg.locator('.subjudul').allInnerTexts()).map((x) => x.trim().replace(/\s+/g, ' ')).join() === 'Prices,B Lost: grey cat', 'subjudul di teks praktis tidak ditebalkan');
    await pg.locator('#kotak-1').getByText('TRUE', { exact: true }).click();
    await pg.getByRole('button', { name: 'Periksa jawaban' }).click();
    await pg.locator('#kotak-1 blockquote').waitFor();
    pastikan(!(await pg.locator('#kotak-1 blockquote').innerText()).includes('aragraf'), 'teks praktis tidak punya paragraf berhuruf');
    await pg.getByRole('button', { name: 'Berikutnya' }).click();
    await pg.getByText('Statement 2b', { exact: true }).first().waitFor();
  });

  uji('General Training: simulasi Reading menyatukan tiga bagian dengan nomor bersambung', async ({ pg, alamat }) => {
    await bukaDraf(pg, GT_UJI);
    await siapkan(pg, alamat, { tes: 'ielts-gt' });
    await pg.goto(`${alamat}#/soal/uji-g-901+uji-g-902+uji-g-903/tes`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    for (const [n, judul] of [[1, 'Pool 1'], [2, 'Museum 1'], [3, 'Pool 2'], [4, 'Museum 2']]) {
      await pg.getByText(`${n}/5`).waitFor();
      pastikan((await pg.locator('main').innerText()).includes(judul), `judul ${judul} hilang di simulasi`);
      await pg.locator('.soal').getByText('TRUE', { exact: true }).click();
      await pg.getByRole('button', { name: 'Berikutnya' }).click();
    }
    await pg.getByText('Statement 3B', { exact: true }).first().waitFor();
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('4/6').first().waitFor();
    const [skor] = await isiDb(pg, 'skor');
    pastikan(skor.bagian === 'reading' && skor.tes === 'ielts-gt', JSON.stringify(skor));
  });

  uji('satu bagian dari set tidak diberi skor sendiri: skornya muncul setelah semua bagian dikerjakan seperti tes', async ({ pg, alamat }) => {
    await bukaDraf(pg, GT_UJI);
    await siapkan(pg, alamat, { tes: 'ielts-gt' });
    const kerjakan = async (n) => {
      await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
      for (let i = 0; i < (n < 3 ? 2 : 1); i++) {
        await pg.locator('.soal').getByText('TRUE', { exact: true }).first().click();
        if (n < 3 && i === 0) { await pg.getByRole('button', { name: 'Berikutnya' }).click(); await pg.getByText('2/2').waitFor(); }
      }
      await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
      if (n === 3) { // satu soal sengaja dibiarkan kosong
        await pg.locator('dialog').getByRole('button', { name: 'Soal 29' }).click();
        await pg.locator('#kotak-2').getByText('TRUE', { exact: true }).click();
        await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
      }
      await pg.getByText('2/2').first().waitFor();
    };
    await pg.goto(`${alamat}#/soal/uji-g-901/tes`);
    await kerjakan(1);
    pastikan((await isiDb(pg, 'skor')).length === 0, 'bagian 1 saja sudah mendapat skor');
    await pg.getByRole('link', { name: 'Lanjut ke Bagian 2: Section 2' }).click();
    await kerjakan(2);
    await pg.getByRole('link', { name: 'Lanjut ke Bagian 3: Section 3' }).click();
    await kerjakan(3);
    await pg.getByText('Dari seluruh set ini: 6/6.').waitFor();
    const skor = await isiDb(pg, 'skor');
    pastikan(skor.length === 1 && skor[0].benar === 6 && skor[0].dari === 6 && skor[0].ref === 'uji-g-901+uji-g-902+uji-g-903', JSON.stringify(skor));
    await pg.goto(`${alamat}#/latihan/reading`);
    pastikan((await pg.locator('.butir', { hasText: 'Section 1' }).innerText()).includes('Bagian 1'), 'setelah dikerjakan, bagiannya tidak lagi disebut');
  });

  uji('TOEFL ITP Listening: di mode tes pertanyaannya hanya terdengar, dan lanjut sendiri ke percakapan berikutnya', async ({ pg, alamat }) => {
    await bukaDraf(pg, ITP_UJI);
    await audioUji(pg);
    await siapkan(pg, alamat, { tes: 'itp' });
    await pg.goto(`${alamat}#/latihan/listening`);
    pastikan((await pg.locator('.butir', { hasText: 'Around Campus' }).innerText()).includes('Part A'), 'bagian tesnya tidak disebut');
    await pg.goto(`${alamat}#/soal/uji-tl-901/tes`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('1/2').waitFor();
    pastikan(!(await pg.locator('main').innerText()).includes('What does the woman suggest?'), 'pertanyaannya tertulis di layar');
    await pg.locator('.soal').getByText('Going on Friday', { exact: true }).click();
    await pg.getByRole('button', { name: 'Berikutnya' }).click();
    await pg.getByText('Pertanyaan berikutnya diucapkan setelah audio ini selesai.').waitFor();
    pastikan(await pg.getByText('1/2').count() === 1, 'layarnya mendahului audio');
    await pg.getByText('2/2').waitFor({ timeout: 8000 });
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('1/2').first().waitFor();
    pastikan((await isiDb(pg, 'skor')).length === 0, 'Part A saja sudah mendapat skor');
    await pg.getByText('What will they probably do?').first().waitFor();
  });

  uji('TOEFL ITP simulasi Structure: dua paket menjadi satu, lalu skornya bilangan bulat', async ({ pg, alamat }) => {
    await bukaDraf(pg, ITP_UJI);
    await siapkan(pg, alamat, { tes: 'itp' });
    await pg.goto(`${alamat}#/soal/uji-ts-901+uji-ts-902/tes`);
    await pg.getByText('25 menit').first().waitFor();
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.locator('.soal').getByText('was built', { exact: true }).click();
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('1/3').first().waitFor();
    const [skor] = await isiDb(pg, 'skor');
    pastikan(Number.isInteger(skor?.skor) && skor.skor >= 31 && skor.skor <= 68, JSON.stringify(skor));
    await pg.goto(`${alamat}#/kemajuan`);
    await pg.locator('svg.grafik.skor').first().waitFor();
    const sumbu = await pg.locator('svg.grafik.skor text[text-anchor="end"]').allTextContents();
    pastikan(sumbu.length > 1 && !sumbu.some((x) => x.includes('.')), `angka sumbu grafik tidak bulat: ${sumbu.join()}`);
  });

  uji('TOEFL ITP Written Expression: bagian bergaris bawah berhuruf, dan bentuk yang benar ditunjukkan', async ({ pg, alamat }) => {
    await bukaDraf(pg, ITP_UJI);
    await siapkan(pg, alamat, { tes: 'itp' });
    await pg.goto(`${alamat}#/soal/uji-ts-902/belajar`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    const soal = pg.locator('#kotak-1');
    await soal.waitFor();
    pastikan((await soal.locator('.nomor').innerText()) === '16', 'Written Expression mulai dari nomor 16');
    pastikan((await soal.locator('u').allInnerTexts()).join() === 'Rivers,flows,slowly,flat', 'garis bawahnya salah');
    pastikan(!(await soal.innerText()).includes('['), 'kurung siku ikut tampil');
    await soal.locator('label').nth(0).click();
    await soal.getByRole('button', { name: 'Periksa jawaban' }).click();
    await soal.getByText('Seharusnya:').waitFor();
    pastikan((await soal.innerText()).includes('flow'), 'bentuk yang benar tidak tampil');
    await pg.goto(`${alamat}#/kata/salah`);
    await pg.locator('main u').first().waitFor();
  });
};
