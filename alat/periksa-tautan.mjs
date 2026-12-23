// Memeriksa tautan luar di dokumen, aplikasi, dan sumber soal (SPEC 4.10). Dijalankan tiap bulan oleh .github/workflows/tautan.yml.
//   node alat/periksa-tautan.mjs
// Hanya 404, 410, dan alamat yang tidak ditemukan yang dianggap mati. Situs yang menolak robot (401, 403, 429, 5xx) dicatat saja.
import { baca, berkasRepo } from './umum.mjs';

const tautan = new Map();
for (const f of berkasRepo().filter((x) => /^(SPEC\.md|js\/.*\.js|soal\/.*\.json)$/.test(x))) {
  for (const m of baca(f).matchAll(/https:\/\/[^\s"'`<>()\\|]+/g)) {
    const u = m[0].replace(/[.,;:]+$/, '');
    if (/gstatic\.com|googleapis\.com|w3\.org|[…$]/.test(u) || /^https:\/\/okiprakasa\.github\.io/.test(u)) continue;
    if (!tautan.has(u)) tautan.set(u, f);
  }
}
const mati = [], ragu = [];
const antre = [...tautan];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let x; (x = antre.pop());) {
    const [u, f] = x;
    try {
      const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(25e3), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      await r.body?.cancel();
      if ([404, 410].includes(r.status)) mati.push(`${u} (${r.status}, ${f})`);
      else if (!r.ok) ragu.push(`${u} (${r.status})`);
    } catch (e) { (e.cause?.code === 'ENOTFOUND' ? mati : ragu).push(`${u} (${e.cause?.code || e.name}, ${f})`); }
  }
}));
console.log(`${tautan.size} tautan: ${tautan.size - mati.length - ragu.length} baik, ${mati.length} mati, ${ragu.length} tidak bisa dipastikan`);
if (ragu.length) console.log(`Tidak bisa dipastikan:\n${ragu.map((x) => `  ${x}`).join('\n')}`);
if (mati.length) { console.log(`Mati:\n${mati.map((x) => `  ${x}`).join('\n')}`); process.exitCode = 1; }
