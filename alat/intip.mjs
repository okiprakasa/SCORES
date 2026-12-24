// Memotret layar aplikasi dengan data contoh. Beberapa layar digabung menjadi satu gambar.
//   node alat/intip.mjs hari-ini setelan                       HP 360 px, tema terang
//   node alat/intip.mjs latihan --lebar=360,1366 --tema=terang,gelap --bahasa=id,en --tes=ibt
//   node alat/intip.mjs "latihan>Writing>Mulai menulis"        setelah ">" ketuk tulisan itu, atau pemilih CSS (#x, .y)
// --teks hanya tulisannya (paling hemat), --penuh seluruh panjang halaman, --contoh isi riwayat belajar contoh, --draf buka juga paket soal draf, --ke=folder
import { mkdirSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { bukaBrowser, bukaDraf, bukaLayar, mulaiServer, siapkan } from '../tests/layar.mjs';
import { contoh } from '../tests/contoh.mjs';
import { AKAR } from './umum.mjs';

const pilihan = { lebar: ['360'], tema: ['terang'], bahasa: ['id'], tes: ['ielts-ac'] };
const layar = [];
let teks = false, penuh = false, pakaiContoh = false, draf = false, ke = '';
for (const a of process.argv.slice(2)) {
  const [, k, v] = /^--(\w+)(?:=(.+))?$/.exec(a) || [];
  if (k === 'teks') teks = true;
  else if (k === 'penuh') penuh = true;
  else if (k === 'contoh') pakaiContoh = true;
  else if (k === 'draf') draf = true;
  else if (k === 'ke' && v) ke = resolve(v);
  else if (pilihan[k] && v) pilihan[k] = v.split(',');
  else if (a.startsWith('--')) { console.error(`Pilihan tidak dikenal: ${a}`); process.exit(2); } else layar.push(a);
}
if (!layar.length) { console.error('Sebutkan layarnya, mis. node alat/intip.mjs hari-ini "latihan>Writing"'); process.exit(2); }
// aplikasi membuka Hari Ini untuk alamat yang tidak dikenal, jadi salah tulis menghasilkan gambar layar yang keliru
const ADA = readdirSync(join(AKAR, 'js')).map((f) => /^fitur-(.+)\.js$/.exec(f)?.[1]).filter(Boolean);
const asing = layar.filter((x) => !ADA.includes(x.split(/[>/]/)[0].trim()));
if (asing.length) { console.error(`Layar tidak dikenal: ${asing.join(', ')}. Yang ada: ${ADA.join(', ')}`); process.exit(2); }
if (ke) mkdirSync(ke, { recursive: true }); else ke = mkdtempSync(join(tmpdir(), 'scores-layar-'));

const [server, browser] = await Promise.all([mulaiServer(), bukaBrowser()]);
const kerja = pilihan.tes.flatMap((tes) => pilihan.bahasa.flatMap((bahasa) => pilihan.tema.flatMap((tema) => pilihan.lebar.map((lebar) => ({ tes, bahasa, tema, lebar: +lebar })))));
const hasil = (await Promise.all(kerja.map(async (k, n) => {
  const ctx = await browser.newContext({ viewport: { width: k.lebar, height: k.lebar < 768 ? 740 : 768 }, colorScheme: k.tema === 'gelap' ? 'dark' : 'light', locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block' });
  const pg = await ctx.newPage();
  pg.setDefaultTimeout(6000);
  if (draf) await bukaDraf(pg);
  pg.on('pageerror', (e) => { console.log(`GALAT JavaScript: ${e.message}`); process.exitCode = 1; });
  const keluar = [];
  for (const [i, tujuan] of layar.entries()) {
    await siapkan(pg, server.alamat, { ...k, ...(pakaiContoh ? contoh(k.tes) : {}), ...(k.tes === 'ibt' && !pakaiContoh ? { nama: 'Istri' } : {}) });
    const nama = [tujuan.replaceAll('>', ' · '), k.tes, k.lebar, k.tema, k.bahasa].join(' · ');
    if (tujuan === 'mulai') { await pg.evaluate(async () => { const { db } = await import('./js/db.js'); await db.kosongkan(); location.reload(); }); await pg.waitForTimeout(450); }
    else await bukaLayar(pg, server.alamat, tujuan).catch((e) => { console.log(`✗ ${nama}: ${e.message.split('\n')[0]}`); process.exitCode = 1; });
    if (teks) keluar.push({ nama, teks: (await pg.evaluate(() => (document.querySelector('dialog[open]') || document.querySelector('main')).innerText)).replace(/\s*\n\s*/g, '\n').slice(0, 3500) });
    else { const jalurFoto = join(ke, `${String(n * layar.length + i + 1).padStart(2, '0')}.png`); await pg.screenshot({ path: jalurFoto, fullPage: penuh }); keluar.push({ nama, foto: jalurFoto, lebar: k.lebar }); }
  }
  await ctx.close();
  return keluar;
}))).flat();
if (teks) for (const x of hasil) console.log(`== ${x.nama}\n${x.teks}`);
else if (hasil.length === 1) console.log(hasil[0].foto);
else {
  const pg = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const aman = (s) => s.replace(/[<&]/g, '');
  await pg.setContent(`<style>body{margin:0;background:#999;font:13px sans-serif}#g{display:flex;flex-wrap:wrap;gap:10px;padding:10px;max-width:1580px}figure{margin:0}figcaption{background:#222;color:#fff;padding:3px 6px}img{width:100%;display:block}</style><div id="g">${hasil.map((x) => `<figure style="width:${x.lebar > 700 ? 770 : x.lebar}px"><figcaption>${aman(x.nama)}</figcaption><img src="data:image/png;base64,${readFileSync(x.foto).toString('base64')}"></figure>`).join('')}</div>`);
  await pg.locator('#g').screenshot({ path: join(ke, 'gabungan.png') });
  console.log(join(ke, 'gabungan.png'));
}
await browser.close();
server.tutup();
