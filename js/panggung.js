// Panggung 3D di kanvas untuk dunia.js: diputar dengan geseran, diketuk untuk rinciannya. Diam bila tidak ada yang bergerak, supaya hemat baterai.
import { DUNIA, PENUH, kristal, menara, pulau, tonggakBerikut } from './dunia.js';
import { ikon } from './ikon.js';
import { bahasa, t } from './teks.js';
import { ganti, h } from './util.js';

const TINGGI = 184, LAMA = 520, SEMUA = 1400, LOMPAT = 420;
export const tenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pernah = new Set(); // benda yang sudah pernah tumbuh: yang tumbuh lagi hanya yang baru atau berubah
const pegas = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const warnai = (hex, terang) => `rgb(${[1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(terang < 1 ? c * terang : c + (255 - c) * (terang - 1)); }).join(' ')})`;
const didalam = (poli, x, y) => { let ya = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) if ((poli[i][1] > y) !== (poli[j][1] > y) && x < ((poli[j][0] - poli[i][0]) * (y - poli[i][1])) / (poli[j][1] - poli[i][1]) + poli[i][0]) ya = !ya; return ya; };

/** Satu adegan. saatKetuk(id) dipanggil dengan id benda, atau null. */
function panggung(saatKetuk) {
  const kanvas = h('canvas', { class: 'panggung', tabindex: '0', role: 'img' });
  const g = kanvas.getContext('2d');
  let adegan = null, putar = 0, miring = 0.5, laju = 0, lebar = 0, mulai = 0, tumbuh = new Map(), lompat = null, bingkai = 0, poligon = [];

  function skala(b, kini) {
    const ke = tumbuh.get(b.kunci);
    return ke === undefined ? 1 : Math.max(0.001, pegas(jepit((kini - mulai - ke) / LAMA, 0, 1)));
  }
  function gambar(kini) {
    const f = Math.min(lebar / adegan.lebar, TINGGI / adegan.tinggi), jauh = 9, [cy, sy, cp, sp] = [Math.cos(putar), Math.sin(putar), Math.cos(miring), Math.sin(miring)];
    const lihat = ([x, y0, z]) => { const y = y0 - adegan.tengah, a = x * cy + z * sy, b = z * cy - x * sy; return [a, y * cp - b * sp, b * cp + y * sp]; }; // z mendekati mata
    const naik = lompat ? Math.sin(Math.PI * jepit((kini - lompat.sejak) / LOMPAT, 0, 1)) * 0.3 : 0;
    g.clearRect(0, 0, lebar, TINGGI);
    poligon = [];
    const urut = adegan.benda.map((b) => ({ b, z: lihat(b.pusat)[2] })).sort((p, q) => p.b.lapis - q.b.lapis || p.z - q.z || (p.b.bagian || 0) - (q.b.bagian || 0));
    for (const { b } of urut) {
      const s = skala(b, kini), y = lompat && b.id === lompat.id ? naik : 0;
      const titik = b.titik.map((p) => lihat(p.map((v, i) => b.alas[i] + (v - b.alas[i]) * s + (i === 1 ? y : 0))));
      const layar = titik.map(([a, c, z]) => { const k = (f * jauh) / (jauh - z); return [lebar / 2 + a * k, TINGGI / 2 - c * k]; });
      for (const x of b.sisi) {
        const p = x.t.map((i) => layar[i]);
        let luas = 0;
        for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; luas += p[i][0] * q[1] - q[0] * p[i][1]; }
        if (luas >= 0) continue; // membelakangi mata
        const [a, c, d] = x.t.map((i) => titik[i]), u = c.map((v, i) => v - a[i]), v = d.map((w, i) => w - a[i]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], cahaya = (n[0] * -0.42 + n[1] * 0.72 + n[2] * 0.55) / (Math.hypot(...n) || 1);
        g.beginPath(); p.forEach(([i, j], k) => (k ? g.lineTo(i, j) : g.moveTo(i, j))); g.closePath();
        g.fillStyle = g.strokeStyle = warnai(x.w, 0.62 + 0.5 * Math.max(0, cahaya));
        g.lineWidth = 0.7; g.lineJoin = 'round'; g.fill(); g.stroke(); // garis tipis menutup celah antarsisi
        poligon.push({ p, id: x.id });
      }
    }
  }
  function jalan() { if (!bingkai) bingkai = requestAnimationFrame(langkah); }
  function langkah(kini) {
    bingkai = 0;
    if (!kanvas.isConnected || !adegan || !lebar) return;
    if (!mulai) mulai = kini;
    if (lompat && !lompat.sejak) lompat.sejak = kini;
    putar += laju; laju *= 0.93;
    if (Math.abs(laju) < 0.0008) laju = 0;
    if (lompat && kini - lompat.sejak > LOMPAT) lompat = null;
    if (kini - mulai > SEMUA) tumbuh.clear();
    gambar(kini);
    if (laju || lompat || tumbuh.size) jalan();
  }
  new ResizeObserver(([e]) => {
    lebar = Math.round(e.contentRect.width);
    const d = Math.min(2, devicePixelRatio || 1);
    kanvas.width = lebar * d; kanvas.height = TINGGI * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (adegan && lebar) gambar(performance.now()); // kanvas menjadi kosong setelah ukurannya diubah
    jalan();
  }).observe(kanvas);

  // geser mendatar memutar; geser tegak tetap menggulung halaman (touch-action di CSS)
  let jari = null;
  kanvas.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; jari = { id: e.pointerId, x: e.clientX, y: e.clientY, jarak: 0 }; laju = 0; kanvas.setPointerCapture(e.pointerId); });
  kanvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== jari?.id) return;
    const dx = e.clientX - jari.x, dy = e.clientY - jari.y;
    jari.jarak += Math.abs(dx) + Math.abs(dy); jari.x = e.clientX; jari.y = e.clientY;
    if (jari.jarak < 6) return;
    putar += dx * 0.011; laju = tenang() ? 0 : jepit(dx * 0.011, -0.16, 0.16);
    if (e.pointerType === 'mouse') miring = jepit(miring + dy * 0.008, 0.18, 1.1);
    jalan();
  });
  kanvas.addEventListener('pointerup', (e) => {
    if (e.pointerId !== jari?.id) return;
    const ketuk = jari.jarak < 6; jari = null;
    if (!ketuk) return;
    const r = kanvas.getBoundingClientRect(), kena = poligon.findLast((x) => didalam(x.p, e.clientX - r.left, e.clientY - r.top));
    if (kena?.id && !tenang()) { lompat = { id: kena.id, sejak: 0 }; jalan(); }
    saatKetuk(kena?.id ?? null);
  });
  kanvas.addEventListener('pointercancel', () => { jari = null; });
  kanvas.addEventListener('keydown', (e) => {
    const arah = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
    if (!arah) return;
    e.preventDefault(); putar += arah[0]; miring = jepit(miring + arah[1], 0.18, 1.1); jalan();
  });
  return {
    kanvas,
    tampilkan(baru, label) {
      adegan = baru; putar = baru.putar; laju = 0; lompat = null; mulai = 0;
      kanvas.setAttribute('aria-label', label);
      const segar = baru.benda.filter((b) => b.lapis === 1 && !pernah.has(b.kunci));
      tumbuh = new Map(tenang() ? [] : segar.map((b, i) => [b.kunci, i * Math.min(70, (SEMUA - LAMA - 80) / segar.length)]));
      for (const b of segar) pernah.add(b.kunci);
      jalan();
    },
  };
}

