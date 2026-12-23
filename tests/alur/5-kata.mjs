import { geser, tanggal } from '../../js/util.js';
import { JALUR_UJI, PAKET_UJI } from '../contoh-soal.mjs';
import { bukaDraf } from '../layar.mjs';

const isiDb = (pg, store) => pg.evaluate(async (s) => { const { db } = await import('./js/db.js'); return db.semua(s); }, store);
const H = tanggal();
const kata = (id, kotak, ulang, lain = {}) => ({ id, kotak, ulang, mulai: '2026-01-01', benar: 1, salah: 0, paket: 'kata-01', ...lain });

export default ({ uji, pastikan, siapkan }) => {
  uji('Kata: 8 kata baru, sudah hafal diganti kata lain, lalu rencana hari itu tercentang', async ({ pg, alamat }) => {
    await siapkan(pg, alamat);
    await pg.getByRole('link', { name: /Ulang kata/ }).first().click();
    await pg.getByText('1/8').waitFor();
    await pg.getByRole('button', { name: 'Sudah hafal' }).click();
    await pg.getByText('2/9').waitFor(); // diganti kata lain
    for (let i = 0; i < 8; i++) await pg.getByRole('button', { name: 'Pelajari kata ini' }).click();
    await pg.getByText('kata selesai').waitFor();
    const k = await isiDb(pg, 'kata');
    pastikan(k.length === 9 && k.filter((x) => x.kotak === 1 && x.ulang === geser(H, 1)).length === 8 && k.filter((x) => x.hafal && x.kotak === 4).length === 1, `kata salah: ${JSON.stringify(k.map((x) => [x.kotak, x.ulang]))}`);
    await pg.getByRole('link', { name: 'Kembali ke Hari Ini' }).click();
    await pg.locator('.butir.selesai', { hasText: 'Ulang kata' }).waitFor(); // tugasnya tercentang
    await pg.goto(`${alamat}#/kata`);
    await pg.getByText('Kata hari ini sudah selesai').waitFor();
  });

  uji('Kata: ingat naik kotak, lupa kembali ke kotak 1 dan ditanya lagi sekali', async ({ pg, alamat }) => {
    // 41 ulangan menunggu, jadi tidak ada kata baru
    const banyak = Array.from({ length: 39 }, (_, i) => kata(`nanti ${i}`, 1, H, { sendiri: true, arti: 'x' }));
    await siapkan(pg, alamat, { isi: { kata: [kata('trigger', 3, geser(H, -3)), kata('induce', 2, geser(H, -2)), ...banyak] } });
    await pg.goto(`${alamat}#/kata`);
    await pg.getByText('41 kata untuk diulang.').waitFor();
    await pg.getByRole('link', { name: 'Mulai', exact: true }).click();
    await pg.getByText('1/30').waitFor();
    // kotak 3: dari arti ke kata, dan katanya tidak boleh terlihat
    pastikan(await pg.getByText('Kata apa yang cocok?').isVisible() && !/trigger/.test(await pg.locator('.kartu-kata').innerText()), 'kata harus tersembunyi');
    await pg.getByRole('button', { name: 'Lihat katanya' }).click();
    await pg.getByRole('button', { name: 'Ingat', exact: true }).click();
    await pg.getByRole('button', { name: 'Lihat artinya' }).click();
    await pg.getByRole('button', { name: 'Belum ingat' }).click();
    await pg.getByText('3/31').waitFor(); // yang lupa ditanya lagi di akhir
    await pg.getByRole('button', { name: 'Simpan dan keluar' }).click();
    await pg.getByText('39 kata untuk diulang').waitFor();
    const k = Object.fromEntries((await isiDb(pg, 'kata')).map((x) => [x.id, x]));
    pastikan(k.trigger.kotak === 4 && k.trigger.ulang === geser(H, 16) && k.induce.kotak === 1 && k.induce.ulang === geser(H, 1), 'kotak atau tanggalnya salah');
  });

  uji('Buku Kesalahan muncul pada hari yang benar: hari ke-2, lalu ke-7, lalu selesai', async ({ pg, alamat }) => {
    await bukaDraf(pg, { [JALUR_UJI]: PAKET_UJI });
    const salah = [2, 5].map((n) => ({ id: `uji-r-900.${n}`, asal: 'soal', tes: 'ielts-ac', bagian: 'reading', paket: 'uji-r-900', soal: n, jawab: '', tgl: H, kali: 1, benar: 0, ulang: geser(H, 2), selesai: false, sebab: n === 2 ? 'bacaSoal' : null }));
    salah.push({ id: 'bahasa', asal: 'nilai', tes: 'ielts-ac', bagian: 'writing', salah: 'He go home.', betul: 'He goes home.', jenis: 'grammar', tgl: H, kali: 1, benar: 0, ulang: geser(H, 2), selesai: false, sebab: null });
    await siapkan(pg, alamat, { isi: { salah } });
    await pg.goto(`${alamat}#/kata`);
    await pg.getByText('3 kesalahan menunggu tanggalnya').waitFor();
    await pg.getByText('Salah baca soal').waitFor();
    await pg.clock.setFixedTime(new Date(`${geser(H, 2)}T09:00:00`));
    await pg.goto(`${alamat}#/hari-ini`);
    await pg.getByRole('link', { name: /Buku Kesalahan/ }).first().click();
    for (let i = 0; i < 3; i++) {
      await pg.getByText(`${i + 1}/3`).waitFor();
      const periksa = pg.getByRole('button', { name: 'Periksa jawaban' });
      if (await periksa.count()) {
        const satu = await pg.getByText('The library was always warm.').count();
        await pg.locator('.pilihan', { hasText: satu ? 'FALSE' : 'Quiet rooms' }).click(); // soal 2 benar, soal 5 masih salah
        await periksa.click();
        await pg.getByRole('button', { name: i < 2 ? 'Berikutnya' : 'Lihat hasil' }).click();
      } else {
        await pg.getByLabel('Versi Anda').fill('He goes home.');
        await pg.getByRole('button', { name: 'Bandingkan' }).click();
        await pg.getByRole('button', { name: 'Sudah benar' }).click();
      }
    }
    await pg.getByText('2/3').waitFor();
    const s = Object.fromEntries((await isiDb(pg, 'salah')).map((x) => [x.id, x]));
    pastikan(s['uji-r-900.2'].ulang === geser(H, 9) && s['uji-r-900.5'].ulang === geser(H, 4) && s.bahasa.benar === 1, `jadwal salah: ${JSON.stringify(s)}`);
    await pg.clock.setFixedTime(new Date(`${geser(H, 9)}T09:00:00`));
    await pg.goto(`${alamat}#/kata/buku`);
    await pg.getByText('He goes home.').waitFor();
    await pg.goto(`${alamat}#/kata`);
    await pg.getByText('3 kesalahan siap dicoba lagi').waitFor();
  });

  uji('Kata sendiri: ditambah, dicari, lalu dihapus', async ({ pg, alamat }) => {
    await siapkan(pg, alamat, { isi: { kata: [kata('trigger', 2, geser(H, 1))] } });
    await pg.goto(`${alamat}#/kata/daftar`);
    await pg.getByRole('button', { name: 'Tambah kata sendiri' }).click();
    await pg.getByLabel('Kata', { exact: true }).fill('Serendipity');
    await pg.getByLabel('Arti', { exact: true }).fill('kebetulan yang menyenangkan');
    await pg.locator('dialog').getByRole('button', { name: 'Simpan kata' }).click();
    await pg.getByRole('strong').or(pg.locator('strong')).filter({ hasText: 'serendipity' }).waitFor();
    await pg.getByLabel('Cari kata atau arti').fill('kebetulan');
    pastikan(await pg.locator('.daftar > .kartu').count() === 1, 'pencarian tidak menyaring');
    await pg.getByRole('button', { name: 'Hapus serendipity' }).click();
    await pg.locator('dialog').getByRole('button', { name: 'Hapus', exact: true }).click();
    await pg.locator('.daftar > .kartu').filter({ hasText: 'trigger' }).waitFor();
    pastikan((await isiDb(pg, 'kata')).map((x) => x.id).join() === 'trigger', 'kata tidak terhapus');
  });

  uji('Buku Kesalahan: paket yang gagal dimuat dilewati tanpa dihapus, dan ketuk ganda tidak melompati soal', async ({ pg, ctx, alamat }) => {
    await bukaDraf(pg, { [JALUR_UJI]: PAKET_UJI });
    const baris = (id, lain) => ({ id, asal: 'soal', tes: 'ielts-ac', bagian: 'reading', paket: 'uji-r-900', jawab: '', tgl: geser(H, -2), kali: 1, benar: 0, ulang: H, selesai: false, sebab: null, ...lain });
    const bahasa = (n) => ({ id: `b${n}`, asal: 'nilai', tes: 'ielts-ac', bagian: 'writing', salah: `He go ${n}.`, betul: `He goes ${n}.`, jenis: 'grammar', tgl: geser(H, -2), kali: 1, benar: 0, ulang: H, selesai: false, sebab: null });
    await siapkan(pg, alamat, { isi: { salah: [baris('ielts-ac-r-001.1', { paket: 'ielts-ac-r-001', soal: 1 }), bahasa(1), bahasa(2)] } });
    await ctx.route('**/ielts-ac-r-001.json', (r) => r.abort());
    await pg.goto(`${alamat}#/kata/salah`);
    for (const n of [1, 2]) {
      await pg.getByText(`He go ${n}.`).waitFor();
      await pg.getByRole('button', { name: 'Bandingkan' }).click();
      await pg.getByRole('button', { name: 'Sudah benar' }).evaluate((b) => { b.click(); b.click(); });
    }
    await pg.getByText('2/2').waitFor();
    await pg.getByText('1 soal belum bisa dibuka').waitFor();
    pastikan((await isiDb(pg, 'salah')).length === 3, 'kesalahan yang paketnya gagal dimuat ikut terhapus');
  });
};
