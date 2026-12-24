// Siapa yang boleh masuk ke SCORES, dan memasang firestore.rules ke Firebase. Butuh Firebase CLI yang sudah masuk (firebase login).
//   node alat/izin.mjs                     daftar email yang diizinkan
//   node alat/izin.mjs tambah <email…>     izinkan, lalu pasang aturannya
//   node alat/izin.mjs hapus <email…>      cabut izinnya, lalu pasang aturannya
//   node alat/izin.mjs pasang              pasang lagi setelah firestore.rules berubah
// Daftarnya di .claude/izin-email.json, tidak ikut Git karena repo ini publik.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AKAR, ada, baca } from './umum.mjs';

const BERKAS = '.claude/izin-email.json';
const TEMPAT = 'function daftarEmail() { return []; }';
const SAH = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/; // tanpa tanda kutip, supaya tidak bisa menyisipkan aturan

/** Isi firestore.rules dengan daftar emailnya. Melempar galat bila daftarnya kosong atau ada yang tidak sah. */
export function susunAturan(teks, email) {
  const rapi = [...new Set(email.map((e) => String(e).trim().toLowerCase()))];
  const salah = rapi.filter((e) => !SAH.test(e));
  if (salah.length) throw new Error(`bukan alamat email: ${salah.join(', ')}`);
  if (!rapi.length) throw new Error('daftar email kosong, semua orang akan ditolak');
  if (teks.split(TEMPAT).length !== 2) throw new Error(`firestore.rules harus memuat tepat satu "${TEMPAT}"`);
  return teks.replace(TEMPAT, () => `function daftarEmail() { return [${rapi.map((e) => `'${e}'`).join(', ')}]; }`);
}

async function pasang(email) {
  const { FIREBASE_CONFIG } = await import('../js/firebase-config.js');
  if (!FIREBASE_CONFIG) throw new Error('js/firebase-config.js masih kosong');
  const aturan = susunAturan(baca('firestore.rules'), email);
  const folder = mkdtempSync(join(tmpdir(), 'scores-izin-'));
  try {
    writeFileSync(join(folder, 'firestore.rules'), aturan, { mode: 0o600 });
    writeFileSync(join(folder, 'firebase.json'), JSON.stringify({ firestore: { database: '(default)', location: 'asia-southeast2', rules: 'firestore.rules' } }));
    const r = spawnSync('firebase', ['deploy', '--only', 'firestore:rules', '--project', FIREBASE_CONFIG.projectId, '--non-interactive'], { cwd: folder, encoding: 'utf8' });
    if (r.error || r.status) throw new Error(`Firebase menolak, daftar lama tetap berlaku.\n${r.error?.message || `${r.stdout}${r.stderr}`.trim().split('\n').slice(-12).join('\n')}`);
  } finally { rmSync(folder, { recursive: true, force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [perintah, ...isi] = process.argv.slice(2);
  const lama = ada(BERKAS) ? JSON.parse(baca(BERKAS)) : [];
  const rapi = isi.map((e) => e.trim().toLowerCase());
  const baru = { tambah: () => [...new Set([...lama, ...rapi])], hapus: () => lama.filter((e) => !rapi.includes(e)), pasang: () => lama }[perintah]?.();
  try {
    if (perintah && !baru) throw new Error('Pemakaian: node alat/izin.mjs [tambah <email…> | hapus <email…> | pasang]');
    if (['tambah', 'hapus'].includes(perintah) && !rapi.length) throw new Error('sebutkan emailnya');
    const asing = perintah === 'hapus' ? rapi.filter((e) => !lama.includes(e)) : [];
    if (asing.length) throw new Error(`tidak ada di daftar: ${asing.join(', ')}`);
    if (baru) {
      await pasang(baru);
      writeFileSync(join(AKAR, BERKAS), `${JSON.stringify(baru, null, 1)}\n`, { mode: 0o600 });
      console.log('Aturan terpasang di Firebase. Perubahannya bisa butuh satu menit.');
    }
    const kini = baru || lama;
    console.log(kini.length ? `Boleh masuk (${kini.length}):\n${kini.map((e) => `  ${e}`).join('\n')}` : 'Belum ada email yang diizinkan');
  } catch (e) { console.error(`BATAL: ${e.message}`); process.exit(1); }
}
