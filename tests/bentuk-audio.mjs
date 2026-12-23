// Pemeriksaan paket beraudio: naskah, suara, urutan bukti, dan kecocokan MP3 dengan naskahnya. Bentuknya di SPEC 5.2.
import { createHash } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { AKAR } from '../alat/umum.mjs';
import { PANJANG, TES } from '../js/format-tes.js';
import { hitungKata } from '../js/util.js';

/** Suara Kokoro yang mutunya cukup. Huruf pertama: a Amerika, b Inggris. Huruf kedua: f perempuan, m laki-laki. */
export const SUARA = ['af_heart', 'af_bella', 'af_nicole', 'af_sarah', 'af_kore', 'am_michael', 'am_fenrir', 'am_puck', 'bf_emma', 'bf_isabella', 'bm_george', 'bm_fable', 'bm_lewis'];
/** Sidik naskah, sama persis dengan sidik() di alat/buat-audio.py. */
export const sidikNaskah = (p) => createHash('sha256').update(p.teks.map((x) => `${x.p}|${Object.entries(x.suara).map(([a, b]) => `${a}=${b}`).sort().join(',')}|${x.isi}`).join('\n')).digest('hex').slice(0, 16);

const SATUAN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const ANGKA = Array.from({ length: 51 }, (_, n) => (n < 20 ? SATUAN[n] : `${['twenty', 'thirty', 'forty', 'fifty'][Math.floor(n / 10) - 2]}${n % 10 ? `-${SATUAN[n % 10]}` : ''}`));
const JEDA = /^\(jeda (\d+(?:\.\d)?)\)$/;
export function periksaAudio(p, salah) {
  const kel = TES[p.tes?.[0]]?.keluarga;
  for (const x of p.teks || []) {
    const di = (pesan) => salah(`teks ${x.p}: ${pesan}`);
    if (!/^[a-z0-9-]+$/.test(x.p)) di('p hanya boleh huruf kecil, angka, dan tanda hubung karena menjadi nama berkas');
    const baris = x.isi.split('\n');
    const dipakai = new Set();
    for (const b of baris) {
      if (JEDA.test(b)) continue;
      const m = /^([A-Z][\w .']{0,30}): (\S.*)$/.exec(b);
      if (!m) { di(`baris "${b.slice(0, 40)}" harus "Nama: kalimat" atau "(jeda 20)"`); continue; }
      dipakai.add(m[1]);
      if (!x.suara?.[m[1]]) di(`pembicara "${m[1]}" belum punya suara`);
      if (/[…–—*_#<>{}[\]]|\d{5,}/.test(m[2])) di(`"${b.slice(0, 50)}" memuat lambang atau angka panjang yang sering salah dibaca. Tulis seperti diucapkan`);
    }
    for (const [n, s] of Object.entries(x.suara || {})) { if (!SUARA.includes(s)) di(`suara "${s}" tidak ada di daftar`); if (!dipakai.has(n)) di(`suara untuk "${n}" tidak dipakai`); }
    if (new Set(Object.values(x.suara || {})).size !== Object.keys(x.suara || {}).length) di('dua pembicara memakai suara yang sama');
  }
  if (p.bagian === 'listening' && kel === 'ielts') {
    const batas = PANJANG['ielts/listening'];
    const isi = (p.teks[0]?.isi || '').split('\n').filter((b) => !b.startsWith('Narrator: ') && !JEDA.test(b)).map((b) => b.replace(/^[^:]+: /, '')).join(' ');
    const n = hitungKata(isi), nomor = p.soal.reduce((a, s) => a + (s.pilih || 1), 0);
    if (p.teks.length !== 1) salah('IELTS Listening: satu paket satu audio');
    if (n < batas.kata[0] || n > batas.kata[1]) salah(`naskah ${n} kata, seharusnya ${batas.kata.join(' sampai ')}`);
    if (nomor !== batas.soal[0]) salah(`${nomor} nomor soal, seharusnya ${batas.soal[0]}`);
    const sebut = [...(p.teks[0]?.isi || '').matchAll(/^Narrator: .*?questions ([a-z-]+) to ([a-z-]+)/gm)].flatMap((m) => [ANGKA.indexOf(m[1]), ANGKA.indexOf(m[2])]);
    const awal = (p.ke - 1) * batas.soal[0] + 1, akhir = p.ke * batas.soal[0];
    if (Math.min(...sebut) !== awal || Math.max(...sebut) !== akhir) salah(`narator menyebut nomor ${Math.min(...sebut)} sampai ${Math.max(...sebut)}, sedangkan bagian ${p.ke} bernomor ${awal} sampai ${akhir}`);
    let lalu = -1;
    for (const s of p.soal) { const di = p.teks[0].isi.indexOf(s.bukti?.kutip); if (di < lalu) salah(`soal ${s.id}: jawabannya terdengar sebelum jawaban soal sebelumnya`); lalu = Math.max(lalu, di); }
  }
  if (p.bagian === 'listening' && TES[p.tes?.[0]]?.bagian.listening.tanyaDiAudio) { // pertanyaannya diucapkan narator, lalu diam untuk menjawab
    let n = TES[p.tes[0]].bagian.listening.awal[p.ke - 1];
    for (const s of p.soal) {
      const baris = (p.teks.find((x) => x.p === s.p)?.isi || '').split('\n'), ucap = `Narrator: ${p.ke > 2 ? `Number ${ANGKA[n]}. ` : ''}${s.tanya}`, i = baris.indexOf(ucap);
      if (i < 0) salah(`soal ${s.id}: narator harus mengucapkan "${ucap}"`);
      else if (!/^\(jeda 1[0-5]\)$/.test(baris[i + 1])) salah(`soal ${s.id}: setelah pertanyaannya harus ada (jeda 12)`);
      n++;
    }
    for (const x of p.teks) if (Object.values(x.suara || {}).some((v) => !v.startsWith('a'))) salah(`teks ${x.p}: TOEFL memakai suara Amerika`);
  }
  if (p.soal[0].jenis === 'ulang') {
    const { kata, soal } = PANJANG['ibt/ulang'];
    if (p.soal.length !== soal[0]) salah(`${p.soal.length} kalimat, seharusnya ${soal[0]}`);
    for (const s of p.soal) {
      const x = p.teks.find((y) => y.p === s.p), n = hitungKata(s.tanya);
      if (x?.isi.replace(/^[^:]+: /, '') !== s.tanya) salah(`soal ${s.id}: kalimatnya berbeda dengan naskah audio`);
      if (n < kata[0] || n > kata[1]) salah(`soal ${s.id}: ${n} kata, seharusnya ${kata.join(' sampai ')}`);
    }
  }
  // audionya sudah dibuat, atau wajib ada karena sudah tayang
  if (!p.audio) { if (p.status === 'tayang') salah('audionya belum dibuat (alat/buat-audio.py)'); return; }
  if (p.audio.sidik !== sidikNaskah(p)) salah('naskah berubah setelah audionya dibuat. Jalankan alat/buat-audio.py lagi');
  for (const x of p.teks) {
    const f = join(AKAR, 'audio', p.id, `${x.p}.mp3`);
    if (!existsSync(f)) { salah(`audio/${p.id}/${x.p}.mp3 tidak ada`); continue; }
    if (!(x.detik > 0) || x.waktu?.length !== x.isi.split('\n').length) salah(`teks ${x.p}: detik atau waktu tiap baris belum terisi`);
    const kira = statSync(f).size / 6000; // 48 kbps = 6000 byte per detik
    if (Math.abs(kira - x.detik) > 2) salah(`audio/${p.id}/${x.p}.mp3 lamanya sekitar ${kira.toFixed(0)} detik, tercatat ${x.detik}`);
  }
}
