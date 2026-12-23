import { DENGAR_IBT, DENGAR_IELTS, ULANG_IBT } from '../contoh-soal.mjs';
import { tanggal } from '../../js/util.js';
import { audioUji, bukaDraf } from '../layar.mjs';

const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return db.semua(s); }, store);
const kotak = (pg, n) => pg.locator(`#kotak-${n}`);
const buka = async ({ pg, alamat, siapkan }, paket, jalur, opsi = {}) => { const minta = await audioUji(pg, opsi.detik); await bukaDraf(pg, paket); await siapkan(pg, alamat, opsi); await pg.goto(`${alamat}#/${jalur}`); return minta; };

export default ({ uji, pastikan, siapkan }) => {
  uji('Listening IELTS mode belajar: jeda, transkrip, dengar buktinya, unduh, dan Buku Kesalahan', async ({ pg, alamat }) => {
    const minta = await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'soal/uji-l-901');
    await pg.getByText('baru diperiksa oleh mesin').waitFor();
    await pg.getByRole('button', { name: 'Unduh untuk offline (0,5 MB)' }).click();
    await pg.getByText('Audio tersimpan di perangkat ini.').waitFor();
    pastikan(minta.length === 1, `audio diunduh ${minta.length} kali`);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByRole('button', { name: 'Putar audio' }).click();
    await pg.getByRole('button', { name: 'Jeda' }).click();
    pastikan(minta.length === 1, 'audio yang sudah diunduh masih diambil dari internet');
    await kotak(pg, 1).getByRole('textbox').fill('friday');
    await kotak(pg, 1).getByRole('button', { name: 'Periksa jawaban' }).click();
    await kotak(pg, 2).getByText('Food').click();
    await kotak(pg, 2).getByRole('button', { name: 'Periksa jawaban' }).click();
    await kotak(pg, 2).getByRole('button', { name: 'Dengar buktinya' }).click();
    await pg.getByRole('button', { name: 'Jeda' }).waitFor(); // sedang berputar
    await pg.getByRole('button', { name: 'Putar audio' }).waitFor({ timeout: 4000 }); // berhenti sendiri setelah buktinya
    await kotak(pg, 2).getByRole('button', { name: 'Lihat di transkrip' }).click();
    pastikan((await pg.locator('.bukti').first().innerText()).includes('Bring some boots'), 'bukti tidak disorot di transkrip');
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('1/2').first().waitFor();
    await pg.evaluate(async () => { const { db } = await import('./js/db.js'); for (const x of await db.semua('salah')) await db.simpan('salah', { ...x, ulang: '2020-01-01' }); });
    await pg.goto(`${alamat}#/kata/salah`);
    await pg.getByRole('button', { name: 'Putar audio' }).waitFor();
    pastikan(!(await pg.locator('main').innerText()).includes('Bring some boots'), 'naskah tampil sebelum dijawab');
    await pg.getByText('Boots', { exact: true }).click();
    await pg.getByRole('button', { name: 'Periksa jawaban' }).click();
    await pg.getByText('Benar').first().waitFor();
  });

  uji('Listening IELTS bagian 3 bernomor 21, sama dengan yang disebut narator', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'soal/uji-l-903');
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await kotak(pg, 1).waitFor();
    pastikan(/\b21\b/.test(await kotak(pg, 1).innerText()), `nomor soal pertama: ${(await kotak(pg, 1).innerText()).slice(0, 60)}`);
  });

  uji('Listening IELTS simulasi: empat bagian bersambung, audio sekali saja, lalu simulasi tercentang', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'simulasi', { detik: 1.2 });
    // paket Listening lain di folder soal ikut terbaca, jadi yang dipilih dipaksa set uji
    await pg.evaluate(async () => { const { mulaiSimulasi } = await import('./js/simulasi.js'); await mulaiSimulasi('ielts-ac', [{ bagian: 'listening', jenis: 'latihan', paket: 'uji-l-901+uji-l-902+uji-l-903+uji-l-904', menit: 30, jalur: 'soal/uji-l-901+uji-l-902+uji-l-903+uji-l-904/tes' }], false); });
    await pg.goto(`${alamat}#/latihan`);
    await pg.goto(`${alamat}#/simulasi`);
    await pg.getByRole('link', { name: 'Mulai bagian ini' }).click();
    pastikan(await pg.getByRole('button', { name: 'Seperti tes' }).count() === 0, 'simulasi tidak boleh menawarkan mode belajar');
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Audio sedang diputar').waitFor();
    pastikan(await pg.getByRole('button', { name: 'Mundur 5 detik' }).count() === 0, 'mode tes masih bisa mundur');
    pastikan((await pg.locator('main').innerText()).includes('Question 1'), 'soal harus terlihat selama audio');
    await pg.getByRole('textbox').first().fill('Friday');
    await pg.getByText('4/4').waitFor({ timeout: 12000 }); // audio berikutnya mulai sendiri
    await pg.getByText('Audio selesai.').waitFor({ timeout: 6000 });
    pastikan(await pg.getByRole('button', { name: 'Putar audio' }).isDisabled(), 'audio mode tes bisa diputar dua kali');
    await pg.getByText('Boots', { exact: true }).click();
    await pg.getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Selesai dan lihat hasil' }).click();
    await pg.getByText('2/8').waitFor();
    const kerja = await isiDb(pg, 'kerja'), salah = await isiDb(pg, 'salah');
    pastikan(kerja.map((k) => k.paket).sort().join() === 'uji-l-901,uji-l-902,uji-l-903,uji-l-904', `kerja per paket: ${kerja.map((k) => k.paket)}`);
    pastikan(salah.length === 6 && salah.every((s) => /^uji-l-90\d\.\d$/.test(s.id)), `id salah: ${salah.map((s) => s.id)}`);
    await pg.getByRole('link', { name: 'Lihat hasil simulasi' }).click();
    await pg.getByText('Simulasi selesai').waitFor();
    await pg.getByRole('button', { name: 'Tutup simulasi' }).click();
    await pg.getByText('Satu bagian saja').waitFor();
  });

  uji('Listening iBT mode tes: soal muncul setelah audio, tidak bisa kembali, dan audio terhenti dilanjutkan', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IBT, 'soal/uji-b-900/tes', { tes: 'ibt' });
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Soalnya muncul setelah audio selesai').waitFor();
    pastikan(!(await pg.locator('.soal-tanya').first().isVisible()), 'soal tampil sebelum audio selesai');
    await pg.waitForTimeout(700);
    await pg.goto(`${alamat}#/latihan`); // keluar di tengah audio
    await pg.goto(`${alamat}#/soal/uji-b-900/tes`);
    await pg.getByRole('button', { name: 'Lanjutkan' }).first().click();
    await pg.getByText('When does the lab open? (a)', { exact: true }).first().waitFor({ timeout: 5000 });
    await pg.getByText('At nine').click();
    await pg.getByRole('button', { name: 'Berikutnya' }).click();
    await pg.getByText('When does the lab open? (b)', { exact: true }).first().waitFor({ timeout: 5000 });
    pastikan(await pg.getByRole('button', { name: 'Sebelumnya' }).count() === 0, 'mode tes iBT masih bisa kembali');
    await pg.getByText('At nine').click();
    await pg.getByRole('button', { name: 'Lanjut ke tahap kedua' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Lanjut ke tahap kedua' }).click();
    await pg.getByText('When does the lab open? (d)', { exact: true }).first().waitFor({ timeout: 5000 }); // dua benar: tahap sulit
  });

  uji('Dengar dan ulangi: rekam, bandingkan, nilai sendiri, dan rekamannya tidak disimpan', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, ULANG_IBT, 'ulang/uji-u-900', { tes: 'ibt', detik: 0.8 });
    await pg.getByRole('button', { name: 'Mulai', exact: false }).first().click();
    for (const tombol of ['Berikutnya', 'Lihat hasil']) {
      await pg.getByText('Tirukan sekarang').waitFor({ timeout: 6000 });
      await pg.getByText('Merekam').waitFor();
      await pg.waitForTimeout(400);
      await pg.getByRole('button', { name: tombol }).click();
    }
    await pg.getByText('Please leave your bag beside the desk.').waitFor();
    pastikan(await pg.getByRole('button', { name: 'Suara Anda' }).count() === 2, 'rekaman tidak bisa didengar');
    pastikan(await pg.getByRole('button', { name: 'Simpan hasil' }).isDisabled(), 'hasil bisa disimpan sebelum dinilai');
    await pg.getByRole('button', { name: 'Sama persis' }).first().click();
    await pg.getByRole('button', { name: 'Ada yang beda' }).last().click();
    await pg.getByRole('button', { name: 'Simpan hasil' }).click();
    await pg.getByText('kalimat sama persis').waitFor();
    const [k] = await isiDb(pg, 'kerja');
    pastikan(k.jenis === 'ulang' && k.benar === 1 && k.dari === 2, JSON.stringify(k));
    pastikan((await isiDb(pg, 'rekaman')).length === 0, 'rekaman ikut tersimpan');
  });

  const sembunyikan = (pg, v) => pg.evaluate((x) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); document.dispatchEvent(new Event('visibilitychange')); }, v);

  uji('Audio gagal dimuat di mode tes: tombol putar berfungsi lagi, dan posisinya tidak hilang', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IBT, 'soal/uji-b-900/tes', { tes: 'ibt' });
    const putus = (r) => r.abort();
    await pg.route('**/audio/uji-*/**', putus);
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByText('Audio gagal').first().waitFor();
    await pg.unroute('**/audio/uji-*/**', putus);
    await pg.getByRole('button', { name: 'Putar audio' }).click();
    await pg.getByText('Audio sedang diputar').waitFor();
    await pg.getByText('When does the lab open? (a)', { exact: true }).first().waitFor({ timeout: 5000 });
    // gagal di tengah: dilanjutkan dari posisi terakhir
    const posisi = await pg.evaluate(async () => {
      const Asli = window.Audio; let A;
      window.Audio = function Audio() { A = new Asli(); return A; };
      const { pemutar } = await import('./js/audio.js'), P = pemutar({ sekali: true }); window.Audio = Asli;
      const tunggu = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
      P.muat({ kunci: 'x', url: new URL('audio/uji-x/1.mp3', location.href).href, detik: 2 });
      await P.putar(); await tunggu(900);
      const sebelum = A.currentTime;
      A.dispatchEvent(new Event('error'));
      P.el.querySelector('.putar').click(); await tunggu(300);
      const sesudah = A.currentTime; P.lepas();
      return { sebelum, sesudah };
    });
    pastikan(posisi.sebelum > 0.5 && posisi.sesudah >= posisi.sebelum - 0.4, `audio kembali ke awal: ${JSON.stringify(posisi)}`);
  });

  uji('Mode belajar: penggeser setelah audio selesai dipakai, tidak mulai dari awal', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'soal/uji-l-901', { detik: 2 });
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await pg.getByRole('button', { name: 'Putar audio' }).click();
    await pg.getByRole('button', { name: 'Jeda' }).waitFor();
    await pg.getByRole('button', { name: 'Putar audio' }).waitFor({ timeout: 5000 }); // selesai
    const garis = pg.getByRole('slider');
    await garis.fill('1.2');
    await pg.getByRole('button', { name: 'Putar audio' }).click();
    pastikan(+(await garis.inputValue()) >= 1.1, `diputar dari ${await garis.inputValue()} detik`);
  });

  uji('Audio yang diperbaiki diunduh ulang, bukan memakai salinan lama', async ({ pg, alamat }) => {
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'latihan');
    const hasil = await pg.evaluate(async () => {
      const { tersimpan, unduh, ukuranAudio } = await import('./js/audio.js');
      const p = (sidik) => ({ id: 'uji-l-901', audio: { sidik }, teks: [{ p: '1' }] });
      await unduh(p('lama')); const satu = await tersimpan(p('lama')), baru = await tersimpan(p('baru'));
      await unduh(p('baru')); const { paket } = await ukuranAudio(), kunci = (await (await caches.open('scores-audio')).keys()).length;
      return [satu, baru, await tersimpan(p('baru')), paket, kunci];
    });
    pastikan(JSON.stringify(hasil) === '[true,false,true,1,1]', JSON.stringify(hasil));
  });

  uji('Buku Kesalahan: soal Listening yang audionya tidak bisa dimuat ditunda, bukan ditebak', async ({ pg, alamat }) => {
    const lama = { id: 'uji-l-901.2', asal: 'soal', tes: 'ielts-ac', bagian: 'listening', paket: 'uji-l-901', soal: 2, jawab: 'Food', tgl: '2020-01-01', kali: 1, benar: 1, ulang: '2020-01-02', selesai: false };
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'latihan', { isi: { salah: [lama] } });
    await pg.route('**/audio/uji-*/**', (r) => r.abort());
    await pg.goto(`${alamat}#/kata/salah`);
    await pg.getByText(/belum bisa dibuka|dicoba lagi/).first().waitFor();
    pastikan(await pg.getByRole('button', { name: 'Periksa jawaban' }).count() === 0, 'soal bisa ditebak tanpa audio');
    const [x] = await isiDb(pg, 'salah');
    pastikan(x.kali === 1 && x.benar === 1 && x.ulang === '2020-01-02', JSON.stringify(x));
  });

  uji('Dengar dan ulangi terganggu: mikrofon berhenti, lalu kalimatnya diulang', async ({ pg, alamat }) => {
    await pg.addInitScript(() => { const asli = MediaRecorder.prototype.stop; window.__henti = 0; MediaRecorder.prototype.stop = function stop() { window.__henti++; return asli.call(this); }; });
    await buka({ pg, alamat, siapkan }, ULANG_IBT, 'ulang/uji-u-900', { tes: 'ibt', detik: 0.8 });
    await pg.getByRole('button', { name: 'Mulai', exact: false }).first().click();
    await pg.getByText('Dengarkan…').waitFor();
    await sembunyikan(pg, true); await sembunyikan(pg, false); // telepon masuk saat mendengarkan
    await pg.getByRole('button', { name: 'Putar kalimat ini lagi' }).click();
    await pg.getByText('Merekam').waitFor({ timeout: 6000 });
    await sembunyikan(pg, true); // pindah aplikasi saat merekam
    await pg.getByText('Latihan terhenti sebentar').waitFor();
    pastikan(await pg.evaluate(() => window.__henti) === 1, 'mikrofon masih merekam di latar belakang');
    await sembunyikan(pg, false);
    await pg.getByRole('button', { name: 'Putar kalimat ini lagi' }).click();
    for (const tombol of ['Berikutnya', 'Lihat hasil']) { await pg.getByText('Merekam').waitFor({ timeout: 6000 }); await pg.waitForTimeout(400); await pg.getByRole('button', { name: tombol }).click(); }
    await pg.getByText('Please leave your bag beside the desk.').waitFor();
    pastikan(await pg.getByRole('button', { name: 'Suara Anda' }).count() === 2, 'rekaman hilang setelah gangguan');
  });

  uji('Layar tetap menyala setelah kembali ke aplikasi', async ({ pg, alamat }) => {
    await pg.addInitScript(() => { window.__kunci = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.__kunci++; return { release: async () => {} }; } } }); });
    await buka({ pg, alamat, siapkan }, DENGAR_IELTS, 'soal/uji-l-901');
    await pg.getByRole('button', { name: 'Mulai', exact: true }).click();
    await kotak(pg, 1).waitFor();
    await sembunyikan(pg, true); await sembunyikan(pg, false);
    pastikan(await pg.evaluate(() => window.__kunci) === 2, 'kunci layar tidak diminta lagi');
  });

  uji('Simulasi: mode belajar tidak mencentang langkah, dan skor terakhir yang dipakai', async ({ pg, alamat }) => {
    const hari = tanggal(), skor = (id, n, ref) => ({ id, tgl: hari, tes: 'ibt', bagian: 'writing', skor: n, sumber: 'chatbot', rinci: { Tugas: n }, ref });
    await buka({ pg, alamat, siapkan }, DENGAR_IBT, 'latihan', { tes: 'ibt', isi: { skor: [skor('z', 2, 'surat1'), skor('a', 5, 'surat1')] } }); // yang terakhir disimpan id-nya lebih kecil
    await pg.evaluate(async () => {
      const { mulaiSimulasi } = await import('./js/simulasi.js'), { catatKerja } = await import('./js/catat.js');
      await mulaiSimulasi('ibt', [{ bagian: 'writing', jenis: 'email', paket: 'ibt-email-001', menit: 7, jalur: 'tulis/ibt-email-001/penuh' }, { bagian: 'listening', jenis: 'latihan', paket: 'uji-b-900', menit: 29, jalur: 'soal/uji-b-900/tes' }], false);
      await catatKerja({ tes: 'ibt', bagian: 'writing', jenis: 'email', paket: 'ibt-email-001', ref: 'surat1' });
      await catatKerja({ tes: 'ibt', bagian: 'listening', jenis: 'latihan', paket: 'uji-b-900', mode: 'belajar', benar: 3, dari: 3 });
      await catatKerja({ tes: 'ibt', bagian: 'listening', jenis: 'latihan', paket: 'uji-b-900', mode: 'tes', benar: 1, dari: 2 }, null); // waktu habis di tahap pertama
    });
    await pg.goto(`${alamat}#/simulasi`);
    await pg.getByText('Berikutnya').first().waitFor();
    pastikan(await pg.locator('.butir').filter({ hasText: 'email' }).getByText('5', { exact: false }).count() > 0, 'skor lama yang tampil');
    await pg.evaluate(async () => { const { catatKerja } = await import('./js/catat.js'); await catatKerja({ tes: 'ibt', bagian: 'listening', jenis: 'latihan', paket: 'uji-b-900', mode: 'tes', benar: 2, dari: 3 }, 4.5); });
    await pg.goto(`${alamat}#/latihan`); await pg.goto(`${alamat}#/simulasi`);
    await pg.getByText('Simulasi selesai').waitFor();
    pastikan(/Listening:\s*4.5/.test(await pg.locator('.daftar-skor').innerText()), await pg.locator('.daftar-skor').innerText());
  });
};
