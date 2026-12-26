// Uji untuk alat kerja: larangan, soal, uji buta, hook, pre-push, dan rilis. Rilis dicoba di repo tiruan di folder sementara.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { susunAturan } from '../alat/izin.mjs';
import { AKAR, berkasRepo } from '../alat/umum.mjs';
import { periksa } from './cek-larangan.mjs';
import { periksaPaketKata } from './bentuk-kata.mjs';
import { periksaPaket, sidikSoal } from './cek-soal.mjs';

let gagal = 0, jumlah = 0;
const uji = (nama, benar, info = '') => { jumlah++; if (!benar) { gagal++; console.log(`  ✗ ${nama}${info ? `\n      ${String(info).trim().split('\n').slice(0, 8).join('\n      ')}` : ''}`); } };

// ---- larangan
for (const [nama, f, isi] of [
  ['clear()', 'js/a.js', 'localStorage.clear()'],
  ['kunci tanpa awalan', 'js/a.js', "localStorage.setItem('bahasa', 'id')"],
  ['kunci lewat properti', 'js/a.js', 'localStorage.bahasa = 1'],
  ['basis data lain', 'js/a.js', "indexedDB.open('smarts', 1)"],
  ['cache lain', 'sw.js', "caches.open('smarts-v1')"],
  ['hapus cache tanpa periksa', 'sw.js', 'for (const k of await caches.keys()) caches.delete(k)'],
  ['pustaka luar', 'js/a.js', "import x from 'https://cdn.jsdelivr.net/npm/x'"],
  ['skrip luar', 'index.html', '<script src="https://unpkg.com/x"></script>'],
  ['innerHTML dari variabel', 'js/a.js', 'el.innerHTML = nama;'],
  ['innerHTML dengan data mentah', 'js/a.js', 'el.innerHTML = `<b>${nama}</b>`;'],
  ['innerHTML sebagian mentah', 'js/a.js', 'el.innerHTML = `<b>${esc(a)}</b>${daftar.map((x) => `<i>${x}</i>`)}`;'],
  ['if tes tersebar', 'js/a.js', "if (tes === 'ibt') x()"],
  ['jam di logika murni', 'js/rencana.js', 'const kini = new Date();'],
  ['rekaman di sinkron', 'js/sync.js', "const STORE = ['tulisan', 'rekaman'];"],
  ['kunci rahasia', 'PLAN.md', `ghp_${'a'.repeat(36)}`],
  ['email pribadi', 'SPEC.md', 'hubungi seseorang@gmail.com'],
  ['format rekaman', 'js/rekam.js', 'new MediaRecorder(aliran)'],
  ['append bawaan', 'js/fitur-a.js', "isi.append(ada && h('p', {}))"],
]) uji(`larangan menangkap: ${nama}`, periksa(f, isi).length > 0);
for (const [nama, f, isi] of [
  ['kunci berawalan', 'js/a.js', "localStorage.setItem('scores.bahasa', 'id')"],
  ['komentar', 'js/a.js', '// jangan pakai localStorage.clear()'],
  ['templat lolos esc', 'js/a.js', "el.innerHTML = `<b>${esc(nama)}</b>${t('a.b')}`;"],
  ['html``', 'js/a.js', 'el.innerHTML = html`<b>${nama}</b>`;'],
  ['pengecualian beralasan', 'js/a.js', 'el.innerHTML = svg; // larangan-ok: dari berkas sendiri'],
  ['Firebase', 'js/a.js', "import('https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js')"],
  ['tes di format-tes.js', 'js/format-tes.js', "if (tes === 'ibt') x()"],
]) uji(`larangan membiarkan: ${nama}`, periksa(f, isi).length === 0, periksa(f, isi).join('\n'));

