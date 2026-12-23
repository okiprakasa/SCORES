// Lencana kebiasaan dan berkas pengingat kalender. Logika murni: tanggal dan jam masuk sebagai parameter.
import { beruntun } from './rencana.js';

/** Hari beruntun terpanjang yang pernah dicapai. */
export const beruntunTerbaik = (tgl) => [...new Set(tgl)].reduce((a, t) => Math.max(a, beruntun(tgl, t)), 0);

/** Lencana untuk kebiasaan, bukan untuk skor (SPEC 6). [{ id, n, target, dapat }]. */
export function lencana({ kerja, tulisan, bicara, kata }) {
  const terbaik = beruntunTerbaik(kerja.map((k) => k.tgl));
  const simulasi = new Set(kerja.filter((k) => k.mode === 'tes').map((k) => (k.gabungan ? `${k.tgl}|${k.gabungan}` : k.id))).size; // satu simulasi bisa tercatat per paket
  return [
    ['tulisan1', tulisan.length, 1], ['bicara1', bicara.length, 1], ['kata50', kata.length, 50], ['beruntun7', terbaik, 7],
    ['tes3', simulasi, 3], ['tulisan10', tulisan.length, 10], ['kata200', kata.length, 200], ['beruntun30', terbaik, 30],
  ].map(([id, n, target]) => ({ id, n: Math.min(n, target), target, dapat: n >= target }));
}

const HARI = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const lipat = (baris) => baris.match(/.{1,70}/gu).join('\r\n ');
const aman = (s) => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
/**
 * Pengingat belajar berulang untuk aplikasi kalender mana pun. Waktunya mengambang: selalu jam setempat.
 * hari: [0..6], 0 = Minggu. mulai: YYYY-MM-DD. sampai: tanggal tes, atau null.
 */
export function buatKalender({ judul, ket, alamat, jam, hari, menit, mulai, sampai = null, kode }) {
  const ringkas = (t) => t.replaceAll('-', '');
  let awal = mulai; // kejadian pertama harus jatuh pada salah satu hari yang dipilih
  for (let i = 0; i < 7 && !hari.includes(new Date(`${awal}T12:00:00Z`).getUTCDay()); i++) awal = new Date(Date.parse(`${awal}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SCORES//Pengingat//ID', 'BEGIN:VEVENT', `UID:${kode}@scores`, `DTSTAMP:${ringkas(mulai)}T000000Z`,
    `DTSTART:${ringkas(awal)}T${jam.replace(':', '')}00`, `DURATION:PT${menit}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${[...hari].sort().map((h) => HARI[h]).join(',')}${sampai && sampai > awal ? `;UNTIL=${ringkas(sampai)}T235959` : ''}`,
    `SUMMARY:${aman(judul)}`, `DESCRIPTION:${aman(ket)}`, `URL:${alamat}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${aman(judul)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR',
  ].map(lipat).join('\r\n') + '\r\n';
}
