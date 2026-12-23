// Membacakan teks bahasa Inggris dengan suara bawaan perangkat (speechSynthesis). Tidak mengirim apa pun ke server SCORES.
const S = window.speechSynthesis;
export const bisaBicara = !!S && typeof SpeechSynthesisUtterance !== 'undefined';
let suara = [];
const muat = () => { suara = S?.getVoices() || []; };
if (bisaBicara) { muat(); S.addEventListener?.('voiceschanged', muat); }

const pilih = (aksen) => { const cocok = suara.filter((v) => v.lang.replace('_', '-') === aksen); return cocok.find((v) => /natural|premium|enhanced|google/i.test(v.name)) || cocok[0] || suara.find((v) => v.lang.startsWith('en')) || null; };
let akhiri = null;
export const berhentiBicara = () => { if (!bisaBicara) return; S.cancel(); akhiri?.(true); };
/** Panggilan pertama harus dari ketukan (iPhone). Resolve true bila selesai dibacakan, false bila tidak bisa. */
export function bicara(teks, { aksen = 'en-GB', laju = 0.95 } = {}) {
  if (!bisaBicara) return Promise.resolve(false);
  berhentiBicara();
  return new Promise((selesai) => {
    const ok = (v) => { clearTimeout(jaga); clearTimeout(batas); if (akhiri === ok) akhiri = null; selesai(v); };
    akhiri = ok;
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = aksen; u.rate = laju; u.voice = pilih(aksen);
    let mulai = false;
    const jaga = setTimeout(() => { if (!mulai) { S.cancel(); ok(false); } }, 2500); // sebagian perangkat diam tanpa galat
    const batas = setTimeout(() => ok(mulai), 4000 + teks.length * 120);
    u.onstart = () => { mulai = true; };
    u.onend = () => ok(mulai);
    u.onerror = () => ok(false);
    S.speak(u);
  });
}
