// Pemakaian token sesi Claude Code di proyek ini, supaya penghematan berdasar angka, bukan perkiraan.
//   node alat/biaya.mjs        sepuluh sesi terakhir dan keluaran alat yang paling besar
//   node alat/biaya.mjs 3      tiga sesi terakhir
// Hanya membaca catatan di komputer ini (~/.claude/projects). Tidak ada yang dikirim atau disimpan.
// "Setara" menyamakan harga: token masuk = 1, tulis cache = 1,25, baca cache = 0,1, keluar = 5.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { AKAR } from './umum.mjs';

const INDUK = join(homedir(), '.claude/projects');
const siput = AKAR.replace(/[^a-zA-Z0-9]/g, '-');
if (!existsSync(join(INDUK, siput))) { console.log('Belum ada catatan sesi untuk folder ini'); process.exit(0); }
const banyak = Number(process.argv[2]) || 10;
const ribu = (n) => `${Math.round(n / 1000).toLocaleString('id-ID')} rb`;

const sesi = readdirSync(join(INDUK, siput)).filter((f) => f.endsWith('.jsonl')).map((f) => join(INDUK, siput, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs).slice(0, banyak);
const besar = new Map();
const dihitung = new Set(); // satu hasil alat bisa tercatat beberapa kali
/** Gambar dihitung dari luasnya (lebar × tinggi / 750), bukan dari panjang berkasnya. Selain PNG: angka tengah. */
const tokenGambar = (data = '') => { const b = Buffer.from(data.slice(0, 64), 'base64'); return b.length > 24 && b.readUInt32BE(0) === 0x89504e47 ? b.readUInt32BE(16) * b.readUInt32BE(20) / 750 : 1500; };
const tokenHasil = (isi) => (Array.isArray(isi) ? isi : [isi ?? '']).reduce((n, x) => n + (x?.type === 'image' ? tokenGambar(x.source?.data) : JSON.stringify(x).length / 4), 0);
for (const utama of sesi) {
  const anak = join(utama.replace(/\.jsonl$/, ''), 'subagents');
  const berkas = [utama, ...(existsSync(anak) ? readdirSync(anak).filter((f) => f.endsWith('.jsonl')).map((f) => join(anak, f)) : [])];
  const j = { masuk: 0, tulis: 0, baca: 0, keluar: 0, agen: 0 };
  let giliran = 0;
  for (const f of berkas) {
    const lihat = new Map();
    const alat = new Map();
    for (const b of readFileSync(f, 'utf8').split('\n')) {
      let d; try { d = JSON.parse(b); } catch { continue; }
      const m = d.message;
      if (d.type === 'assistant' && m?.usage) lihat.set(m.id, m.usage); // satu jawaban bisa tercatat beberapa baris
      if (!Array.isArray(m?.content)) continue;
      for (const c of m.content) {
        if (c.type === 'tool_use') alat.set(c.id, `${c.name} ${String(c.input?.command || c.input?.file_path || c.input?.skill || c.input?.subagent_type || '').replace(AKAR, '.').replace(/\s+/g, ' ').slice(0, 70)}`);
        if (c.type === 'tool_result' && !dihitung.has(c.tool_use_id)) { dihitung.add(c.tool_use_id); const n = tokenHasil(c.content); const k = alat.get(c.tool_use_id) || '?'; const x = besar.get(k) || { n: 0, kali: 0 }; besar.set(k, { n: x.n + n, kali: x.kali + 1 }); }
      }
    }
    if (f === utama) giliran = lihat.size;
    for (const u of lihat.values()) {
      const [a, t, r, k] = [u.input_tokens, u.cache_creation_input_tokens, u.cache_read_input_tokens, u.output_tokens].map((x) => x || 0);
      j.masuk += a; j.tulis += t; j.baca += r; j.keluar += k;
      if (f !== utama) j.agen += a + 1.25 * t + 0.1 * r + 5 * k;
    }
  }
  const setara = j.masuk + 1.25 * j.tulis + 0.1 * j.baca + 5 * j.keluar;
  console.log(`${new Date(statSync(utama).mtimeMs).toISOString().slice(0, 10)} ${giliran} giliran · setara ${ribu(setara)} (keluar ${ribu(j.keluar)}, tulis cache ${ribu(j.tulis)}, baca cache ${ribu(j.baca)}${j.agen ? `, subagen ${Math.round(100 * j.agen / setara)}%` : ''})`);
}
console.log('Keluaran alat terbesar (perkiraan token):');
for (const [k, x] of [...besar].sort((a, b) => b[1].n - a[1].n).slice(0, 10)) console.log(`  ${ribu(x.n)} · ${x.kali}× · ${k}`);
