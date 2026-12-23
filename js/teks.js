// Teks layar dua bahasa: t('hariIni.mulai'), t('umum.menit', { n: 5 }). Isinya di teks-id.js dan teks-en.js.
import id from './teks-id.js';
import en from './teks-en.js';

const KAMUS = { id, en };
const KUNCI = 'scores.bahasa';
let kini = localStorage.getItem(KUNCI) === 'en' ? 'en' : 'id';
export const bahasa = () => kini;
export function setBahasa(b) {
  kini = b === 'en' ? 'en' : 'id';
  localStorage.setItem('scores.bahasa', kini);
  document.documentElement.lang = kini;
}
export function t(kunci, isi = {}) {
  const v = kunci.split('.').reduce((o, k) => o?.[k], KAMUS[kini]);
  if (typeof v !== 'string') { console.warn(`teks tidak ada: ${kunci}`); return kunci; }
  return v.replace(/\{(\w+)\}/g, (_, k) => isi[k] ?? '');
}
/** Pilih dari isi dua bahasa di berkas soal: { id, en }. */
export const dwi = (o) => o?.[kini] || o?.id || o?.en || '';