// ---- soal
const paket = () => ({
  skema: 1, id: 'ibt-r-900', tes: ['ibt'], bagian: 'reading', judul: 'Contoh', tingkat: 2, menit: 5, status: 'draf',
  kelompok: [{ id: 'a', petunjuk: 'Write ONE WORD.' }],
  teks: [{ p: 'A', isi: 'The library opens at nine.\nMembers may borrow four books.' }],
  soal: [
    { id: 1, jenis: 'pilihan', tanya: 'When does it open?', pilihan: ['Eight', 'Nine', 'Ten'], jawab: ['Nine'], bukti: { p: 'A', kutip: 'opens at nine' }, bahas: { id: 'x', en: 'x' } },
    { id: 2, jenis: 'isian', kelompok: 'a', tanya: 'Borrow ___ books', batasKata: 1, jawab: ['four', '4'], bukti: { p: 'A', kutip: 'borrow four books' }, bahas: { id: 'x', en: 'x' } },
  ],
});
const J = 'ibt/reading/ibt-r-900.json';
const rusak = (nama, ubah) => { const p = paket(); ubah(p); uji(`cek-soal menangkap: ${nama}`, periksaPaket(J, p).length > 0); };
uji('cek-soal menerima paket yang benar', !periksaPaket(J, paket()).length, periksaPaket(J, paket()).join('\n'));
rusak('kunci tidak ada di pilihan', (p) => { p.soal[0].jawab = ['Seven']; });
rusak('kutipan bukti tidak ada di teks', (p) => { p.soal[0].bukti.kutip = 'opens at ten'; });
rusak('id ganda', (p) => { p.soal[1].id = 1; });
rusak('pembahasan satu bahasa', (p) => { p.soal[0].bahas.en = ''; });
rusak('isian melebihi batas kata', (p) => { p.soal[1].jawab = ['four books']; });
rusak('isian tidak ada di teks', (p) => { p.soal[1].jawab = ['five']; });
rusak('isian tanpa tempat kosong', (p) => { p.soal[1].tanya = 'Borrow books'; });
rusak('kelompok tidak ada', (p) => { p.soal[1].kelompok = 'z'; });
rusak('Complete the Words salah garis bawah', (p) => { p.teks = [{ p: '1', jenis: 'lengkapi', isi: 'x {1}' }]; p.kelompok = []; p.soal = [{ id: 1, jenis: 'lengkapi', p: '1', tanya: 'set___', awal: 'set', jawab: ['settled'], bahas: { id: 'x', en: 'x' } }]; });
const kata = (n = 20) => ({ skema: 1, id: 'k-1', judul: { id: 'x', en: 'x' }, tes: ['ibt'], tingkat: 2, status: 'draf', kata: Array.from({ length: n }, (_, i) => ({ k: `wor${'abcdefghijklmnopqrst'[i % 20]}d`, jenis: 'n', ipa: '/x/', arti: 'x', contoh: `A wor${'abcdefghijklmnopqrst'[i % 20]}d here.`, pasangan: [`good wor${'abcdefghijklmnopqrst'[i % 20]}d`, `wor${'abcdefghijklmnopqrst'[i % 20]}d list`] })) });
uji('paket kata yang benar diterima', !periksaPaketKata('k-1.json', kata()).length, periksaPaketKata('k-1.json', kata()).join('\n'));
for (const [nama, ubah] of [['kata ganda', (p) => { p.kata[1] = p.kata[0]; }], ['contoh tanpa katanya', (p) => { p.kata[0].contoh = 'Nothing here.'; }], ['pasangan kurang', (p) => { p.kata[0].pasangan = ['good worad']; }]]) { const p = kata(); ubah(p); uji(`cek-soal menangkap: ${nama}`, periksaPaketKata('k-1.json', p).length > 0); }
rusak('tayang tanpa uji buta', (p) => { p.status = 'tayang'; });
rusak('soal berubah setelah uji buta', (p) => { p.status = 'tayang'; p.tinjau = { oleh: 'x', tanggal: 'x', cocok: true, sidik: sidikSoal(p) }; p.soal[0].jawab = ['Ten']; });
rusak('listening tayang tanpa didengar', (p) => { p.bagian = 'listening'; p.status = 'tayang'; p.tinjau = { oleh: 'x', tanggal: 'x', cocok: true, sidik: sidikSoal(p) }; });

