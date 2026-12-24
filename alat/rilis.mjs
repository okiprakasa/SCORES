// Rilis satu perintah: periksa batas, naikkan versi, tulis riwayat, uji, commit, push, dan pastikan tayang.
//   node alat/rilis.mjs [pilihan] <<'JSON'
//   { "naik": "patch", "ringkas": "Pewaktu Speaking tidak berhenti", "id": ["…"], "en": ["…"], "berkas": ["js/rekam.js"], "trailer": "Co-Authored-By: …" }
//   JSON
// naik: patch (perbaikan, tambahan soal), minor (fitur baru), major, atau "tidak" (tidak menyentuh aplikasi).
// berkas: setiap berkas atau folder yang ikut. Perubahan lain di folder kerja membatalkan rilis, karena mungkin milik sesi lain.
//   --coba             tampilkan rencananya, tanpa mengubah apa pun
//   --otomatis         putaran tanpa pemilik: batas di agen/batas.json berlaku (keluar 3 bila perlu izin)
//   --pr               kirim sebagai PR perbaikan/…, bukan ke main
//   --lanjut           commit sudah ada tetapi push atau penayangannya terputus: uji, push, dan pantau lagi
//   --batalkan <sha>   kembalikan satu commit yang sudah tayang, sebagai versi baru (tanpa JSON)
//   --izin-pemilik     fitur baru di masa beku; hanya bila pemilik memintanya di percakapan
//   --tanpa-tunggu     jangan menunggu GitHub Actions
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AKAR, POLA_VERSI, ada, baca, bandingVersi, cocokPola, gh, git, hariIni, masaBeku, versiDi } from './umum.mjs';

const SITUS = 'https://okiprakasa.github.io/SCORES/';
const APLIKASI = /^(js|css|soal|audio)\/|^[^/]+\.(html|js|webmanifest)$/;
const TERPANTAU = /^(js|css|soal|audio|alat|tests|agen|\.claude|\.github|\.githooks)\/|^[^/]+\.(html|js|webmanifest|md|rules|json)$/;
const berhenti = (pesan, kode = 1) => { console.error(`BATAL: ${pesan}`); process.exit(kode); };
const gitKeras = (...a) => { const r = spawnSync('git', a, { cwd: AKAR, encoding: 'utf8' }); if (r.status) throw new Error((r.stderr || r.stdout).trim().split('\n').slice(-12).join('\n')); return r.stdout.trim(); };
const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));

const arg = process.argv.slice(2);
const DIKENAL = ['--coba', '--otomatis', '--pr', '--lanjut', '--batalkan', '--izin-pemilik', '--tanpa-tunggu'];
const batalkan = arg.includes('--batalkan') ? arg[arg.indexOf('--batalkan') + 1] : null;
const asing = arg.find((a) => !DIKENAL.includes(a) && a !== batalkan);
if (asing) berhenti(`pilihan tidak dikenal: ${asing}`);
if (arg.includes('--batalkan') && !/^[0-9a-f]{7,40}$/.test(batalkan || '')) berhenti('--batalkan perlu nomor commit');
const pilih = (n) => arg.includes(`--${n}`);

// ---- keadaan repo
if (git('fetch', '-q', 'origin') === null) berhenti('GitHub tidak terjangkau');
const adaMain = git('rev-parse', '-q', '--verify', 'origin/main');
if (adaMain && git('merge-base', '--is-ancestor', 'origin/main', 'HEAD') === null) berhenti('folder ini tertinggal dari GitHub. Tarik dulu: git pull --rebase --autostash');
const lokal = adaMain ? git('log', '--format=%h %s', 'origin/main..HEAD').split('\n').filter(Boolean) : [];
if (lokal.length && !pilih('lanjut')) berhenti(`ada commit yang belum di-push:\n  ${lokal.join('\n  ')}\nBila memang milik rilis ini, pakai --lanjut`);

/** Berkas yang berubah: [{ x: status, f: jalur }]. */
const perubahan = () => (git('status', '--porcelain', '-z', '--no-renames', '-uall') || '').split('\0').filter(Boolean).map((b) => ({ x: b.slice(0, 2), f: b.slice(3) }));
const BATAS = JSON.parse((adaMain && git('show', 'origin/main:agen/batas.json')) || baca('agen/batas.json')); // dari GitHub, supaya tidak bisa dilonggarkan dalam rilis yang sama

