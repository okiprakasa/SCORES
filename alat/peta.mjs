// Menemukan letak sesuatu tanpa membuka berkas utuh. Selalu dihitung dari isi terbaru, jadi tidak pernah basi.
//   node alat/peta.mjs                       daftar modul: ukuran, komentar pembuka, dan yang diekspor
//   node alat/peta.mjs cari "pewaktu"        fungsi, kunci teks, judul dokumen, dan uji yang memuat kata itu
//   node alat/peta.mjs bagian SPEC 4.4       satu bagian dokumen saja (nomor atau potongan judul); beberapa: 4.4 5.2 "Risiko"
import { baca, berkasRepo } from './umum.mjs';

const [mode, ...sisa] = process.argv.slice(2);
const potong = (s, n = 160) => (s.length > n ? `${s.slice(0, n)}…` : s);
const kode = () => berkasRepo().filter((f) => /^(js|alat|tests|\.claude\/hooks)\/.*\.m?js$|^sw\.js$/.test(f));

if (!mode) {
  for (const f of kode()) {
    const s = baca(f);
    const ekspor = [...s.matchAll(/^export (?:default )?(?:async )?(?:function\*?|const|let|class) (\w+)/gm)].map((m) => m[1]);
    const pembuka = /^\s*(?:\/\/|\/\*\*?)\s*(.+)/.exec(s)?.[1] || '';
    console.log(`${f} (${s.split('\n').length} baris) ${potong(pembuka, 110)}${ekspor.length ? ` | ${potong(ekspor.join(', '), 200)}` : ''}`);
  }
} else if (mode === 'cari' && sisa.length) {
  const kata = sisa.join(' ').toLowerCase();
  const hasil = [];
  for (const f of [...kode(), ...berkasRepo().filter((x) => /\.(md|html|css)$/.test(x) && !x.startsWith('.claude/'))]) {
    baca(f).split('\n').forEach((b, i) => {
      if (!b.toLowerCase().includes(kata)) return;
      const nilai = /^#{1,4} /.test(b) ? 0 : /^\s*(export |async |function |const \w+ = (\(|async|function))/.test(b) ? 1 : /^js\/teks-/.test(f) ? 2 : 3;
      hasil.push([nilai, `${f}:${i + 1}: ${potong(b.trim())}`]);
    });
  }
  hasil.sort((a, b) => a[0] - b[0]);
  console.log(hasil.slice(0, 25).map((h) => h[1]).join('\n') || 'Tidak ditemukan');
  if (hasil.length > 25) console.log(`… dan ${hasil.length - 25} baris lain, persempit katanya`);
} else if (mode === 'bagian' && sisa.length >= 2) {
  const [dok, ...cari] = sisa;
  const baris = baca(/\.md$/.test(dok) ? dok : `${dok}.md`).split('\n');
  const judul = [];
  let pagar = false;
  baris.forEach((b, i) => { if (/^`{3,}/.test(b)) pagar = !pagar; const m = !pagar && /^(#{1,4}) (.+)$/.exec(b); if (m) judul.push({ i, dalam: m[1].length, teks: m[2] }); });
  for (const c of cari) {
    const k = judul.findIndex((j) => (/^\d/.test(c) ? j.teks.startsWith(`${c} `) || j.teks.startsWith(`${c}.`) : j.teks.toLowerCase().includes(c.toLowerCase())));
    if (k < 0) { console.log(`"${c}" tidak ada di ${dok}. Judul: ${judul.map((j) => j.teks).join(' · ')}`); process.exitCode = 1; continue; }
    const akhir = judul.slice(k + 1).find((j) => j.dalam <= judul[k].dalam)?.i ?? baris.length;
    console.log(baris.slice(judul[k].i, akhir).join('\n').replace(/\n+(-{3,}\s*)?$/, ''));
  }
} else {
  console.error('Pemakaian: node alat/peta.mjs | cari <kata> | bagian <SPEC|PLAN|…> <nomor atau judul>…');
  process.exit(2);
}
