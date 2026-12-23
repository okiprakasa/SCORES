// Ukuran mutu (agen/MUTU.md): meluber, sasaran ketuk, kontras, unduhan awal, waktu buka, dan galat di semua layar.
//   node alat/ukur.mjs           semua layar, 360 dan 1366 px, terang dan gelap
//   node alat/ukur.mjs --singkat hanya angkanya
import { cpus } from 'node:os';
import { bukaBrowser, bukaLayar, mulaiServer, siapkan } from '../tests/layar.mjs';
import { contoh } from '../tests/contoh.mjs';
import { LAYAR } from '../tests/daftar-layar.mjs';

const singkat = process.argv.includes('--singkat');
const [server, browser] = await Promise.all([mulaiServer(), bukaBrowser()]);

/** Dijalankan di halaman: elemen meluber, sasaran ketuk kecil, dan kontras rendah. */
function periksa() {
  const tampak = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.1 && !e.closest('.sembunyi, [hidden], details:not([open]) > :not(summary)'); };
  const nama = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/)[0]}` : ''} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 28)}"`;
  const w = document.documentElement.clientWidth;
  const luber = [...document.querySelectorAll('main *')].filter((e) => tampak(e) && e.getBoundingClientRect().right > w + 1 && !e.closest('.gulung')).slice(0, 3).map(nama);
  const ketuk = [...document.querySelectorAll('a[href], button, select, summary, input, textarea')].filter((e) => {
    if (!tampak(e) || e.disabled) return false;
    const x = e.matches('input[type=radio], input[type=checkbox]') ? e.closest('label') || e : e;
    const r = x.getBoundingClientRect();
    return (r.height < 43.5 || r.width < 43.5) && !(e.tagName === 'A' && e.closest('p, li, .teks'));
  }).map((e) => `${nama(e)} ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
  const kanvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const warna = (c) => { kanvas.clearRect(0, 0, 1, 1); kanvas.fillStyle = c; kanvas.fillRect(0, 0, 1, 1); const [r, g, b, a] = kanvas.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const terang = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const latar = (e) => { const lapis = []; for (let x = e; x; x = x.parentElement) { const c = warna(getComputedStyle(x).backgroundColor); if (c[3] > 0) lapis.push(c); if (c[3] > 0.99) break; } return lapis.reverse().reduce((a, c) => a.map((v, i) => (i < 3 ? v * (1 - c[3]) + c[i] * c[3] : 1)), [255, 255, 255, 1]); };
  const kontras = [];
  for (const e of document.querySelectorAll('main *, .menu span')) {
    if (!tampak(e) || e.closest('[disabled], svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e), a = terang(warna(s.color)), b = terang(latar(e));
    const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (k < (parseFloat(s.fontSize) >= 24 ? 3 : 4.5)) kontras.push(`${nama(e)} ${k.toFixed(2)}`);
  }
  return { luber, ketuk, kontras: [...new Set(kontras)] };
}

const temuan = { luber: new Map(), ketuk: new Map(), kontras: new Map(), galat: new Map() };
const catat = (jenis, apa, di) => { const m = temuan[jenis]; if (!m.has(apa)) m.set(apa, []); m.get(apa).push(di); };
let jumlah = 0;
const SEKALI = 9; // layar per konteks browser, supaya bisa dibagi rata
const kerja = Object.keys(LAYAR).flatMap((tes) => [[360, 'light'], [360, 'dark'], [1366, 'light']].flatMap(([lebar, tema]) => Array.from({ length: Math.ceil(LAYAR[tes].length / SEKALI) }, (_, i) => ({ tes, lebar, tema, daftar: LAYAR[tes].slice(i * SEKALI, (i + 1) * SEKALI) }))));
const antre = [...kerja];
await Promise.all(Array.from({ length: Math.max(3, Math.min(8, cpus().length - 4)) }, async () => {
  for (let k; (k = antre.shift());) {
    const ctx = await browser.newContext({ viewport: { width: k.lebar, height: 740 }, colorScheme: k.tema, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block' });
    const pg = await ctx.newPage();
    let di = '';
    pg.on('pageerror', (e) => catat('galat', e.message, di));
    pg.on('console', (m) => { if (m.type() === 'error' || /teks tidak ada/.test(m.text())) catat('galat', m.text().slice(0, 160), di); });
    await siapkan(pg, server.alamat, { tes: k.tes, ...contoh(k.tes) });
    for (const jalur of k.daftar) {
      di = `${jalur} ${k.lebar} ${k.tema} ${k.tes}`;
      await bukaLayar(pg, server.alamat, jalur).catch((e) => catat('galat', e.message.split('\n')[0], di));
      const h = await pg.evaluate(periksa);
      jumlah++;
      for (const j of ['luber', 'ketuk', 'kontras']) h[j].forEach((x) => catat(j, x, di));
    }
    await ctx.close();
  }
}));

// unduhan awal dan waktu buka di HP lambat
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
const pg = await ctx.newPage();
await siapkan(pg, server.alamat, contoh('ielts-ac'));
const cdp = await ctx.newCDPSession(pg);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 95000 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
let bita = 0;
cdp.on('Network.loadingFinished', (e) => { bita += e.encodedDataLength; });
await pg.goto('about:blank');
const t0 = Date.now();
await pg.goto(server.alamat);
await pg.locator('main h1').waitFor();
const buka = Date.now() - t0;
await pg.waitForTimeout(1500);
await browser.close();
server.tutup();

const n = (j) => temuan[j].size;
console.log(`${jumlah} layar · meluber ${n('luber')} · ketuk kecil ${n('ketuk')} · kontras rendah ${n('kontras')} · galat ${n('galat')} · unduhan awal ${Math.round(bita / 1024)} KB · buka ${(buka / 1000).toFixed(1)} detik`);
if (!singkat) for (const [j, m] of Object.entries(temuan)) if (m.size) console.log(`${j}:\n${[...m].slice(0, 12).map(([a, d]) => `  ${a} — ${d[0]}${d.length > 1 ? ` (+${d.length - 1})` : ''}`).join('\n')}`);
