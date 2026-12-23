// Alur utama di Chrome, lebar 360 dan 1366. Setiap uji punya konteks browser sendiri, jadi bisa berjalan bersamaan.
//   node tests/e2e.mjs              semua
//   node tests/e2e.mjs "isian awal" hanya yang namanya memuat kata itu
import { readdirSync } from 'node:fs';
import { bukaBrowser, mikrofonPalsu, mulaiServer, siapkan } from './layar.mjs';
import { AKAR } from '../alat/umum.mjs';

const hanya = process.argv[2]?.toLowerCase();
const daftar = [];
export const uji = (nama, isi, opsi = {}) => daftar.push({ nama, isi, ...opsi });
export const pastikan = (benar, pesan) => { if (!benar) throw new Error(pesan); };
for (const f of readdirSync(`${AKAR}/tests/alur`).filter((x) => x.endsWith('.mjs')).sort()) (await import(`./alur/${f}`)).default({ uji, pastikan, siapkan });

const browser = await bukaBrowser();
const antre = daftar.filter((u) => !hanya || u.nama.toLowerCase().includes(hanya));
let gagal = 0;
const jumlah = antre.length;
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let u; (u = antre.shift());) {
    const server = await mulaiServer(u.server);
    const ctx = await browser.newContext({ viewport: { width: u.lebar || 360, height: 740 }, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: u.sw ? 'allow' : 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    await mikrofonPalsu(ctx, { tolak: u.mikrofon === 'tolak' });
    const pg = await ctx.newPage();
    pg.setDefaultTimeout(8000);
    const galat = [];
    pg.on('pageerror', (e) => galat.push(e.message));
    pg.on('console', (m) => { if (/teks tidak ada/.test(m.text())) galat.push(m.text()); });
    try {
      await u.isi({ pg, ctx, server, alamat: server.alamat, browser });
      if (galat.length) throw new Error(`galat di halaman: ${galat[0]}`);
      console.log(`  ✓ ${u.nama}`);
    } catch (e) {
      gagal++;
      console.log(`  ✗ ${u.nama}: ${e.message.split("\n").slice(0, +process.env.BARIS || 3).join(' ').slice(0, 280)}`);
    } finally { await ctx.close(); server.tutup(); }
  }
}));
await browser.close();
if (gagal) { console.log(`  ${gagal} dari ${jumlah} gagal`); process.exit(1); }
console.log(`OK: ${jumlah} alur`);