/** Dunia belajar di Hari Ini. hari: [{ tgl, ada, menit }], jumlah: hari belajar seluruhnya, bagian dan latihan: lihat kristal(). */
export function duniaBelajar({ hari, jumlah, bagian, latihan }) {
  const namaHari = (tgl) => new Date(`${tgl}T12:00:00Z`).toLocaleDateString(bahasa() === 'en' ? 'en-GB' : 'id-ID', { weekday: 'long', timeZone: 'UTC' });
  const ket = h('p', { class: 'dunia-ket', role: 'status' });
  const legenda = h('ul', { class: 'dunia-legenda' });
  const lanjut = tonggakBerikut(jumlah), dilatih = bagian.filter((b) => latihan[b]).length;
  const ringkas = {
    menara: () => t('hariIni.tangga', { n: hari.filter((x) => x.ada).length }),
    pulau: () => [t('dunia.hari', { n: jumlah }), lanjut ? t('dunia.lanjut', { n: lanjut.sisa, benda: t(`dunia.${lanjut.jenis}`).toLowerCase() }) : t(jumlah >= PENUH ? 'dunia.penuh' : 'dunia.lengkap')].join(' '),
    kristal: () => t('dunia.dilatih', { n: dilatih, dari: bagian.length }),
  };
  const rinci = {
    menara: (id) => { const x = hari.find((y) => y.tgl === id); return x.ada ? t('dunia.menitHari', { hari: namaHari(id), n: Math.max(1, Math.round(x.menit)) }) : t('dunia.hariKosong', { hari: namaHari(id) }); },
    pulau: (id) => { const [ke, jenis] = id.split('|'); return t('dunia.muncul', { benda: t(`dunia.${jenis}`), n: ke }); },
    kristal: (id) => (latihan[id] ? t('dunia.bagianDilatih', { bagian: t(`bagian.${id}`), n: latihan[id] }) : t('dunia.bagianBelum', { bagian: t(`bagian.${id}`) })),
  };
  const buat = { menara: () => menara(hari), pulau: () => pulau(jumlah), kristal: () => kristal(bagian, latihan) };
  let kini = localStorage.getItem('scores.dunia');
  if (!DUNIA.includes(kini)) kini = 'menara';
  const p = panggung((id) => { ket.textContent = id ? rinci[kini](id) : ringkas[kini](); });
  const tombol = DUNIA.map((k) => h('button', { type: 'button', onclick: () => { kini = k; localStorage.setItem('scores.dunia', k); gambar(); } }, t(`dunia.nama.${k}`)));
  function gambar() {
    DUNIA.forEach((k, i) => tombol[i].setAttribute('aria-pressed', String(k === kini)));
    ket.textContent = ringkas[kini]();
    ganti(legenda, kini === 'kristal' && bagian.map((b) => h('li', { class: latihan[b] ? `b-${b}` : 'belum' }, ikon(b, 18), t(`bagian.${b}`))));
    legenda.hidden = kini !== 'kristal';
    p.tampilkan(buat[kini](), `${t('dunia.label', { nama: t(`dunia.nama.${kini}`) })} ${ringkas[kini]()}`);
  }
  gambar();
  return h('div', { class: 'dunia' }, h('div', { class: 'dunia-pilih', role: 'group', 'aria-label': t('dunia.pilih') }, tombol), p.kanvas, ket, legenda);
}
