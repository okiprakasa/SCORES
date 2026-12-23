// Grafik SVG: soal Writing Task 1 dari data di berkas soal, dan grafik skor di Kemajuan. Warnanya di css/app.css (--g1 sampai --g5).
import { bahasa, t } from './teks.js';
import { h, tambah, tglPanjang } from './util.js';

const L = 360; // lebar viewBox, sama dengan lebar HP supaya hurufnya tidak mengecil
const skala = (maks) => { // sumbu dengan 4 sampai 6 garis yang mudah dibaca
  const kasar = maks / 5, p = 10 ** Math.floor(Math.log10(kasar || 1));
  const langkah = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= kasar);
  return { langkah, maks: Math.ceil(maks / langkah - 1e-9) * langkah };
};
const angka = (n) => Number(n).toLocaleString('en-GB');
const legenda = (nama) => nama.length > 1 && h('ul', { class: 'legenda' }, nama.map((n, i) => h('li', {}, h('span', { class: `kotak g${i + 1}` }), n)));
const tabel = (kolom, baris) => h('div', { class: 'gulung', tabindex: '0', role: 'group', 'aria-label': kolom[0] || 'table' }, h('table', { class: 'tabel' }, h('thead', {}, h('tr', {}, kolom.map((k, i) => h('th', { scope: 'col', class: i ? 'kanan' : '' }, k)))), h('tbody', {}, baris.map((b) => h('tr', {}, b.map((x, i) => (i ? h('td', { class: 'kanan' }, typeof x === 'number' ? angka(x) : x) : h('th', { scope: 'row' }, String(x)))))))));

