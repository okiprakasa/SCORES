// Merekam suara dengan MediaRecorder. Rekaman hanya disimpan di perangkat (store rekaman) dan tidak pernah dikirim.
import { db } from './db.js';
import { geser, id, tanggal } from './util.js';

const JENIS = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
export const jenisRekaman = () => (typeof MediaRecorder === 'undefined' ? null : JENIS.find((j) => MediaRecorder.isTypeSupported(j)) ?? '');
export const bisaRekam = () => jenisRekaman() !== null && !!navigator.mediaDevices?.getUserMedia;
export const akhiran = (jenis) => (/mp4|m4a|aac/.test(jenis) ? 'm4a' : /ogg/.test(jenis) ? 'ogg' : /mpeg|mp3/.test(jenis) ? 'mp3' : /wav/.test(jenis) ? 'wav' : 'webm');

/** Minta mikrofon. Harus dipanggil langsung dari ketukan, tanpa await sebelumnya. */
export const mintaMikrofon = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
export const lepas = (aliran) => aliran?.getTracks().forEach((x) => x.stop());

/** Mulai merekam. henti() resolve { blob, detik }, atau null bila tidak ada suara yang tersimpan. */
export function mulaiRekam(aliran) {
  const jenis = jenisRekaman();
  const p = new MediaRecorder(aliran, jenis ? { mimeType: jenis, audioBitsPerSecond: 48000 } : undefined);
  const potongan = [];
  const awal = performance.now();
  let galat = null;
  p.ondataavailable = (e) => { if (e.data?.size) potongan.push(e.data); };
  p.onerror = (e) => { galat = e.error || new Error('perekam berhenti'); };
  p.start(1000); // tiap detik, supaya rekaman tetap ada walaupun perekamnya terputus
  return {
    henti: () => new Promise((ok, gagal) => {
      const selesai = () => {
        if (galat && !potongan.length) { gagal(galat); return; }
        const blob = new Blob(potongan, { type: p.mimeType || jenis || 'audio/mp4' });
        ok(blob.size > 400 ? { blob, detik: Math.round((performance.now() - awal) / 1000) } : null);
      };
      if (p.state === 'inactive') { selesai(); return; }
      p.onstop = selesai;
      p.stop();
    }),
  };
}

const HARI = 30;
export async function simpanRekaman({ blob, detik }, ket = {}) {
  const r = { id: id(), blob, jenis: blob.type, detik, tgl: tanggal(), simpan: false, ...ket };
  await db.simpan('rekaman', r);
  return r.id;
}
/** Hapus rekaman yang lebih tua dari 30 hari, kecuali yang ditandai simpan. */
export async function bersihkanRekaman() {
  const batas = geser(tanggal(), -HARI);
  for (const r of await db.semua('rekaman')) if (!r.simpan && r.tgl < batas) await db.hapus('rekaman', r.id);
}
/** Teks otomatis dari browser, bila tersedia. Suaranya dapat dikirim ke Google atau Apple. */
export const Pengenal = window.SpeechRecognition || window.webkitSpeechRecognition || null;