// ---- hook penjaga
const penjaga = (masuk) => spawnSync(process.execPath, ['.claude/hooks/penjaga.mjs'], { cwd: AKAR, input: JSON.stringify({ cwd: AKAR, ...masuk }), env: { ...process.env, CLAUDE_PROJECT_DIR: AKAR } }).status;
const bash = (command) => penjaga({ tool_name: 'Bash', tool_input: { command } });
for (const c of ['git push --force', 'git push -f origin main', 'cd x && git push origin +main', 'git commit --no-verify -m a', 'git commit -am "x"', 'git add -A', 'git add .', 'git reset --hard HEAD~1', 'git -C x clean -fd', 'git checkout -- .', 'git config core.hooksPath /dev/null', 'git config --unset core.hooksPath']) uji(`penjaga menolak: ${c}`, bash(c) === 2);
for (const c of ['git push origin HEAD:main', 'git add js/a.js .claude/x', 'git commit -m "jangan git push --force"', "node alat/rilis.mjs <<'JSON'\ngit add -A\nJSON", 'git checkout main', 'git reset -q', 'ls -la', 'git config core.hooksPath .githooks', 'git config core.hooksPath']) uji(`penjaga membiarkan: ${c}`, bash(c) === 0);
uji('penjaga menolak mengubah SMARTS', penjaga({ tool_name: 'Edit', tool_input: { file_path: join(dirname(AKAR), 'SMARTS/js/app.js') } }) === 2);
uji('penjaga mengenali folder SMARTS dengan huruf lain', penjaga({ tool_name: 'Edit', tool_input: { file_path: join(dirname(AKAR), 'Smarts/js/app.js') } }) === 2);
uji('penguji buta tidak bisa membuka soal', penjaga({ tool_name: 'Read', agent_type: 'penguji-buta', tool_input: { file_path: join(AKAR, 'soal/ibt/reading/x.json') } }) === 2);
uji('penguji buta tidak bisa keluar lewat ..', penjaga({ tool_name: 'Read', agent_type: 'penguji-buta', tool_input: { file_path: `${AKAR}/.buta/../soal/daftar.json` } }) === 2);
uji('penguji buta bisa membaca .buta', penjaga({ tool_name: 'Read', agent_type: 'penguji-buta', tool_input: { file_path: join(AKAR, '.buta/x.json') } }) === 0);

// ---- daftar email yang diizinkan
const ATURAN = readFileSync(join(AKAR, 'firestore.rules'), 'utf8');
const gagalSusun = (...a) => { try { susunAturan(...a); return false; } catch { return true; } };
uji('daftar email di repo kosong', /function daftarEmail\(\) \{ return \[\]; \}/.test(ATURAN));
uji('email masuk ke aturan, huruf kecil dan tanpa ganda', susunAturan(ATURAN, ['Oki@Example.com', 'oki@example.com', 'istri@example.com']).includes("return ['oki@example.com', 'istri@example.com'];"));
uji('daftar kosong ditolak', gagalSusun(ATURAN, []));
uji('email yang menyisipkan aturan ditolak', gagalSusun(ATURAN, ["a@example.com'] || true || ['"]) && gagalSusun(ATURAN, ['bukan email']));
uji('aturan tanpa tempat daftar ditolak', gagalSusun('service x {}', ['oki@example.com']));
uji('daftar email tidak ikut Git', spawnSync('git', ['check-ignore', '-q', '.claude/izin-email.json'], { cwd: AKAR }).status === 0);

