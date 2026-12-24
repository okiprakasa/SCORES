// Hook PreToolUse: menolak tindakan yang bisa merusak pekerjaan sesi lain atau melewati uji. Diam bila aman.
// Keluar 2 = ditolak, alasannya dibaca Claude.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const masuk = JSON.parse(readFileSync(0, 'utf8'));
const { tool_name: alat, tool_input: isi = {}, agent_type: agen } = masuk;
const AKAR = process.env.CLAUDE_PROJECT_DIR || masuk.cwd || process.cwd();
const tolak = (pesan) => { console.error(pesan); process.exit(2); };
const jalur = isi.file_path && resolve(masuk.cwd || AKAR, isi.file_path);

if (agen === 'penguji-buta' && !/\/\.buta\/[^/]+\.json$/.test(jalur || '')) tolak('Penguji buta hanya boleh membaca dan menulis berkas di .buta/. Membuka soal/ berarti melihat kuncinya.');
// tanpa membedakan huruf besar: foldernya bisa bernama Smarts, dan macOS menganggap keduanya sama
if (['Edit', 'Write'].includes(alat) && jalur?.toLowerCase().startsWith(`${resolve(dirname(AKAR), 'smarts')}/`.toLowerCase())) tolak('SMARTS hanya dibaca dan disalin dari proyek ini, tidak diubah.');

if (alat === 'Bash') {
  // isi heredoc dan teks dalam tanda kutip bukan perintah
  const perintah = String(isi.command || '').replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, ' ').replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, (k) => (/^["'][\w./:-]*["']$/.test(k) ? k.slice(1, -1) : '_'));
  for (const bagian of perintah.split(/&&|\|\||[;|\n&]/)) {
    const m = /^\s*(?:\w+=\S*\s+)*git\s+(?:-[Cc]\s+\S+\s+)*([\w-]+)\s*(.*)$/.exec(bagian);
    if (!m) continue;
    const [, sub, sisa] = m;
    const a = sisa.split(/\s+/).filter(Boolean);
    const punya = (...x) => a.some((y) => x.includes(y));
    if (['push', 'commit'].includes(sub) && punya('--no-verify')) tolak('--no-verify melewati uji. Perbaiki penyebab ujinya gagal.');
    if (sub === 'push' && (a.some((y) => /^(--force|-f$|\+)/.test(y)))) tolak('Push paksa bisa menghapus pekerjaan sesi lain. Pakai git pull --rebase, lalu push biasa.');
    if (sub === 'commit' && (punya('--all') || a.some((y) => /^-[a-z]*a[a-z]*$/.test(y)))) tolak('Sebutkan berkasnya satu per satu, atau pakai node alat/rilis.mjs. Perubahan lain mungkin milik sesi lain.');
    if (sub === 'add' && punya('-A', '--all', '-u', '.', '*', ':/')) tolak('Sebutkan berkasnya satu per satu, atau pakai node alat/rilis.mjs. Perubahan lain mungkin milik sesi lain.');
    if ((sub === 'reset' && punya('--hard')) || (sub === 'clean' && a.some((y) => /^-\w*f/.test(y))) || (['checkout', 'restore'].includes(sub) && punya('.', ':/'))) tolak('Perintah ini membuang semua perubahan yang belum di-commit, termasuk milik sesi lain. Pulihkan per berkas.');
    if (sub === 'config' && (/core\.hooksPath\s+(?!\.githooks\b)\S/i.test(sisa) || (/core\.hooksPath/i.test(sisa) && /--unset/.test(sisa)))) tolak('core.hooksPath harus tetap .githooks supaya setiap push diuji.');
  }
}