function sumbu({ x, seri }, T, kiri, bawah) {
  const { langkah, maks } = skala(Math.max(...seri.flatMap((s) => s.nilai)));
  const y = (n) => 20 + (T - bawah - 20) * (1 - n / maks);
  const garis = [];
  for (let n = 0; n <= maks + 1e-9; n += langkah) garis.push(h('line', { x1: kiri, x2: L - 6, y1: y(n), y2: y(n), class: n ? 'kisi-garis' : 'dasar' }), h('text', { x: kiri - 6, y: y(n) + 4, 'text-anchor': 'end' }, angka(+n.toFixed(6))));
  return { y, garis, maks };
}
function garis(d) {
  const T = 250, kiri = 38, bawah = 28;
  const { y, garis: g } = sumbu(d, T, kiri, bawah);
  const x = (i) => kiri + 14 + ((L - kiri - 34) * i) / (d.x.length - 1);
  return h('svg', { viewBox: `0 0 ${L} ${T}`, class: 'grafik', 'aria-hidden': 'true' }, g,
    d.x.map((n, i) => h('text', { x: x(i), y: T - 8, 'text-anchor': 'middle' }, n)),
    d.seri.map((s, k) => h('g', { class: `s${k + 1}` }, h('polyline', { points: s.nilai.map((n, i) => `${x(i)},${y(n)}`).join(' '), class: 'garis-seri' }), s.nilai.map((n, i) => h('circle', { cx: x(i), cy: y(n), r: 4.5, class: 'titik' }, h('title', {}, `${s.nama}, ${d.x[i]}: ${angka(n)} ${d.satuan}`))))));
}
function batang(d) {
  const T = 260, kiri = 38, bawah = 44, n = d.seri.length;
  const { y, garis: g } = sumbu(d, T, kiri, bawah);
  const lebar = (L - kiri - 10) / d.x.length, b = Math.min(26, (lebar - 12) / n);
  return h('svg', { viewBox: `0 0 ${L} ${T}`, class: 'grafik', 'aria-hidden': 'true' }, g,
    d.x.map((nama, i) => { const kata = nama.length > 10 ? nama.split(' ') : [nama]; const tengah = kata.length > 1 ? Math.ceil(kata.length / 2) : 1; return [kata.slice(0, tengah).join(' '), kata.slice(tengah).join(' ')].filter(Boolean).map((k, j) => h('text', { x: kiri + lebar * (i + 0.5), y: T - 26 + j * 14, 'text-anchor': 'middle' }, k)); }),
    d.seri.map((s, k) => h('g', { class: `s${k + 1}` }, s.nilai.map((v, i) => {
      const x = kiri + lebar * (i + 0.5) - (b * n) / 2 + b * k;
      return [h('path', { class: 'batang', d: `M${x + 1} ${y(0)}V${Math.min(y(v) + 4, y(0))}q0 -4 4 -4h${b - 10}q4 0 4 4V${y(0)}z` }, h('title', {}, `${s.nama}, ${d.x[i]}: ${angka(v)} ${d.satuan}`)), h('text', { x: x + b / 2, y: y(v) - 5, 'text-anchor': 'middle', class: 'nilai' }, angka(v))];
    }))));
}
function pai(b, nama) {
  const c = 90, r = 78;
  let a = -Math.PI / 2;
  const titik = (sudut, jari) => `${(c + jari * Math.cos(sudut)).toFixed(2)} ${(c + jari * Math.sin(sudut)).toFixed(2)}`;
  return h('figure', { class: 'pai' }, h('svg', { viewBox: '0 0 180 180', class: 'grafik', 'aria-hidden': 'true' }, b.isi.map(([n, v]) => {
    const z = a + (v / 100) * 2 * Math.PI, tengah = (a + z) / 2;
    const [tx, ty] = titik(tengah, v < 8 ? 64 : 50).split(' ');
    const el = h('g', { class: `s${nama.indexOf(n) + 1}` }, h('path', { class: 'irisan', d: `M${c} ${c}L${titik(a, r)}A${r} ${r} 0 ${v > 50 ? 1 : 0} 1 ${titik(z, r)}z` }, h('title', {}, `${n}: ${v}%`)), h('text', { x: tx, y: +ty + 4, 'text-anchor': 'middle', class: 'di-warna' }, `${v}%`));
    a = z;
    return el;
  })), h('figcaption', {}, b.judul));
}
/** Gambar soal Task 1, lengkap dengan tabel datanya untuk pembaca layar dan pemeriksaan. */
export function gambarData(d) {
  const isi = { garis, batang }[d.jenis];
  const kotak = h('figure', { class: 'gambar-soal', lang: 'en' }, h('figcaption', {}, h('strong', {}, d.judul), d.satuan && h('span', { class: 'kecil redup' }, ` (${d.satuan})`)));
  if (isi) tambah(kotak, legenda(d.seri.map((s) => s.nama)) || '', isi(d), h('details', {}, h('summary', { lang: bahasa() }, t('tulis.tabel')), tabel(['', ...d.x], d.seri.map((s) => [s.nama, ...s.nilai]))));
  else if (d.jenis === 'pai') { const nama = [...new Set(d.bagan.flatMap((b) => b.isi.map(([n]) => n)))]; tambah(kotak, legenda(nama), h('div', { class: 'pai-baris' }, d.bagan.map((b) => pai(b, nama)))); }
  else if (d.jenis === 'tabel') tambah(kotak, tabel(d.kolom, d.baris));
  else if (d.jenis === 'proses') tambah(kotak, h('ol', { class: `proses ${d.melingkar ? 'melingkar' : ''}` }, d.langkah.map((l) => h('li', {}, l))), d.melingkar ? h('p', { class: 'kecil redup' }, '↺ The cycle then starts again.') : '');
  return kotak;
}