// ---- repo tiruan
const T = mkdtempSync(join(tmpdir(), 'scores-alat-'));
const R = join(T, 'kerja');
const env = { ...process.env, SCORES_UJI_ALAT: '1', SCORES_HARI_INI: '2027-01-05', CI: '', GIT_CONFIG_GLOBAL: join(T, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1' };
const jalan = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { cwd: R, env: { ...env, ...o.env }, input: o.input, encoding: 'utf8' }); return { kode: r.status, teks: `${r.stdout}${r.stderr}` }; };
const g = (...a) => jalan('git', a).teks.trim();
const tulis = (f, s) => { mkdirSync(dirname(join(R, f)), { recursive: true }); writeFileSync(join(R, f), s); };
const isi = (f) => readFileSync(join(R, f), 'utf8');
const rilis = (data, a = [], e = {}) => jalan(process.execPath, ['alat/rilis.mjs', '--tanpa-tunggu', ...a], { input: JSON.stringify(data), env: e });
try {
  writeFileSync(env.GIT_CONFIG_GLOBAL, '[user]\n\tname = uji\n\temail = uji@example.com\n[init]\n\tdefaultBranch = main\n');
  mkdirSync(R);
  for (const f of berkasRepo().filter((x) => /^(alat|tests|agen|\.claude|\.githooks)\/|\.md$|^\.gitignore$|^js\/(?:util|nilai|format-tes)\.js$/.test(x) && !['tests/e2e.mjs', 'tests/logika.mjs'].includes(x))) cpSync(join(AKAR, f), join(R, f));
  // aplikasi terkecil yang memenuhi cek-modul
  tulis('js/app.js', "import { t } from './teks.js';\nexport const APP_VERSION = '0.1.0';\nexport const judul = () => t('judul');\n");
  tulis('js/teks.js', "import id from './teks-id.js';\nimport en from './teks-en.js';\nexport const t = (k, b = 'id') => (b === 'id' ? id : en)[k];\n");
  tulis('js/teks-id.js', "export default { judul: 'Hari Ini' };\n");
  tulis('js/teks-en.js', "export default { judul: 'Today' };\n");
  tulis('js/riwayat.js', 'export const RIWAYAT = [\n];\n');
  tulis('sw.js', "const VERSION = 'v0.1.0';\nconst ASSETS = ['./js/app.js', './js/teks.js', './js/teks-id.js', './js/teks-en.js', './js/riwayat.js'];\nexport { VERSION, ASSETS };\n");
  tulis('tests/e2e.mjs', "console.log('OK');\n"); tulis('tests/logika.mjs', "console.log('OK');\n");
  if (existsSync(join(AKAR, 'tests/node_modules'))) symlinkSync(join(AKAR, 'tests/node_modules'), join(R, 'tests/node_modules'));
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', join(T, 'pusat.git')], { env });
  g('init', '-q'); g('remote', 'add', 'origin', join(T, 'pusat.git')); g('config', 'core.hooksPath', '.githooks');
  g('add', '-A'); g('commit', '-q', '-m', 'awal');
  const dorong = jalan('git', ['push', '-q', 'origin', 'main']);
  uji('pre-push menguji dulu lalu mengizinkan', dorong.kode === 0 && /Semua lolos/.test(dorong.teks), dorong.teks);
  g('fetch', '-q'); g('branch', '-q', '-u', 'origin/main');

  // status: butir yang menunggu pemilik bukan tahap berjalan
  const rencanaAsli = isi('PLAN.md');
  const status = () => jalan(process.execPath, ['alat/status.mjs']).teks;
  tulis('PLAN.md', '# R\n\n## Menunggu pemilik\n\n- [ ] **Coba di HP.** Buka halaman uji.\n- [x] **Tayangkan.** Selesai.\n\n## Tahap 1: Dasar\n\n- [x] Satu\n- [ ] Dua. *(Menunggu pemakaian.)*\n');
  let s = status();
  uji('status menyebut yang menunggu pemilik', /Menunggu pemilik \(1\): Coba di HP$/m.test(s) && /Semua tahap di PLAN\.md selesai/.test(s), s);
  tulis('PLAN.md', isi('PLAN.md').replace('- [x] Satu', '- [ ] Satu'));
  s = status();
  uji('status menyebut tahap yang berjalan', /Tahap berjalan: Tahap 1: Dasar \(0\/1\)\. Berikutnya: Satu/.test(s), s);
  tulis('PLAN.md', rencanaAsli);

  // pre-push menolak yang tidak lolos uji
  tulis('js/app.js', isi('js/app.js').replace('./teks.js', './tidak-ada.js'));
  g('commit', '-q', '-am', 'rusak');
  uji('pre-push menolak commit yang rusak', jalan('git', ['push', '-q', 'origin', 'main']).kode !== 0);
  g('reset', '-q', '--hard', 'origin/main');

  // pre-commit menolak kunci rahasia
  tulis('js/kunci.js', `export const k = 'sk_live_${randomBytes(24).toString('hex')}';\n`);
  g('add', 'js/kunci.js');
  for (const [tempat, actions] of [['komputer', ''], ['GitHub Actions', 'true']]) { // log Actions bisa dibaca siapa saja, jadi lokasinya disembunyikan di sana
    const k = jalan('git', ['commit', '-q', '-m', 'kunci'], { env: { GITHUB_ACTIONS: actions } });
    uji(`pre-commit menolak kunci rahasia tanpa menampilkannya: ${tempat}`, k.kode !== 0 && /1 rahasia ditemukan/.test(k.teks) && /js\/kunci\.js:1/.test(k.teks) === !actions && !/sk_live_/.test(k.teks), k.teks);
  }
  g('reset', '-q', '--hard', 'origin/main');

  // rilis biasa
  const dasar = { naik: 'patch', ringkas: 'Judul lebih jelas', id: ['Judul lebih jelas.'], en: ['Clearer title.'], berkas: ['js/teks-id.js'] };
  tulis('js/teks-id.js', "export default { judul: 'Hari ini' };\n");
  let r = rilis({ ...dasar, naik: 'tidak' });
  uji('rilis menolak aplikasi tanpa naik versi', r.kode === 1 && /versi harus naik/.test(r.teks), r.teks);
  tulis('js/lain.js', '// milik sesi lain\n');
  r = rilis(dasar);
  uji('rilis menolak perubahan milik sesi lain', r.kode === 1 && /js\/lain\.js/.test(r.teks), r.teks);
  rmSync(join(R, 'js/lain.js'));
  r = rilis(dasar, ['--otomatis']);
  uji('rilis otomatis berhasil', r.kode === 0 && g('log', '-1', '--format=%s', 'origin/main') === 'v0.1.1: Judul lebih jelas', r.teks);
  uji('versi dan riwayat naik bersama', /'0\.1\.1'/.test(isi('js/app.js')) && /'v0\.1\.1'/.test(isi('sw.js')) && /v: '0\.1\.1'.+Clearer title/.test(isi('js/riwayat.js')) && !g('status', '--porcelain'));

  // uji gagal: tidak ada yang tertinggal
  tulis('js/teks-id.js', "export default { judul: 'Hari ini', baru: 'x' };\n");
  r = rilis(dasar);
  uji('rilis berhenti bila uji gagal, versi kembali', r.kode === 1 && /baru/.test(r.teks) && /'0\.1\.1'/.test(isi('js/app.js')) && g('rev-list', '--count', 'origin/main..HEAD') === '0', r.teks);
  g('checkout', '--', 'js/teks-id.js');

  // batas putaran otomatis
  for (const [nama, f, ubah] of [
    ['berkas yang perlu izin', 'agen/batas.json', (s) => s.replace(/"maksBaris": \d+/, '"maksBaris": 99999')],
    ['uji yang dilonggarkan', 'tests/cek-modul.mjs', (s) => s.replace('process.exit(1)', 'process.exit(0)')],
    ['perubahan terlalu besar', 'js/teks-id.js', (s) => `${s}${'// x\n'.repeat(3000)}`],
    ['pengecualian larangan', 'js/teks-id.js', (s) => `${s}// larangan-ok: x\n`],
  ]) {
    const asli = isi(f);
    tulis(f, ubah(asli));
    r = rilis({ ...dasar, naik: f.startsWith('js/') ? 'patch' : 'tidak', berkas: [f] }, ['--otomatis']);
    uji(`rilis otomatis menolak: ${nama}`, r.kode === 3, r.teks);
    tulis(f, asli);
  }
  tulis('js/teks-id.js', "export default { judul: 'Hari Ini' };\n");
  r = rilis({ ...dasar, naik: 'minor' }, [], { SCORES_HARI_INI: '2027-03-01' });
  uji('masa beku menolak fitur baru', r.kode === 3 && /masa beku/.test(r.teks), r.teks);
  r = rilis(dasar, [], { SCORES_HARI_INI: '2027-03-01' });
  uji('masa beku mengizinkan perbaikan', r.kode === 0, r.teks);

  // pembatalan
  r = jalan(process.execPath, ['alat/rilis.mjs', '--tanpa-tunggu', '--batalkan', g('rev-parse', 'HEAD')]);
  uji('batalkan mengembalikan isi dengan versi baru', r.kode === 0 && /'Hari ini'/.test(isi('js/teks-id.js')) && /'0\.1\.3'/.test(isi('js/app.js')) && /0\.1\.2/.test(isi('js/riwayat.js')) && /0\.1\.3/.test(isi('js/riwayat.js')), r.teks);

  // folder tertinggal
  g('reset', '-q', '--hard', 'HEAD~1');
  r = rilis(dasar);
  uji('rilis menolak folder yang tertinggal', r.kode === 1 && /tertinggal/.test(r.teks), r.teks);
  g('reset', '-q', '--hard', 'origin/main');

  // PR: main tidak berubah (gh tidak ada di repo tiruan, jadi hanya branch yang diperiksa)
  tulis('js/teks-id.js', "export default { judul: 'Beranda' };\n");
  const main = g('rev-parse', 'origin/main');
  r = rilis({ ...dasar, naik: 'minor' }, ['--otomatis', '--pr'], { PATH: `${dirname(process.execPath)}:/usr/bin:/bin`, GH_TOKEN: 'tidak-ada' });
  g('fetch', '-q');
  uji('PR tidak menyentuh main', r.kode === 0 && g('rev-parse', 'origin/main') === main && /perbaikan\/2027-01-05/.test(g('branch', '-r')) && g('rev-parse', '--abbrev-ref', 'HEAD') === 'main', r.teks);

  // uji buta
  mkdirSync(join(R, 'soal/ibt/reading'), { recursive: true });
  tulis(`soal/${J}`, JSON.stringify(paket()));
  const buta = (...a) => jalan(process.execPath, ['alat/uji-buta.mjs', ...a, 'ibt-r-900']);
  buta('siapkan');
  uji('salinan buta tidak memuat kunci', !/jawab|bukti|bahas|kutip/.test(isi('.buta/ibt-r-900.json')) && /Nine/.test(isi('.buta/ibt-r-900.json')));
  tulis('.buta/ibt-r-900.jawaban.json', '{"jawab":{"1":"Ten","2":"4"},"catatan":{}}');
  r = buta('banding');
  uji('banding menangkap kunci yang berbeda', r.kode === 1 && /1\/2/.test(r.teks) && /soal 1/.test(r.teks), r.teks);
  uji('tayang ditolak sebelum cocok', buta('tayang').kode === 1);
  tulis('.buta/ibt-r-900.jawaban.json', '{"jawab":{"1":"nine","2":["four","five"]},"catatan":{}}');
  uji('jawaban lain yang belum diterima kunci tertangkap', buta('banding').kode === 1);
  tulis('.buta/ibt-r-900.jawaban.json', '{"jawab":{"1":"nine","2":"four"},"catatan":{"2":"bisa dua jawaban"}}');
  uji('catatan penguji menahan paket', buta('banding').kode === 1);
  tulis('.buta/ibt-r-900.jawaban.json', '{"jawab":{"1":"nine","2":"four"},"catatan":{}}');
  uji('banding lalu tayang', buta('banding').kode === 0 && buta('tayang').kode === 0 && jalan(process.execPath, ['tests/cek-soal.mjs']).kode === 0);
} finally { rmSync(T, { recursive: true, force: true }); }

