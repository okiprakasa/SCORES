// Membaca hasil penilaian yang ditempel dari chatbot (SPEC 4.6). Logika murni. Semua keluarannya teks biasa.
import { KRITERIA } from './prompt.js';

const bersih = (s) => String(s).replace(/\u00a0/g, ' ').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/[*_`]{2,}|`/g, '').trim();
const KOSONG = /^(none|n\/?a|tidak dinilai|belum dinilai|not (?:scored|assessed)|null|[-–—?])/i;
const NAMA_LAIN = { TA: 'TA', TR: 'TR', CC: 'CC', LR: 'LR', GRA: 'GRA|GR', FC: 'FC', P: 'P|PR', Tugas: 'Tugas|Task|Score' };
const acu = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Skor satu kriteria di dalam teks: angka, null bila "none", undefined bila tidak ada. */
function cariSkor(teks, k, longgar) {
  const nama = longgar ? `(?:${acu(KRITERIA[k])}|${KRITERIA[k].replace(/ and /g, ' (?:and|&) ')})` : `(?:${NAMA_LAIN[k]})`;
  const m = [...teks.matchAll(new RegExp(`(?:^|[^\\p{L}])${nama}\\s*(?:\\([^)]*\\))?\\s*\\**\\s*[=:–-]+\\s*\\**\\s*(\\d+(?:[.,]\\d+)?|[^\\s;,|]+(?: dinilai| scored| assessed)?)`, 'giu'))].at(-1);
  if (!m) return undefined;
  if (/^\d/.test(m[1])) return Number(m[1].replace(',', '.'));
  return KOSONG.test(m[1]) ? null : undefined;
}
const potongJenis = (s) => { const m = /^(.*?)[\s]*[[(]([^\])]{2,30})[\])]\s*$/.exec(s); return m ? [m[1], m[2].toLowerCase().replace(/[<>]/g, '').trim()] : [s, '']; };
const kupas = (s) => bersih(s).replace(/^["“”'‘’<]+|["“”'‘’>]+$/g, '').trim();

/**
 * Baca tempelan. kriteria: kode yang diharapkan, mis. ['TR','CC','LR','GRA'].
 * Hasil: { ada, skor, prioritas[], salah[{salah,benar,jenis}], kode, kodeCocok, tebakan, galat[] }.
 * galat berisi { jenis: 'rentang' | 'kurang', kriteria, nilai }. ada: false berarti isi formulir manual.
 */
export function bacaHasil(tempelan, { kriteria, min, max, kode = '' }) {
  const teks = bersih(String(tempelan).replace(/\r/g, ''));
  const baris = teks.split('\n').map((b) => b.replace(/^[\s>*\-•]+/, '').replace(/\*\*/g, '').trim());
  const hasil = { ada: false, skor: {}, prioritas: [], salah: [], kode: '', kodeCocok: true, tebakan: false, galat: [] };

  // Blok terakhir yang skornya berisi angka. Prompt yang ikut tertempel berisi "<score>", jadi tidak terpilih.
  const awalSkor = baris.map((b, i) => (/^(?:skor|scores?)\s*[:=]/i.test(b) ? i : -1)).filter((i) => i >= 0);
  const letak = awalSkor.findLast((i) => kriteria.some((k) => typeof cariSkor(` ${gabung(baris, i)}`, k) === 'number'));
  let sumber = '';
  if (letak !== undefined) {
    sumber = ` ${gabung(baris, letak)}`;
    let a = letak, z = letak;
    while (a > 0 && letak - a < 4 && /^(v|id|scores)\b/i.test(baris[a - 1])) a--;
    while (z < baris.length - 1 && !/^(?:v\s*:|id\s*:)/i.test(baris[z + 1])) z++;
    const blok = baris.slice(a, z + 1);
    hasil.kode = kupas((blok.find((b) => /^id\s*[:=]/i.test(b)) || '').replace(/^id\s*[:=]/i, ''));
    const p = blok.findIndex((b) => /^(?:prioritas|priorit(?:y|ies))\s*[:=]/i.test(b));
    if (p >= 0) hasil.prioritas = gabung(blok, p).replace(/^[^:=]+[:=]/, '').split(/\s*\|\s*/).map(kupas).filter(Boolean).slice(0, 5);
    for (const b of blok) {
      const m = /^(?:salah|errors?|mistakes?)\s*[:=]\s*(.+?)\s*(?:=>|->|→|⇒)\s*(.+)$/i.exec(b);
      if (!m) continue;
      const [benar, jenis] = potongJenis(m[2]);
      const s = { salah: kupas(m[1]), benar: kupas(benar), jenis };
      if (s.salah && s.benar && s.salah !== s.benar && !/^sentence or phrase/i.test(s.salah)) hasil.salah.push(s);
    }
    hasil.salah = hasil.salah.slice(0, 12);
  } else hasil.tebakan = true;

  for (const k of kriteria) {
    let n = sumber ? cariSkor(sumber, k) : cariSkor(teks, k, true);
    if (n === undefined && kriteria.length === 1) n = Number(/(?:skor|score)[^\d\n<]{0,20}(\d+(?:[.,]\d+)?)/i.exec(sumber || teks)?.[1]?.replace(',', '.') ?? NaN);
    if (n === undefined || Number.isNaN(n)) { hasil.galat.push({ jenis: 'kurang', kriteria: k }); continue; }
    if (n !== null && (n < min || n > max)) { hasil.galat.push({ jenis: 'rentang', kriteria: k, nilai: n }); continue; }
    hasil.skor[k] = n === null ? null : Math.floor(n * 2) / 2;
  }
  hasil.ada = Object.values(hasil.skor).some((n) => n !== null) && (!hasil.tebakan || !hasil.galat.length);
  hasil.kodeCocok = !kode || !hasil.kode || hasil.kode.toLowerCase() === kode.toLowerCase();
  return hasil;
}
/** Baris yang terpotong ke bawah digabung sampai label berikutnya. */
function gabung(baris, i) {
  let s = baris[i];
  for (let j = i + 1; j < baris.length && baris[j] && !/^(?:v|id|skor|scores?|prioritas|priorit\w+|salah|errors?|mistakes?)\s*[:=]/i.test(baris[j]) && !/^[=~]{3}/.test(baris[j]); j++) s += ` ${baris[j]}`;
  return s;
}
