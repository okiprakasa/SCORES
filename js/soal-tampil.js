// Menggambar satu soal berkunci, jawabannya, dan pembahasannya. Dipakai Reading, Listening, Structure, dan Buku Kesalahan.
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { nilaiSoal } from './nilai.js';
import { ISSUE } from './tautan.js';
import { bahasa, dwi, t } from './teks.js';
import { dialog, ganti, h, kabar, salin } from './util.js';

const TETAP = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'], galat: ['A', 'B', 'C', 'D'] };
/** Empat bagian bergaris bawah di soal Written Expression ditulis [seperti ini]. */
const GARIS = /\[([^\]]+)\]/g;
const polos = (s) => s.tanya.replace(GARIS, '$1');
/** Teks soal: polos, atau dengan bagian bergaris bawah dan hurufnya. */
export const teksTanya = (s) => (s.jenis === 'galat' ? s.tanya.split(GARIS).map((x, i) => (i % 2 ? h('span', { class: 'bergaris' }, h('u', {}, x), h('sub', { 'aria-label': ` (${TETAP.galat[(i - 1) / 2]}) ` }, TETAP.galat[(i - 1) / 2])) : x)) : s.tanya);
const ROMAWI = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
const KETIK = { spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', autocomplete: 'off', lang: 'en' };
export const kelompokSoal = (paket, s) => paket.kelompok?.find((k) => k.id === s.kelompok);
/** Nomor tiap soal. Soal "pilih dua" memakai dua nomor, seperti di tes. mulai: bagian 2 Listening IELTS dimulai dari 11. */
export function nomorSoal(soal, mulai = 1) {
  let n = mulai;
  return new Map(soal.map((s) => { const a = n; n += s.pilih || 1; return [s.id, s.pilih > 1 ? `${a}–${n - 1}` : String(a)]; }));
}
export const nomorAwal = (paket) => (paket.ke ? TES[paket.tes[0]].bagian[paket.bagian].awal[paket.ke - 1] : 1);
/** Pilihan pendek seperti huruf paragraf tidak perlu ditulis ulang di daftar. */
const pendek = (pilihan) => pilihan.every((p) => p.length <= 3);
const label = (jenis, i) => (jenis === 'heading' ? ROMAWI[i] : 'ABCDEFGHIJKL'[i]);

/** Kepala kelompok: "Questions 1–6", petunjuk, dan daftar pilihan bersama. */
export function kepalaKelompok(k, isi, nomor) {
  const [a] = nomor.get(isi[0].id).split('–'), z = nomor.get(isi.at(-1).id).split('–').at(-1);
  const jenis = isi[0].jenis;
  return h('div', { class: 'kepala-kelompok', lang: 'en' }, h('h2', {}, a === z ? `Question ${a}` : `Questions ${a}–${z}`), h('p', {}, k.petunjuk),
    k.pilihan && !pendek(k.pilihan) && h('ul', { class: 'pilihan-bersama' }, k.pilihan.map((p, i) => h('li', {}, h('b', {}, label(jenis, i)), h('span', {}, p)))),
    k.judul && h('h3', {}, k.judul));
}

/** Satu soal. saatUbah(nilai) dipanggil setiap jawaban berubah. Mengembalikan { el, kunci(hasil), fokus() }. */
export function kartuSoal({ s, nomor, kelompok, nilai, saatUbah = () => {}, kanan = null }) {
  const pilihan = s.pilihan || TETAP[s.jenis] || null;
  const nama = `soal-${s.id}`;
  const tanda = [];
  let isian, kunciIsi;
  if (pilihan) {
    const banyak = s.pilih > 1, garis = s.jenis === 'galat' && [...s.tanya.matchAll(GARIS)].map((m) => m[1]);
    let dipilih = new Set([nilai ?? []].flat());
    const label = pilihan.map((p) => {
      const kotak = h('input', { type: banyak ? 'checkbox' : 'radio', name: nama, checked: dipilih.has(p), onchange: () => {
        if (!banyak) dipilih = new Set([p]); else if (kotak.checked) { if (dipilih.size >= s.pilih) { kotak.checked = false; kabar(t('soal.maksimal', { n: s.pilih })); return; } dipilih.add(p); } else dipilih.delete(p);
        saatUbah(banyak ? [...dipilih] : p);
      } });
      tanda.push([p, kotak]);
      return h('label', { class: 'pilihan' }, kotak, h('span', {}, garis ? [h('b', {}, p), ` ${garis[pilihan.indexOf(p)]}`] : p));
    });
    isian = h('fieldset', { class: 'daftar' }, h('legend', { class: 'sembunyi' }, `${nomor}. ${polos(s)}`), label);
    kunciIsi = () => { for (const [p, kotak] of tanda) { kotak.disabled = true; const l = kotak.closest('label'); if (s.jawab.includes(p)) l.classList.add('benar'); else if (kotak.checked) l.classList.add('salah'); } };
  } else if (kelompok?.pilihan) {
    const opsi = kelompok.pilihan;
    isian = h('select', { id: nama, 'aria-label': `${nomor}. ${s.tanya}`, onchange: () => saatUbah(isian.value === '' ? null : opsi[+isian.value]) }, h('option', { value: '' }, t('soal.pilih')), opsi.map((p, i) => h('option', { value: String(i), selected: nilai === p }, pendek(opsi) ? p : `${label(s.jenis, i)}. ${p}`)));
    kunciIsi = (r) => { isian.disabled = true; isian.classList.add(r.benar ? 'benar' : 'salah'); };
  } else {
    isian = h('input', { id: nama, class: 'isi-kosong', 'aria-label': `${nomor}. ${s.tanya.replace(/_{3,}/, '…')}`, ...KETIK, oninput: () => saatUbah(isian.value) });
    isian.value = nilai ?? '';
    kunciIsi = (r) => { isian.disabled = true; isian.classList.add(r.benar ? 'benar' : 'salah'); };
  }
  const [awal, akhir] = s.jenis === 'isian' ? s.tanya.split(/_{3,}/) : [s.tanya];
  const el = h('div', { class: `soal j-${s.jenis}`, id: `kotak-${s.id}` },
    h('div', { class: 'baris soal-kepala' }, h('span', { class: 'nomor' }, nomor), h('div', { class: 'tumbuh soal-tanya', lang: 'en' }, s.jenis === 'isian' ? [awal, isian, akhir] : teksTanya(s)), kanan),
    s.jenis !== 'isian' && isian);
  return { el, kunci: (r) => { kunciIsi(r); el.classList.add(r.benar ? 'sudah-benar' : 'sudah-salah'); }, fokus: () => (tanda[0]?.[1] || isian).focus() };
}

/** TOEFL iBT Complete the Words: teks dengan isian di dalamnya. { el, isian(id), kunci(nilai) }. */
export function lengkapi({ teks, soal, nomor, jawab = {}, saatUbah = () => {}, hanya = null }) {
  const isian = new Map();
  const el = h('p', { class: 'soal-teks bacaan lengkapi', lang: 'en' }, teks.isi.split(/(\{[^}]+\}[.,;:!?)]*)/).map((x) => { // tanda baca ikut, supaya tidak terpisah ke baris berikutnya
    const [, idSoal, ekor = ''] = /^\{(.+)\}(.*)$/.exec(x) || [];
    const s = idSoal && soal.find((y) => String(y.id) === idSoal);
    if (!s) return x;
    if (hanya && s.id !== hanya) return s.jawab[0] + ekor;
    const n = s.jawab[0].length - s.awal.length;
    const i = h('input', { ...KETIK, maxlength: s.jawab[0].length + 2, size: n, gaya: { '--huruf': String(n) }, placeholder: '_'.repeat(n), 'aria-label': t('soal.lengkapi', { n: nomor.get(s.id), awal: s.awal, huruf: n }), oninput: () => saatUbah(s.id, i.value) });
    i.value = jawab[s.id] ?? '';
    isian.set(s.id, i);
    return h('span', { class: 'kata-kosong' }, s.awal, i, ekor);
  }));
  return { el, isian: (id) => isian.get(id), kunci: (nilai) => { for (const s of soal) { const i = isian.get(s.id); if (!i) continue; i.disabled = true; i.classList.add(nilai(s).benar ? 'benar' : 'salah'); } } };
}
/** Pembahasan setelah diperiksa. lihatBukti: fungsi untuk menunjukkan kutipannya di bacaan, bila bacaannya sedang tampil. */
export function pembahasan({ paket, s, jawab, hasil = nilaiSoal(s, jawab), lihatBukti = null, dengarBukti = null, tambahan = null }) {
  const terlihat = s.pilihan || TETAP[s.jenis];
  const pesan = hasil.benar ? 'umum.benar' : ['ejaan', 'batas', 'sebagian', 'kosong'].includes(hasil.sebab) ? `soal.sebab.${hasil.sebab}` : 'umum.belumTepat';
  return h('div', { class: `umpan ${hasil.benar ? 'baik' : 'buruk'}`, role: 'status' },
    h('p', {}, ikon(hasil.benar ? 'centang' : 'tutup', 20), h('strong', {}, t(pesan, { n: s.batasKata }))),
    !hasil.benar && !terlihat && h('p', {}, t('soal.jawaban'), ' ', h('strong', { lang: 'en' }, s.jenis === 'lengkapi' ? s.jawab[0] : s.jawab.join(' / '))),
    s.betul && h('p', {}, t('soal.seharusnya'), ' ', h('strong', { lang: 'en' }, s.betul)),
    h('p', {}, dwi(s.bahas)),
    s.bukti?.kutip && h('blockquote', { lang: 'en' }, s.bukti.kutip, paket.teks?.length > 1 && !paket.teks.find((x) => x.p === s.bukti.p)?.jenis && paket.bagian !== 'listening' && h('cite', { lang: bahasa() }, ` (${t('soal.paragraf', { p: s.bukti.huruf ?? s.bukti.p })})`)),
    tambahan,
    h('div', { class: 'bungkus' }, dengarBukti && h('button', { class: 'tombol kecil-tombol', onclick: dengarBukti }, ikon('suara', 20), t('audio.dengarBukti')), lihatBukti && s.bukti && h('button', { class: 'tombol kecil-tombol', onclick: lihatBukti }, ikon('reading', 20), t(paket.bagian === 'listening' ? 'audio.lihatTranskrip' : 'soal.lihatBukti')), h('button', { class: 'tombol polos kecil-tombol', onclick: () => laporkan(paket, s) }, t('soal.laporkan'))));
}
/** Pilihan sebab salah dengan satu ketukan. */
export function pilihSebab(nilai, saatPilih, SEBAB) {
  const kotak = h('div', { class: 'bungkus', role: 'group', 'aria-label': t('salah.kenapa') });
  const gambar = (n) => ganti(kotak, SEBAB.map((x) => h('button', { type: 'button', class: 'pil', 'aria-pressed': String(n === x), onclick: () => { gambar(x); saatPilih(x); } }, t(`salah.sebab.${x}`))));
  gambar(nilai);
  return h('div', { class: 'daftar' }, h('p', { class: 'kecil redup' }, t('salah.kenapa')), kotak);
}
function laporkan(paket, s) {
  const catatan = h('textarea', { rows: 3, id: 'laporan' });
  const judul = `Laporan soal ${s.asal?.paket ?? paket.id} nomor ${s.asal?.soal ?? s.id}`;
  const teks = () => `${judul}\n\nJenis: ${s.jenis}\nSoal: ${s.tanya}\nCatatan: ${catatan.value.trim() || '-'}`;
  dialog(t('soal.laporkan'), [h('div', { class: 'isian' }, h('label', { for: 'laporan' }, t('soal.laporJelas')), catatan), h('a', { class: 'tautan', target: '_blank', rel: 'noopener noreferrer', href: `${ISSUE}?title=${encodeURIComponent(judul)}` }, t('soal.laporGithub'))],
    [{ teks: t('umum.batal'), nilai: null }, { teks: t('soal.laporSalin'), nilai: teks, utama: true }]).then(async (v) => { if (v) kabar(t((await salin(v)) ? 'soal.laporTersalin' : 'nilai.gagalSalin')); });
}
