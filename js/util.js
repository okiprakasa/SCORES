// Alat kecil bersama: membuat elemen tanpa innerHTML, tanggal, salin, unduh, dan dialog.
export const $ = (s, di = document) => di.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Elemen dari teks biasa: h('button', { class: 'tombol', onclick }, 'Mulai'). Anak berupa teks selalu aman. */
export function h(tag, sifat = {}, ...anak) {
  const svg = /^(svg|path|g|line|rect|circle|text|polyline|title|defs|marker)$/.test(tag);
  const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(sifat || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'gaya') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k in el && !svg && !['list', 'form', 'role'].includes(k) && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  return tambah(el, ...anak);
}
// append dan replaceChildren bawaan menampilkan tulisan "false" dan "[object ...]", jadi hanya dipakai di sini
const anakSah = (anak) => anak.flat(Infinity).filter((a) => a != null && a !== false);
export const tambah = (el, ...anak) => { el.append(...anakSah(anak)); return el; };
export const ganti = (el, ...anak) => { el.replaceChildren(...anakSah(anak)); return el; };

// ---- tanggal: selalu YYYY-MM-DD menurut waktu perangkat
export const tanggal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const geser = (tgl, n) => { const d = new Date(`${tgl}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const selisih = (a, b) => Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / 864e5);
/** Cegah layar padam selama latihan. Mengembalikan fungsi untuk melepasnya. */
export function layarNyala() {
  let kunci = null, lepas = false;
  const minta = () => { if (!document.hidden && !lepas) navigator.wakeLock?.request('screen').then((k) => { kunci = k; if (lepas) k.release(); }, () => {}); };
  document.addEventListener('visibilitychange', minta); // browser melepasnya setiap kali aplikasi ditinggalkan
  minta();
  return () => { lepas = true; document.removeEventListener('visibilitychange', minta); kunci?.release().catch(() => {}); };
}
export const megabyte = (byte) => (byte / 1048576).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const tglPendek = (tgl, bahasa) => new Date(`${tgl}T12:00:00Z`).toLocaleDateString(bahasa === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const tglPanjang = (tgl, bahasa) => new Date(`${tgl}T12:00:00Z`).toLocaleDateString(bahasa === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const id = () => [...crypto.getRandomValues(new Uint8Array(10))].map((x) => x.toString(36).padStart(2, '0')).join('').slice(0, 16);
export const jam = (detik) => `${Math.floor(Math.max(0, detik) / 60)}:${String(Math.floor(Math.max(0, detik) % 60)).padStart(2, '0')}`;
export const hitungKata = (s) => (String(s).match(/[\p{L}\p{N}]+(?:[’'\-.,][\p{L}\p{N}]+)*/gu) || []).length;
export const jeda = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Salin ke papan klip. Dipanggil langsung dari ketukan. */
export async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); return true; } catch {
    const a = h('textarea', { class: 'sembunyi', readonly: true });
    a.value = teks;
    document.body.append(a); a.select();
    const ok = document.execCommand('copy');
    a.remove();
    return ok;
  }
}
export function unduh(nama, blob) {
  const a = h('a', { href: URL.createObjectURL(blob), download: nama });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30e3);
}

/** Pesan singkat di bawah layar. */
export function kabar(teks, { lama = 3500 } = {}) {
  let el = $('#kabar');
  if (!el) document.body.append(el = h('div', { id: 'kabar', role: 'status' }));
  el.textContent = teks;
  el.classList.add('tampak');
  clearTimeout(kabar.jam);
  kabar.jam = setTimeout(() => el.classList.remove('tampak'), lama);
}
/** Dialog. pilihan: [{ teks, nilai, utama, bahaya }]. Resolve nilai yang diketuk, atau null bila ditutup. */
export function dialog(judul, isi, pilihan) {
  return new Promise((ok) => {
    const d = h('dialog', { class: 'dialog', 'aria-label': judul });
    const tutup = (v) => { d.close(); d.remove(); ok(v); };
    d.append(h('h2', {}, judul), h('div', { class: 'dialog-isi' }, isi),
      h('div', { class: 'dialog-tombol' }, pilihan.map((p) => h('button', { type: 'button', class: `tombol ${p.utama ? 'utama' : ''} ${p.bahaya ? 'bahaya' : ''}`, onclick: () => tutup(typeof p.nilai === 'function' ? p.nilai() : p.nilai) }, p.teks))));
    d.addEventListener('cancel', (e) => { e.preventDefault(); tutup(null); });
    document.body.append(d);
    d.showModal();
  });
}
