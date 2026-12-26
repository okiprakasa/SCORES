import { geser, tanggal } from '../../js/util.js';
import { contoh } from '../contoh.mjs';

const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return db.semua(s); }, store);
const TULISAN = 'Many people believe that schools should teach cooking and money skills. I partly agree, because these skills are useful, but science and history matter as well.';
const HASIL = (kode, skor) => `Penilaian Anda ada di bawah.\n\n\`\`\`scores\nv: 1\nid: ${kode}\nskor: ${skor}\nprioritas: Perjelas posisi | Tambah contoh | Periksa artikel\nsalah: He go to school => He goes to school [grammar]\nsalah: make a research => do research [word choice]\n\`\`\``;

export default ({ uji, pastikan, siapkan }) => {
  uji('Task 2 dari rencana sampai skor tercatat, lalu ditulis ulang', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { lemah: ['writing'], setelan: { menit: 45 } });
    await pg.getByRole('link', { name: 'Mulai', exact: true }).click();
    // hari Writing dengan 45 menit: Task 2 penuh
    await pg.goto(`${alamat}#/tulis/ielts-w2-001/penuh`);
    const area = pg.getByLabel('Tulisan Anda');
    await area.fill(TULISAN);
    pastikan(await pg.getByText('26/250 kata').isVisible(), 'jumlah kata salah');
    for (const [a, b] of [['spellcheck', 'false'], ['autocorrect', 'off'], ['autocapitalize', 'off']]) pastikan(await area.getAttribute(a) === b, `${a} belum mati`);
    await pg.getByText('Tersimpan').waitFor();
    // ditutup di tengah jalan: tulisan tidak hilang
    await pg.reload();
    await pg.getByLabel('Tulisan Anda').waitFor();
    pastikan(await pg.getByLabel('Tulisan Anda').inputValue() === TULISAN, 'tulisan hilang setelah dimuat ulang');
    await pg.getByRole('button', { name: 'Selesai menulis' }).click();
    await pg.getByText('Baru 26 dari 250 kata').waitFor();
    await pg.getByRole('button', { name: 'Tetap selesai' }).click();
    // salin prompt
    await pg.getByRole('button', { name: 'Salin prompt' }).click();
    await pg.getByRole('button', { name: 'Tersalin' }).waitFor();
    const prompt = await pg.evaluate(() => navigator.clipboard.readText());
    pastikan(prompt.includes(TULISAN) && prompt.includes('Task Response') && prompt.includes('26 words'), 'prompt tidak lengkap');
    const kode = /ANSWER START (\w+)/.exec(prompt)[1];
    pastikan((await pg.getByRole('link', { name: 'Buka Claude' }).getAttribute('href')) === 'https://claude.ai/new', 'tautan chatbot salah');
    // tempel dari papan klip
    await pg.evaluate((s) => navigator.clipboard.writeText(s), HASIL(kode, 'TR=6; CC=6.5; LR=6; GRA=5.5'));
    await pg.getByRole('button', { name: 'Tempel dan baca' }).click();
    await pg.getByRole('heading', { name: 'Hasil yang terbaca' }).waitFor();
    pastikan(await pg.getByLabel('Task Response').inputValue() === '6', 'skor tidak terisi');
    await pg.getByRole('checkbox', { name: /make a research/ }).uncheck();
    await pg.getByRole('button', { name: 'Simpan hasil' }).click();
    await pg.getByText('perkiraan Claude').first().waitFor();
    const [skor, salah] = [await isiDb(pg, 'skor'), await isiDb(pg, 'salah')];
    pastikan(skor.length === 1 && skor[0].skor === 6 && skor[0].sumber === 'chatbot' && skor[0].chatbot === 'Claude', `skor tersimpan salah: ${JSON.stringify(skor)}`);
    pastikan(salah.length === 1 && salah[0].betul === 'He goes to school', `kesalahan yang tidak dicentang ikut tersimpan: ${salah.length}`);
    // tulis ulang: versi lama tetap ada
    await pg.getByRole('link', { name: 'Tulis ulang', exact: true }).click();
    await pg.locator('.soal-samping').getByText('Perjelas posisi').waitFor();
    await pg.getByLabel('Tulisan Anda').fill(`${TULISAN} For example, my cousin learned to save.`);
    await pg.getByRole('button', { name: 'Selesai menulis' }).click();
    await pg.getByRole('button', { name: 'Tetap selesai' }).click();
    await pg.getByRole('button', { name: 'Versi 1' }).click();
    const [x] = await isiDb(pg, 'tulisan');
    pastikan(x.versi.length === 2 && x.versi[0].isi === TULISAN && x.status === 'selesai', 'versi lama hilang');
    pastikan((await isiDb(pg, 'kerja')).filter((k) => k.jenis === 'task2').length === 2, 'pengerjaan tidak tercatat');
  });
  uji('kerangka hari ini, isi menyusul', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await pg.goto(`${alamat}#/tulis/ielts-w2-002/kerangka`);
    await pg.getByRole('button', { name: 'Simpan kerangka' }).click();
    await pg.getByText('Isi dulu posisi').waitFor();
    await pg.getByLabel('Posisi atau jawaban utama').fill('Agree');
    await pg.getByLabel('Gagasan pertama').fill('Interest keeps people working');
    await pg.getByLabel('Paragraf pembuka').or(pg.getByLabel('Tulisan Anda')).fill('Choosing a career is hard.');
    await pg.getByRole('button', { name: 'Simpan kerangka' }).click();
    await pg.getByRole('button', { name: 'Lanjut menulis isi' }).click();
    await pg.getByText('Interest keeps people working').waitFor();
    pastikan(await pg.getByLabel('Tulisan Anda').inputValue() === 'Choosing a career is hard.', 'pembuka tidak terbawa');
    const kerja = await isiDb(pg, 'kerja');
    pastikan(kerja[0].langkah === 'kerangka' && kerja[0].ref, 'langkah kerangka tidak tercatat');
  });
  uji('hasil chatbot: kode berbeda, tanpa blok, dan tidak terbaca', async ({ pg, alamat }) => {
    const tulisan = { id: 'uji-email', tes: 'ibt', bagian: 'writing', jenis: 'email', paket: 'ibt-email-001', judul: 'Study Room Mix-Up', tgl: tanggal(), status: 'selesai', langkah: 'penuh', isi: 'Dear Ms. Okafor, I booked a room.', kerangka: {}, detik: 300, versi: [{ isi: 'Dear Ms. Okafor, I booked a room.', tgl: tanggal(), kata: 7, detik: 300 }], hasil: [] };
    await siapkan(pg, alamat, { tes: 'ibt', isi: { tulisan: [tulisan] } });
    await pg.goto(`${alamat}#/nilai/tulisan/uji-email`);
    const kotak = pg.getByLabel('Tempel hasil');
    await kotak.fill(HASIL('LAIN9', 'Tugas=4'));
    await pg.getByRole('button', { name: 'Baca hasil' }).click();
    await pg.getByRole('heading', { name: 'Kode latihannya berbeda' }).waitFor();
    await pg.getByRole('button', { name: 'Batal' }).click();
    pastikan(await pg.locator('#formulir').count() === 0, 'tetap dibaca padahal dibatalkan');
    await kotak.fill('Maaf, saya tidak bisa menilai. <img src=x onerror=alert(1)>');
    await pg.getByRole('button', { name: 'Baca hasil' }).click();
    await pg.getByText('Skornya belum terbaca').waitFor();
    await pg.getByRole('button', { name: 'Simpan hasil' }).click();
    await pg.getByText('Pilih paling sedikit satu skor').waitFor();
    await pg.getByLabel('Nilai tugas').selectOption('3.5');
    await pg.getByRole('button', { name: 'ChatGPT' }).click();
    await pg.getByRole('button', { name: 'Baca hasil' }).click();
    await pg.getByLabel('Nilai tugas').selectOption('3.5');
    await pg.getByRole('button', { name: 'Simpan hasil' }).click();
    await pg.getByText('perkiraan ChatGPT').first().waitFor();
    const [s] = await isiDb(pg, 'skor');
    pastikan(s.tes === 'ibt' && s.skor >= 1 && s.skor <= 6 && s.rinci.Tugas === 3.5, `skor iBT salah: ${JSON.stringify(s)}`);
    pastikan(await pg.evaluate(() => !document.querySelector('main img')), 'tempelan chatbot menjadi HTML');
  });
  uji('Build a Sentence: benar, salah, dan masuk Buku Kesalahan', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { tes: 'ibt' });
    await pg.goto(`${alamat}#/susun/ibt-susun-002`);
    const { soal } = await pg.evaluate(async () => (await import('./js/konten.js')).bukaPaket('ibt-susun-002'));
    const rata = (s) => s.toLowerCase().replace(/[.?!]$/, '');
    const urutkan = (s) => { // cari urutan potongan yang membentuk jawaban
      const cari = (sisa, pakai) => (sisa === '' ? pakai : s.potongan.filter((p) => !pakai.includes(p) && (sisa === p.toLowerCase() || sisa.startsWith(`${p.toLowerCase()} `))).map((p) => cari(sisa.slice(p.length).trim(), [...pakai, p])).find(Boolean));
      return cari(rata(s.jawab[0]), []);
    };
    for (const [i, s] of soal.entries()) {
      const benar = urutkan(s);
      const urut = i === 1 ? [...benar].reverse() : benar;
      for (const p of urut) await pg.getByRole('group', { name: 'Potongan kata' }).getByRole('button', { name: p, exact: true }).click();
      await pg.getByRole('button', { name: 'Periksa' }).click();
      await pg.locator('.umpan').getByText(i === 1 ? 'Belum tepat' : 'Benar', { exact: true }).waitFor();
      await pg.getByRole('button', { name: i + 1 < soal.length ? 'Berikutnya' : 'Lihat hasil' }).click();
    }
    await pg.getByText(`${soal.length - 1}/${soal.length}`).waitFor();
    const [kerja, salah] = [await isiDb(pg, 'kerja'), await isiDb(pg, 'salah')];
    pastikan(kerja[0].benar === soal.length - 1 && salah.length === 1 && salah[0].soal === soal[1].id, 'hasil atau kesalahan tidak tercatat');
  });
  uji('catat skor dari buku masuk grafik dan menyelesaikan tugas', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { lemah: ['reading'], target: 7 });
    await pg.goto(`${alamat}#/kemajuan/catat/reading`);
    await pg.getByLabel('Benar', { exact: true }).fill('41');
    await pg.getByRole('button', { name: 'Simpan skor' }).click();
    await pg.getByText('Periksa jumlah benarnya').waitFor();
    await pg.getByLabel('Benar', { exact: true }).fill('30');
    await pg.getByLabel('Nama buku').fill('Cambridge IELTS 18, Test 2');
    await pg.getByRole('button', { name: 'Simpan skor' }).click();
    await pg.getByRole('heading', { name: 'Tugas hari ini' }).waitFor();
    await pg.goto(`${alamat}#/kemajuan`);
    await pg.locator('.b-reading svg.skor').waitFor();
    const [s] = await isiDb(pg, 'skor');
    pastikan(s.skor === 7 && s.benar === 30 && s.sumber === 'buku', `skor buku salah: ${JSON.stringify(s)}`);
    await pg.goto(`${alamat}#/kemajuan/target`);
    for (const [b, n] of [['Listening', '7'], ['Reading', '7'], ['Writing', '6.5'], ['Speaking', '6.5']]) await pg.getByLabel(b).selectOption(n);
    await pg.getByText('Skor akhir 7.0. Target 7.0 tercapai.').waitFor();
  });
  uji('hari yang terlewat tidak menumpuk dan tugas selesai tercentang', async ({ pg, alamat }) => {
    const h = tanggal(), kini = new Date(`${h}T12:00:00Z`).getUTCDay();
    // Hari panjang boleh lebih banyak. Keduanya diperiksa setiap kali, supaya hasil uji tidak bergantung pada hari menjalankannya
    for (const [hariPanjang, maksTugas, maksMenit] of [[(kini + 3) % 7, 6, 35], [kini, 8, 60]]) {
      await siapkan(pg, alamat, { tes: 'ibt', lemah: ['writing'], setelan: { menit: 30, hariPanjang, menitPanjang: 60 }, isi: { kerja: [{ id: 'k1', tes: 'ibt', bagian: 'reading', jenis: 'buku', tgl: geser(h, -9), detik: 900 }] } });
      const n = await pg.locator('a.butir').count();
      pastikan(n >= 1 && n <= maksTugas, `jumlah tugas janggal: ${n} (paling banyak ${maksTugas})`);
      const menit = +(/\d+/.exec(await pg.locator('.baris .angka').first().innerText())[0]);
      pastikan(menit <= maksMenit, `rencana menumpuk: ${menit} menit (paling banyak ${maksMenit})`);
    }
  });
  uji('tulisan dari perangkat lain tidak tertimpa', async ({ pg, alamat }) => {
    const draf = { id: 'dua-hp', tes: 'ielts-ac', bagian: 'writing', jenis: 'task2', paket: 'ielts-w2-004', judul: 'Household Food Waste', tgl: tanggal(), status: 'tulis', langkah: 'penuh', isi: 'Versi lama.', kerangka: {}, detik: 60, versi: [], hasil: [] };
    await siapkan(pg, alamat, { isi: { tulisan: [draf] } });
    const dariLain = () => pg.evaluate(async (d) => { const { db } = await import('./js/db.js'); await db.simpan('tulisan', { ...d, isi: 'Versi baru dari HP lain.' }); }, draf);
    await pg.goto(`${alamat}#/tulis/ielts-w2-004/penuh/dua-hp`);
    await pg.getByLabel('Tulisan Anda').waitFor();
    await dariLain();
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: /Halo/ }).waitFor();
    pastikan((await isiDb(pg, 'tulisan'))[0].isi === 'Versi baru dari HP lain.', 'dibuka tanpa mengetik malah menimpa versi baru');
    await pg.goto(`${alamat}#/tulis/ielts-w2-004/penuh/dua-hp`);
    await pg.getByLabel('Tulisan Anda').waitFor();
    await dariLain();
    await pg.getByLabel('Tulisan Anda').fill('Ketikan di layar ini.');
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: /Halo/ }).waitFor();
    pastikan((await isiDb(pg, 'tulisan')).map((x) => x.isi).sort().join('|') === 'Ketikan di layar ini.|Versi baru dari HP lain.', 'salah satu versi hilang');
  });
  uji('membuka Tulis ulang lalu batal tidak menyembunyikan hasil penilaian', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, contoh('ielts-ac'));
    await pg.goto(`${alamat}#/tulis/ielts-w2-001/ulang/contoh-dinilai`);
    await pg.getByLabel('Tulisan Anda').waitFor();
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: /Halo/ }).waitFor();
    pastikan((await isiDb(pg, 'tulisan')).find((x) => x.id === 'contoh-dinilai').status === 'selesai', 'status berubah padahal tidak ada ketikan');
    await pg.goto(`${alamat}#/tulis/ielts-w2-001/ulang/contoh-dinilai`);
    await pg.getByLabel('Tulisan Anda').fill('Mulai lagi.');
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByRole('heading', { name: /Halo/ }).waitFor();
    await pg.goto(`${alamat}#/kemajuan/arsip`);
    await pg.getByRole('link', { name: /Belum selesai/ }).click();
    await pg.getByText('perkiraan Claude').first().waitFor();
    await pg.getByRole('link', { name: 'Lanjutkan menulis ulang' }).click();
    pastikan(await pg.getByLabel('Tulisan Anda').inputValue() === 'Mulai lagi.', 'ketikan tulis ulang hilang');
  });
};
