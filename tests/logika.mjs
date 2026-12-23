// Uji logika murni, tanpa browser. Setiap bagian ada di tests/logika/*.mjs.
import { readdirSync } from 'node:fs';
import { AKAR } from '../alat/umum.mjs';

let n = 0, gagal = 0;
const sama = (nama, dapat, mau) => { n++; const [a, b] = [dapat, mau].map((x) => JSON.stringify(x)); if (a !== b) { gagal++; console.log(`  ✗ ${nama}\n      dapat ${a?.slice(0, 240)}\n      mau   ${b?.slice(0, 240)}`); } };
const benar = (nama, x, info = '') => { n++; if (!x) { gagal++; console.log(`  ✗ ${nama} ${info}`); } };
for (const f of readdirSync(`${AKAR}/tests/logika`).filter((x) => x.endsWith('.mjs')).sort()) await (await import(`./logika/${f}`)).default({ sama, benar });
if (gagal) { console.log(`  ${gagal} dari ${n} gagal`); process.exit(1); }
console.log(`OK: ${n} uji logika`);