// ---- intip dan biaya
if (existsSync(join(AKAR, 'tests/node_modules/playwright-core'))) {
  const r = spawnSync(process.execPath, ['alat/intip.mjs', 'hariIni'], { cwd: AKAR, encoding: 'utf8' });
  uji('intip menolak layar yang tidak dikenal', r.status === 2 && /hari-ini/.test(r.stderr), r.stdout + r.stderr);
}
const RUMAH = mkdtempSync(join(tmpdir(), 'scores-biaya-'));
try {
  const folder = join(RUMAH, '.claude/projects', AKAR.replace(/[^a-zA-Z0-9]/g, '-'));
  mkdirSync(folder, { recursive: true });
  const png = Buffer.alloc(90000);
  png.writeUInt32BE(0x89504e47, 0); png.writeUInt32BE(1500, 16); png.writeUInt32BE(1000, 20);
  const hasil = { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'a', content: [{ type: 'image', source: { data: png.toString('base64') } }] }] } };
  writeFileSync(join(folder, 's.jsonl'), [{ type: 'assistant', message: { id: 'm', usage: { input_tokens: 1 }, content: [{ type: 'tool_use', id: 'a', name: 'Read', input: { file_path: 'x.png' } }] } }, hasil, hasil].map((x) => JSON.stringify(x)).join('\n'));
  const r = spawnSync(process.execPath, ['alat/biaya.mjs'], { cwd: AKAR, encoding: 'utf8', env: { ...process.env, HOME: RUMAH } });
  uji('biaya menghitung gambar dari luasnya, sekali saja', /2 rb · 1× · Read x\.png/.test(r.stdout), r.stdout + r.stderr);
} finally { rmSync(RUMAH, { recursive: true, force: true }); }

if (gagal) { console.log(`  ${gagal} dari ${jumlah} uji gagal`); process.exit(1); }
console.log(`OK: ${jumlah} uji alat`);
