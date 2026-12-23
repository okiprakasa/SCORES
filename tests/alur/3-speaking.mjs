const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return (await db.semua(s)).map(({ blob, ...x }) => ({ ...x, besar: blob?.size, jenisBlob: blob?.type })); }, store);
const tanpaSuara = (pg) => pg.evaluate(() => localStorage.setItem('scores.dengar', '0'));

export default ({ uji, pastikan, siapkan }) => {
  uji('IELTS Speaking: Part 2 dengan persiapan, rekaman per bagian, dan prompt mode suara', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await tanpaSuara(pg);
    await pg.clock.install();
    await pg.goto(`${alamat}#/bicara/ielts-s-001`);
    const n1 = await pg.evaluate(async () => (await (await import('./js/konten.js')).bukaPaket('ielts-s-001')).soal.filter((s) => s.jenis === 'part1').length);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    for (let i = 0; i < n1; i++) { await pg.waitForTimeout(250); await pg.getByRole('button', { name: 'Pertanyaan berikutnya' }).click(); }
    await pg.getByText('Satu menit untuk bersiap').waitFor();
    pastikan(await pg.getByText('You should say:').isVisible(), 'poin Part 2 tidak tampil');
    await pg.getByLabel('Catatan').fill('my neighbour, 2019, garden');
    await pg.clock.fastForward(61000);
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    pastikan(await pg.getByRole('timer').innerText() !== '0:00', 'waktu bicara tidak berjalan');
    await pg.waitForTimeout(300);
    await pg.clock.fastForward(121000); // dua menit: berhenti sendiri dan masuk Part 3
    await pg.getByText('Part 3', { exact: false }).first().waitFor();
    for (;;) { await pg.waitForTimeout(200); const b = pg.getByRole('button', { name: 'Pertanyaan berikutnya' }); if (await b.count()) await b.click(); else break; }
    await pg.getByRole('button', { name: 'Selesai', exact: true }).click();
    await pg.getByRole('heading', { name: 'Rekaman' }).waitFor();
    const r = await isiDb(pg, 'rekaman');
    pastikan(r.map((x) => x.bagian).sort().join() === 'part1,part2,part3' && r.every((x) => x.besar > 0), `rekaman tidak lengkap: ${JSON.stringify(r)}`);
    pastikan(await pg.locator('audio').count() === 3, 'pemutar tidak tampil');
    await pg.getByRole('button', { name: 'Salin prompt' }).click();
    await pg.getByRole('button', { name: 'Tersalin' }).waitFor();
    pastikan(/examiner/.test(await pg.evaluate(() => navigator.clipboard.readText())), 'prompt mode suara salah');
    // penilaian dari teks tidak menilai Pronunciation
    await pg.getByRole('button', { name: 'Dari teks' }).click();
    await pg.getByLabel('Ucapan Anda').fill('My neighbour he help me a lot.');
    await pg.getByRole('button', { name: 'Salin prompt' }).click();
    await pg.getByRole('button', { name: 'Tersalin' }).waitFor();
    const p = await pg.evaluate(() => navigator.clipboard.readText());
    pastikan(p.includes('My neighbour he help me') && p.includes('Do NOT score Pronunciation'), 'prompt transkrip salah');
    const kode = /TRANSCRIPT START (\w+)/.exec(p)[1];
    await pg.getByLabel('Tempel hasil').fill(`v: 1\nid: ${kode}\nskor: FC=6; LR=6.5; GRA=6; P=none`);
    await pg.getByRole('button', { name: 'Baca hasil' }).click();
    await pg.getByRole('button', { name: 'Simpan hasil' }).click();
    await pg.getByText('perkiraan Claude').first().waitFor();
    const [s] = await isiDb(pg, 'skor');
    pastikan(s.skor === 6 && s.rinci.P === null, `skor speaking salah: ${JSON.stringify(s)}`);
    pastikan((await isiDb(pg, 'bicara'))[0].transkrip.startsWith('My neighbour'), 'transkrip hilang');
  });
  uji('iBT Interview maju sendiri setelah 45 detik', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.clock.install();
    await pg.goto(`${alamat}#/bicara/ibt-i-001`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    for (let i = 1; i <= 4; i++) {
      await pg.getByText(`${i}/4`).waitFor();
      await pg.getByText('Merekam. Silakan jawab.').waitFor();
      pastikan(await pg.locator('.tanya-lisan').isVisible(), 'pertanyaan tersembunyi padahal suara dimatikan');
      await pg.waitForTimeout(250);
      await pg.clock.fastForward(46000);
    }
    await pg.getByRole('heading', { name: 'Rekaman' }).waitFor();
    const r = await isiDb(pg, 'rekaman');
    pastikan(r.length === 1 && r[0].bagian === 'interview' && r[0].besar > 0, `rekaman interview salah: ${JSON.stringify(r)}`);
    const k = await isiDb(pg, 'kerja');
    pastikan(k.length === 1 && k[0].jenis === 'interview', 'pengerjaan tidak tercatat sekali');
  });
  uji('mikrofon ditolak: tetap bisa latihan dan memilih berkas', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.goto(`${alamat}#/bicara/ibt-i-002`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByRole('heading', { name: 'Mikrofon belum diizinkan' }).waitFor();
    await pg.getByRole('button', { name: 'Lanjut tanpa merekam' }).click();
    for (let i = 0; i < 3; i++) { await pg.getByText(`${i + 1}/4`).waitFor(); await pg.getByRole('button', { name: 'Pertanyaan berikutnya' }).click(); }
    await pg.getByRole('button', { name: 'Selesai', exact: true }).click();
    await pg.getByText('Belum ada rekaman').waitFor();
    await pg.getByLabel('Pilih berkas rekaman').setInputFiles({ name: 'suara.m4a', mimeType: 'audio/mp4', buffer: Buffer.alloc(2048, 1) });
    await pg.locator('audio').waitFor();
    pastikan((await isiDb(pg, 'rekaman'))[0].jenisBlob === 'audio/mp4', 'berkas pilihan tidak tersimpan');
  }, { mikrofon: 'tolak' });
  uji('keluar di tengah latihan: mikrofon dilepas dan rekaman tidak hilang', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.goto(`${alamat}#/bicara/ibt-i-003`);
    await pg.evaluate(() => { const asli = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async (x) => { window.__aliran = await asli(x); return window.__aliran; }; });
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    await pg.waitForTimeout(400);
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: /Halo/ }).waitFor();
    pastikan(await pg.evaluate(() => window.__aliran.getTracks().every((x) => x.readyState === 'ended')), 'mikrofon masih menyala');
    pastikan((await isiDb(pg, 'rekaman')).length === 1 && (await isiDb(pg, 'bicara')).length === 1, 'rekaman setengah jalan hilang');
    pastikan((await isiDb(pg, 'kerja')).length === 0, 'latihan yang belum selesai tercatat selesai');
  });
  uji('layar terkunci saat bicara: bagian yang sudah direkam aman dan rekaman dilanjutkan', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.goto(`${alamat}#/bicara/ibt-i-004`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    await pg.waitForTimeout(400);
    const layar = (tutup) => pg.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, tutup);
    await layar(true);
    await pg.waitForTimeout(400);
    pastikan((await isiDb(pg, 'rekaman')).length === 1 && (await isiDb(pg, 'bicara')).length === 1, 'rekaman belum tersimpan saat layar tertutup');
    await layar(false);
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    await pg.waitForTimeout(400);
    for (let i = 0; i < 3; i++) await pg.getByRole('button', { name: 'Pertanyaan berikutnya' }).click();
    await pg.getByRole('button', { name: 'Selesai', exact: true }).click();
    await pg.getByRole('heading', { name: 'Rekaman' }).waitFor();
    const [r, b] = [await isiDb(pg, 'rekaman'), await isiDb(pg, 'bicara')];
    pastikan(r.length === 2 && r.every((x) => x.besar > 0) && b.length === 1 && !b[0].belumSelesai, `rekaman tidak dilanjutkan: ${JSON.stringify(r)}`);
  });
  uji('ketuk dua kali tidak menggandakan mikrofon atau catatan', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.goto(`${alamat}#/bicara/ibt-i-005`);
    const dua = async (nama) => { const b = pg.getByRole('button', { name: nama, exact: true }); await b.waitFor(); await b.evaluate((e) => { e.click(); e.click(); }); };
    await dua('Mulai');
    await pg.getByText('Merekam. Silakan jawab.').waitFor();
    pastikan(await pg.evaluate(() => window.__mintaMikrofon) === 1, 'mikrofon diminta dua kali');
    for (let i = 1; i <= 3; i++) { await pg.getByText(`${i}/4`).waitFor(); await dua('Pertanyaan berikutnya'); }
    await pg.getByText('4/4').waitFor();
    await dua('Selesai');
    await pg.getByRole('heading', { name: 'Rekaman' }).waitFor();
    pastikan((await isiDb(pg, 'kerja')).length === 1 && (await isiDb(pg, 'bicara')).length === 1, 'latihan tercatat dua kali');
  });
  uji('perekam gagal dimulai: latihan tetap berjalan', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await tanpaSuara(pg);
    await pg.goto(`${alamat}#/bicara/ibt-i-006`);
    await pg.evaluate(() => { MediaRecorder.prototype.start = () => { throw new DOMException('gagal', 'InvalidStateError'); }; });
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Silakan jawab. Tidak direkam.').waitFor();
    await pg.getByRole('button', { name: 'Pertanyaan berikutnya' }).waitFor();
  });
};