const BENTUK = { resmi: 'lingkaran', buku: 'kotak', scores: 'wajik', chatbot: 'cincin' };
const tanda = (sumber, x, y) => ({
  lingkaran: () => h('circle', { cx: x, cy: y, r: 6 }), kotak: () => h('rect', { x: x - 5, y: y - 5, width: 10, height: 10, rx: 2 }),
  wajik: () => h('path', { d: `M${x} ${y - 7}l7 7-7 7-7-7z` }), cincin: () => h('circle', { cx: x, cy: y, r: 5, class: 'cincin' }),
}[BENTUK[sumber] || 'cincin']());
export const contohTanda = (sumber) => h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, class: 'tanda', 'aria-hidden': 'true' }, tanda(sumber, 8, 8));
/** Garis skor satu bagian. Skor dari sumber atau chatbot berbeda tidak disambung menjadi satu garis. */
export function grafikSkor({ skor, target, skala: [a, b], nama }) {
  const T = 168, kiri = 30, bawah = 24, kanan = 12;
  const urut = [...skor].sort((x, y) => (x.tgl < y.tgl ? -1 : 1));
  const hari = (tgl) => new Date(`${tgl}T12:00:00Z`) / 864e5;
  const [t0, t1] = [hari(urut[0].tgl), hari(urut.at(-1).tgl)];
  const nilai = [...urut.map((s) => s.skor), ...(target ? [target] : [])];
  const lebar = b - a > 20 ? 5 : (b - a) / 9 || 1; // skala TOEFL ITP 31 sampai 68 memakai langkah 5
  const lo = Math.max(a, Math.floor((Math.min(...nilai) - lebar) / lebar) * lebar), hi = Math.min(b, Math.ceil((Math.max(...nilai) + lebar / 2) / lebar) * lebar);
  const x = (tgl) => (t1 === t0 ? (kiri + L - kanan) / 2 : kiri + 10 + ((L - kiri - kanan - 20) * (hari(tgl) - t0)) / (t1 - t0));
  const y = (n) => 10 + (T - bawah - 10) * (1 - (n - lo) / (hi - lo || 1));
  const kelompok = Map.groupBy ? [...Map.groupBy(urut, (s) => `${s.sumber}|${s.chatbot || ''}`).values()] : Object.values(urut.reduce((o, s) => { (o[`${s.sumber}|${s.chatbot || ''}`] ||= []).push(s); return o; }, {}));
  const langkah = Math.max(1, Math.ceil((hi - lo) / lebar / 5)) * lebar;
  const kiriTarget = target && Math.abs(urut.at(-1).skor - target) < Math.abs(urut[0].skor - target); // labelnya menjauhi titik
  const sumbuY = [];
  for (let n = lo; n <= hi + 1e-9; n += langkah) sumbuY.push(h('line', { x1: kiri, x2: L - kanan, y1: y(n), y2: y(n), class: 'kisi-garis' }), h('text', { x: kiri - 6, y: y(n) + 4, 'text-anchor': 'end' }, String(Math.round(n * 10) / 10)));
  const pendek = (tgl) => tglPanjang(tgl, bahasa()).split(' ').slice(0, 2).map((s, i) => (i ? s.slice(0, 3) : s)).join(' ');
  return h('svg', { viewBox: `0 0 ${L} ${T}`, class: 'grafik skor', role: 'img', 'aria-label': t('kemajuan.grafikLabel', { bagian: nama, awal: urut[0].skor, akhir: urut.at(-1).skor }) }, sumbuY,
    target && [h('line', { x1: kiri, x2: L - kanan, y1: y(target), y2: y(target), class: 'target' }), h('text', { x: kiriTarget ? kiri + 2 : L - kanan, y: y(target) - 6, 'text-anchor': kiriTarget ? 'start' : 'end', class: 'nilai' }, `${t('kemajuan.target')} ${target}`)],
    kelompok.map((k) => k.length > 1 && h('polyline', { points: k.map((s) => `${x(s.tgl)},${y(s.skor)}`).join(' '), class: 'garis-seri' })),
    urut.map((s) => h('g', { class: 'tanda' }, tanda(s.sumber, x(s.tgl), y(s.skor)), h('title', {}, `${tglPanjang(s.tgl, bahasa())}: ${s.skor}`))),
    h('text', { x: x(urut[0].tgl), y: T - 6, 'text-anchor': t1 === t0 ? 'middle' : 'start' }, pendek(urut[0].tgl)), t1 !== t0 && h('text', { x: L - kanan, y: T - 6, 'text-anchor': 'end' }, pendek(urut.at(-1).tgl)));
}