async function kirim(judul) {
  const sha = git('rev-parse', 'HEAD');
  try { gitKeras('push', '-q', 'origin', 'HEAD:refs/heads/main'); } catch (e) { berhenti(`push ditolak, commit masih ada di folder ini. Perbaiki, lalu jalankan lagi dengan --lanjut.\n${e.message}`); }
  console.log(`Terkirim ke main: ${sha.slice(0, 7)} ${judul}`);
  if (pilih('tanpa-tunggu')) return;
  let id;
  for (let i = 0; i < 12 && !id; i++) { await tidur(5000); id = gh('run', 'list', '--workflow', 'uji.yml', '--commit', sha, '--json', 'databaseId', '--jq', '.[0].databaseId // empty'); }
  if (!id) { console.log('Proses GitHub Actions belum terlihat. Periksa: gh run list --limit 3'); process.exitCode = 4; return; }
  const jalan = spawnSync('gh', ['run', 'watch', id, '--exit-status', '--interval', '20'], { cwd: AKAR, stdio: 'ignore' });
  if (jalan.status) {
    const log = (gh('run', 'view', id, '--log-failed') || '').split('\n').slice(-25).map((b) => b.replace(/^[^\t]*\t[^\t]*\t\S+ /, '').slice(0, 220)).join('\n');
    console.log(`✗ GitHub Actions gagal (${id}), versi sebelumnya tetap tayang.\n${log}`);
    process.exitCode = 4;
    return;
  }
  const mau = ada('sw.js') && versiDi(baca('sw.js'), 'sw.js');
  if (!mau) { console.log('✓ GitHub Actions lolos. Belum ada aplikasi yang ditayangkan'); return; }
  if (/HTTP 404/.test(spawnSync('gh', ['api', 'repos/{owner}/{repo}/pages'], { cwd: AKAR, encoding: 'utf8' }).stderr || '')) {
    console.log(`✓ GitHub Actions lolos untuk v${mau}. Belum tayang: pemilik perlu memilih Settings › Pages › Source: GitHub Actions, lalu Actions › Uji › Run workflow`);
    return;
  }
  for (let i = 0; i < 10; i++) {
    const sw = await fetch(`${SITUS}sw.js?periksa=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''), () => '');
    if (versiDi(sw, 'sw.js') === mau) { console.log(`✓ Tayang: v${mau} di ${SITUS}`); return; }
    await tidur(6000);
  }
  console.log(`✗ GitHub Actions lolos, tetapi ${SITUS} belum menampilkan v${mau}. Pastikan Settings › Pages › Source: GitHub Actions`);
  process.exitCode = 4;
}
const uji = () => spawnSync(process.execPath, ['tests/uji.mjs'], { cwd: AKAR, encoding: 'utf8' });

if (pilih('lanjut')) {
  if (!lokal.length) berhenti('tidak ada commit yang menunggu di-push');
  if (perubahan().some((p) => p.x !== '??')) berhenti('masih ada perubahan yang belum di-commit');
  const u = uji();
  process.stdout.write(u.stdout);
  if (u.status) berhenti('uji gagal');
  await kirim(lokal[0]);
  process.exit();
}

// ---- isi rilis
let isi;
if (batalkan) {
  if (perubahan().some((p) => p.x !== '??')) berhenti('masih ada perubahan yang belum di-commit');
  const judul = git('log', '-1', '--format=%s', batalkan) ?? berhenti(`commit ${batalkan} tidak ada`);
  isi = { naik: 'patch', ringkas: `Batalkan "${judul}"`, id: ['Mengembalikan perubahan terakhir yang bermasalah.'], en: ['Reverted the last change, which caused a problem.'] };
  if (pilih('coba')) { console.log(`Percobaan: membatalkan ${batalkan} ${judul}`); process.exit(0); }
  spawnSync('git', ['revert', '--no-commit', batalkan], { cwd: AKAR });
  for (const f of ['js/riwayat.js', 'agen/TEMUAN.md', 'agen/PELAJARAN.md']) if (git('cat-file', '-e', `HEAD:${f}`) !== null) git('checkout', 'HEAD', '--', f); // catatan tetap utuh
  const bentrok = git('diff', '--name-only', '--diff-filter=U');
  if (bentrok) { git('reset', '-q', '--merge', 'HEAD'); berhenti(`perubahan sesudahnya menyentuh tempat yang sama, batalkan dengan tangan: ${bentrok.replaceAll('\n', ', ')}`); }
  for (const f of Object.keys(POLA_VERSI)) { // nomor versi tidak ikut mundur
    const kini = git('show', `HEAD:${f}`);
    if (kini && ada(f)) writeFileSync(join(AKAR, f), baca(f).replace(POLA_VERSI[f], (_, x, __, z) => x + versiDi(kini, f) + z));
  }
  git('reset', '-q');
  isi.berkas = perubahan().filter((p) => p.x !== '??').map((p) => p.f);
  if (!APLIKASI.test(isi.berkas.join('\n')) && !isi.berkas.some((f) => APLIKASI.test(f))) isi.naik = 'tidak';
} else {
  try { isi = JSON.parse(readFileSync(0, 'utf8')); } catch (e) { berhenti(`isi rilis tidak terbaca sebagai JSON (${e.message})`); }
}
if (typeof isi.ringkas !== 'string' || !isi.ringkas.trim() || isi.ringkas.includes('\n')) berhenti('"ringkas" harus satu baris');
if (!Array.isArray(isi.berkas) || !isi.berkas.length) berhenti('"berkas" harus menyebut berkas yang ikut dirilis');
const ikut = (f) => isi.berkas.some((b) => f === b || f.startsWith(`${b.replace(/\/$/, '')}/`));
const semua = perubahan();
const milik = semua.filter((p) => ikut(p.f)).map((p) => p.f);
const lain = semua.filter((p) => !ikut(p.f) && (p.x !== '??' || TERPANTAU.test(p.f))).map((p) => p.f);
if (!milik.length) berhenti('tidak ada perubahan pada berkas yang disebut');
if (lain.length) berhenti(`ada perubahan lain yang tidak disebut, mungkin milik sesi lain:\n  ${lain.slice(0, 15).join('\n  ')}\nTambahkan ke "berkas" bila memang milik rilis ini, atau kerjakan di git worktree terpisah`);

// ---- batas
const naik = isi.naik ?? 'patch';
const kenaAplikasi = milik.some((f) => APLIKASI.test(f)) && ada('js/app.js');
if (kenaAplikasi && naik === 'tidak') berhenti('berkas aplikasi berubah, jadi versi harus naik. Tanpa itu HP pengguna tetap memakai versi lama');
if (!kenaAplikasi && naik !== 'tidak') berhenti('berkas aplikasi tidak berubah (atau js/app.js belum ada). Pakai "naik": "tidak"');
if (masaBeku(BATAS) && !['patch', 'tidak'].includes(naik) && !pilih('izin-pemilik')) berhenti(`masa beku sejak ${BATAS.beku.mulai}: hanya perbaikan dan tambahan soal`, 3);
if (pilih('otomatis')) {
  const alasan = [];
  const dasar = adaMain ? 'origin/main' : git('hash-object', '-t', 'tree', '/dev/null');
  git('add', '-N', '--', ...milik);
  const stat = git('diff', '--numstat', dasar, '--', ...milik).split('\n').filter(Boolean).map((b) => b.split('\t'));
  const kena = milik.filter((f) => cocokPola(f, BATAS.perluIzin));
  if (kena.length) alasan.push(`berkas yang perlu izin: ${kena.join(', ')}`);
  const diff = git('diff', '-U0', dasar, '--', ...milik).split('\n').filter((b) => /^[+-](?![+-])/.test(b));
  for (const p of BATAS.polaIzin) if (diff.some((b) => b.includes(p))) alasan.push(`perubahan menyentuh "${p}"`);
  const ujiBerkurang = stat.filter(([, hapus, f]) => f.startsWith('tests/') && +hapus > 0).map(([, , f]) => f);
  if (ujiBerkurang.length) alasan.push(`baris uji yang sudah ada diubah atau dihapus: ${ujiBerkurang.join(', ')}`);
  const kode = stat.filter(([, , f]) => !/^(soal|agen)\//.test(f));
  const baris = kode.reduce((a, [t, h]) => a + (+t || 0) + (+h || 0), 0);
  if (kode.length > BATAS.maksBerkas || baris > BATAS.maksBaris) alasan.push(`terlalu besar untuk rilis otomatis: ${kode.length} berkas, ${baris} baris (batas ${BATAS.maksBerkas} dan ${BATAS.maksBaris})`);
  if (!['patch', 'tidak'].includes(naik) && !BATAS.fiturBaru) alasan.push('fitur baru');
  if (alasan.length && !pilih('pr')) { git('reset', '-q'); berhenti(`perlu izin pemilik. Kirim dengan --otomatis --pr.\n  - ${alasan.join('\n  - ')}`, 3); }
  if (alasan.length) isi.alasan = alasan;
}

// ---- versi dan riwayat, disiapkan dulu supaya tidak ada berkas yang berubah sebagian
const tulis = {};
let baru = null;
if (kenaAplikasi) {
  for (const b of ['id', 'en']) if (!Array.isArray(isi[b]) || !isi[b].length || isi[b].some((t) => typeof t !== 'string' || !t.trim())) berhenti(`"${b}" harus berisi paling sedikit satu kalimat untuk pengguna`);
  if (isi.id.length !== isi.en.length) berhenti(`jumlah poin berbeda: id ${isi.id.length}, en ${isi.en.length}`);
  const lama = versiDi(baca('js/app.js'), 'js/app.js');
  if (!lama || versiDi(ada('sw.js') ? baca('sw.js') : '', 'sw.js') !== lama) berhenti('APP_VERSION (js/app.js) dan VERSION (sw.js) belum sama');
  const commit = versiDi(git('show', 'HEAD:js/app.js'), 'js/app.js');
  if (commit && commit !== lama) berhenti(`versi sudah diubah dengan tangan dari ${commit} ke ${lama}. Kembalikan, biarkan skrip ini yang menaikkannya`);
  const [a, b, c] = lama.split('.').map(Number);
  baru = commit ? { patch: `${a}.${b}.${c + 1}`, minor: `${a}.${b + 1}.0`, major: `${a + 1}.0.0` }[naik] ?? naik : lama; // rilis pertama memakai versi yang sudah tertulis
  if (!/^\d+\.\d+\.\d+$/.test(baru) || (commit && bandingVersi(baru, lama) <= 0)) berhenti(`"naik" tidak dikenal atau tidak lebih baru dari ${lama}: ${naik}`);
  for (const f of Object.keys(POLA_VERSI)) tulis[f] = baca(f).replace(POLA_VERSI[f], (_, x, __, z) => x + baru + z);
  const awal = 'export const RIWAYAT = [\n';
  if (!ada('js/riwayat.js') || baca('js/riwayat.js').split(awal).length !== 2) berhenti(`js/riwayat.js harus memuat baris "${awal.trim()}"`);
  const poin = (d) => `[${d.map((t) => JSON.stringify(t.trim())).join(', ')}]`;
  tulis['js/riwayat.js'] = baca('js/riwayat.js').replace(awal, () => `${awal}  { v: '${baru}', tgl: '${hariIni()}', id: ${poin(isi.id)}, en: ${poin(isi.en)} },\n`);
}
const judul = baru ? `v${baru}: ${isi.ringkas.trim()}` : isi.ringkas.trim();
const berkas = [...new Set([...milik, ...Object.keys(tulis)])];
if (pilih('coba')) { git('reset', '-q'); console.log(`Percobaan: ${judul}\n${pilih('pr') ? 'PR' : 'main'}, ${berkas.length} berkas: ${berkas.join(', ')}`); process.exit(0); }

const asli = Object.fromEntries(Object.keys(tulis).map((f) => [f, baca(f)]));
const pulihkan = () => { for (const [f, t] of Object.entries(asli)) writeFileSync(join(AKAR, f), t); git('reset', '-q'); };
for (const [f, t] of Object.entries(tulis)) writeFileSync(join(AKAR, f), t);
const u = uji();
process.stdout.write(u.stdout || u.stderr);
if (u.status) { pulihkan(); berhenti('uji gagal, versi dikembalikan. Perbaiki lalu jalankan lagi'); }

try {
  const asal = git('rev-parse', '--abbrev-ref', 'HEAD');
  const cabang = `perbaikan/${hariIni()}-${isi.ringkas.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  if (pilih('pr')) gitKeras('switch', '-q', '-c', cabang);
  gitKeras('add', '--', ...berkas);
  gitKeras('commit', '-q', '-m', judul, ...(isi.trailer ? ['-m', isi.trailer] : []));
  if (!pilih('pr')) await kirim(judul);
  else {
    gitKeras('push', '-q', '-u', 'origin', cabang);
    const tubuh = [isi.id?.map((t) => `- ${t}`).join('\n'), isi.alasan && `**Perlu izin karena:**\n${isi.alasan.map((x) => `- ${x}`).join('\n')}`, isi.catatanPr].filter(Boolean).join('\n\n');
    const url = gh('pr', 'create', '--base', 'main', '--head', cabang, '--title', judul, '--body', tubuh || judul);
    console.log(url ? `PR menunggu persetujuan: ${url}` : `Branch ${cabang} terkirim, tetapi PR gagal dibuat. Jalankan: gh pr create`);
    if (asal !== 'HEAD') gitKeras('switch', '-q', asal);
  }
} catch (e) { berhenti(e.message); }
