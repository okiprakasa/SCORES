// Menjaga bagian "Larangan" dan "Kaidah kode" di CLAUDE.md dengan mesin, tanpa token.
//   node tests/cek-larangan.mjs            semua berkas repo
//   node tests/cek-larangan.mjs js/a.js    berkas tertentu
// Dipakai juga oleh .claude/hooks/setelah-edit.mjs setiap kali sebuah berkas diubah.
// Pengecualian yang memang benar ditulis di baris yang sama: // larangan-ok: alasannya
import { pathToFileURL } from 'node:url';
import { baca, berkasRepo } from '../alat/umum.mjs';

const LEWATI = new Set(['tests/cek-larangan.mjs', 'tests/alat.mjs', 'tests/package-lock.json']); // berisi contoh yang sengaja salah
const TEKS = /\.(m?js|html|css|json|md|ya?ml|webmanifest|rules|py|txt)$/;
const APLIKASI = /^(js|css)\/|^[^/]+\.(html|js|webmanifest)$/;
const LOGIKA = /^js\/(rencana|ulang|nilai|konversi|prompt|baca-hasil)\.js$/;

/** [berkas yang diperiksa, pola, pesan] */
const ATURAN = [
  [APLIKASI, /\b(?:local|session)Storage\s*\.\s*clear\s*\(/, 'clear() menghapus data SMARTS di alamat yang sama. Hapus satu per satu kunci berawalan scores.'],
  [APLIKASI, /\b(?:local|session)Storage\s*\.\s*(?:get|set|remove)Item\s*\(\s*(['"`])(?!scores\.)/, 'kunci penyimpanan harus berawalan "scores."'],
  [APLIKASI, /\b(?:local|session)Storage\s*(?:\[|\.(?!(?:getItem|setItem|removeItem|clear|key|length)\b)\w)/, 'pakai getItem/setItem dengan kunci berawalan "scores."'],
  [APLIKASI, /\bindexedDB\s*\.\s*(?:open|deleteDatabase)\s*\(\s*(['"`])(?!scores\1)/, 'basis data hanya boleh bernama "scores"'],
  [APLIKASI, /\bcaches\s*\.\s*(?:open|delete)\s*\(\s*(['"`])(?!scores-)/, 'nama cache harus berawalan "scores-"'],
  [APLIKASI, /(?:\bfrom\s*|\bimport\s*\(?\s*|<script[^>]+src=|<link[^>]+rel=["']stylesheet["'][^>]+href=)["'`]https?:\/\/(?!www\.gstatic\.com\/firebasejs\/)/, 'pustaka luar hanya SDK Firebase dari gstatic.com'],
  [APLIKASI, /googletagmanager|google-analytics|\bgtag\(|firebase-analytics|sentry\.io|api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis|cloudfunctions\.net|firebase-functions/, 'tanpa analitik, API AI, dan Cloud Functions'],
  [/^js\/(?!format-tes\.js)/, /[=!]==\s*(['"`])(?:ielts-ac|ielts-gt|ibt|itp)\1/, 'perbedaan antartes dibaca dari js/format-tes.js, bukan if yang tersebar'],
  [/^js\/(?!util\.js)/, /\.(?:append|prepend|replaceChildren)\s*\(/, 'pakai tambah() atau ganti() dari js/util.js, karena append() menampilkan "false" dan "[object ...]"'],
  [LOGIKA, /\b(?:document|window|navigator|localStorage|sessionStorage|indexedDB)\s*\.|\bfetch\s*\(|\bDate\.now\s*\(|\bnew Date\s*\(\s*\)|\bMath\.random\s*\(/, 'logika murni tidak menyentuh DOM, jaringan, atau jam. Masukkan lewat parameter'],
  [/^js\/sync\.js$/, /(['"`])rekaman\1/, 'rekaman suara tidak boleh ikut sinkronisasi'],
  [/./, /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_\w{30,}|\bsk-ant-[\w-]{20,}|\bAKIA[0-9A-Z]{16}\b/, 'kunci rahasia tidak boleh masuk repo publik'],
  [/^(?!js\/firebase-config\.js$)/, /\bAIza[\w-]{35}/, 'kunci API hanya di js/firebase-config.js'],
];
const SUREL = /[\w.+-]+@(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi;
const SUREL_BOLEH = /@(?:users\.noreply\.github\.com|noreply\.github\.com|anthropic\.com|example\.(?:com|org)|contoh\.id)$/i;

/** Kosongkan komentar tanpa menggeser nomor baris. Hanya // di awal baris, supaya https:// tidak ikut terpotong. */
const tanpaKomentar = (s) => s.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (k) => k.replace(/[^\n]/g, ' ')).replace(/^[ \t]*\/\/.*$/gm, '');

/** Isi ${...} tingkat teratas dari templat yang dimulai di i (setelah tanda `), beserta letak akhirnya. */
function bacaTemplat(s, i) {
  const isi = [];
  while (i < s.length && s[i] !== '`') {
    if (s[i] === '\\') { i += 2; continue; }
    if (s[i] !== '$' || s[i + 1] !== '{') { i++; continue; }
    const awal = i += 2;
    for (let dalam = 1; i < s.length; i++) {
      if (s[i] === '`') i = bacaTemplat(s, i + 1).akhir;
      else if (s[i] === '{') dalam++;
      else if (s[i] === '}' && !--dalam) break;
    }
    isi.push(s.slice(awal, i));
    i++;
  }
  return { isi, akhir: i };
}
/** Letak penulisan HTML yang isinya tidak pasti aman. */
function htmlRawan(s) {
  const letak = [];
  for (const m of s.matchAll(/\.(?:innerHTML|outerHTML)\s*\+?=(?!=)\s*|\.insertAdjacentHTML\s*\([^,]+,\s*|\bdocument\.write\s*\(\s*/g)) {
    const i = m.index + m[0].length;
    const sisa = s.slice(i);
    if (/^(?:''|""|``|t\(\s*'[\w.]+'\s*\)|html`)/.test(sisa)) continue;
    if (/^(?:'[^'\n]*'|"[^"\n]*")\s*[;)\n]/.test(sisa)) continue;
    if (sisa[0] === '`') {
      const { isi, akhir } = bacaTemplat(s, i + 1);
      if (isi.every((e) => /^\s*(?:(?:esc|t|ikon)\([^()]*(?:\([^()]*\)[^()]*)*\)|\d+)\s*$/.test(e)) && !/^\s*\+/.test(s.slice(akhir + 1))) continue;
    }
    letak.push(m.index);
  }
  return letak;
}

/** Daftar pelanggaran satu berkas: ["js/a.js:12: pesan"]. */
export function periksa(jalur, isi) {
  if (LEWATI.has(jalur) || !TEKS.test(jalur)) return [];
  const mentah = isi.split('\n');
  const bersih = /\.(m?js|html|css)$/.test(jalur) ? tanpaKomentar(isi) : isi;
  const hasil = new Map();
  const catat = (indeks, pesan) => {
    const no = bersih.slice(0, indeks).split('\n').length;
    if (!/larangan-ok:\s*\S/.test(mentah[no - 1])) hasil.set(`${no}${pesan}`, `${jalur}:${no}: ${pesan}`);
  };
  for (const [di, pola, pesan] of ATURAN) if (di.test(jalur)) for (const m of bersih.matchAll(new RegExp(pola, 'g'))) catat(m.index, pesan);
  for (const m of bersih.matchAll(SUREL)) if (!SUREL_BOLEH.test(m[0])) catat(m.index, 'alamat email tidak boleh masuk repo publik. Pakai nama@example.com');
  if (APLIKASI.test(jalur) && jalur.endsWith('.js')) {
    for (const i of htmlRawan(bersih)) catat(i, 'HTML dari data: pakai textContent, atau bungkus setiap ${...} dengan esc()');
    if (/\bcaches\s*\.\s*delete\s*\(/.test(bersih) && !/startsWith\(\s*['"`]scores-/.test(bersih)) catat(bersih.search(/\bcaches\s*\.\s*delete\s*\(/), "hapus cache hanya setelah memeriksa startsWith('scores-')");
    if (/\bnew MediaRecorder\s*\(/.test(bersih) && !/isTypeSupported/.test(bersih)) catat(bersih.search(/\bnew MediaRecorder\s*\(/), 'pilih format rekaman dengan isTypeSupported');
  }
  return [...hasil.values()];
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const berkas = process.argv.length > 2 ? process.argv.slice(2) : berkasRepo();
  const galat = berkas.filter((f) => TEKS.test(f)).flatMap((f) => periksa(f, baca(f)));
  if (galat.length) { console.error(galat.map((g) => `✗ ${g}`).join('\n')); process.exit(1); }
  console.log(`OK: ${berkas.length} berkas, tidak ada larangan yang dilanggar`);
}
