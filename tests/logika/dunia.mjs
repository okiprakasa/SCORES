import { PENUH, TONGGAK, WARNA, isiPulau, kristal, menara, pulau, tonggakBerikut } from '../../js/dunia.js';

export default ({ sama, benar }) => {
  const hari = [...Array(7)].map((_, i) => ({ tgl: `2027-01-0${i + 1}`, ada: i > 2, menit: i * 10 }));
  const adegan = { menara: menara(hari), pulau: pulau(PENUH), kristal: kristal(['listening', 'reading', 'writing', 'speaking'], { writing: 2 }), 'kristal ITP': kristal(['listening', 'structure', 'reading'], {}) };
  // sisi yang urutannya terbalik akan bolong di layar: arah luarnya harus menjauhi pusat benda
  for (const [nama, a] of Object.entries(adegan)) for (const b of a.benda) {
    const tengah = [0, 1, 2].map((i) => b.titik.reduce((n, p) => n + p[i], 0) / b.titik.length);
    const salah = b.sisi.filter((s) => {
      const [p, q, r] = s.t.map((i) => b.titik[i]), u = q.map((v, i) => v - p[i]), v = r.map((w, i) => w - p[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      return n.reduce((x, w, i) => x + w * (p[i] - tengah[i]), 0) <= 0;
    });
    benar(`${nama}: semua sisi ${b.kunci} menghadap luar`, !salah.length, JSON.stringify(salah[0]));
  }
  const balok = adegan.menara.benda.filter((b) => b.id), puncak = (b) => Math.max(...b.titik.map((p) => p[1]));
  sama('menara: tujuh balok', balok.length, 7);
  benar('menara: makin lama belajar makin tinggi', puncak(balok[6]) > puncak(balok[3]) && puncak(balok[3]) > puncak(balok[0]));
  sama('menara: hari tanpa latihan tidak kuning', balok[0].sisi[0].w, WARNA.kosong);
  sama('pulau kosong', isiPulau(0), []);
  for (const [jenis, ke] of Object.entries(TONGGAK)) sama(`pulau: ${jenis} pada hari ke-${ke}`, isiPulau(PENUH)[ke - 1].jenis, jenis);
  benar('pulau: semua benda punya tempat, juga setelah penuh', isiPulau(PENUH + 100).length === PENUH && isiPulau(PENUH).every((x) => x.di?.length === 2));
  sama('pulau: tidak ada dua benda di tempat yang sama', new Set(isiPulau(PENUH).map((x) => x.di.join())).size, PENUH);
  sama('pulau: benda lama tidak berpindah', isiPulau(12), isiPulau(30).slice(0, 12));
  sama('tonggak berikutnya', [tonggakBerikut(0), tonggakBerikut(5), tonggakBerikut(30)], [{ jenis: 'rumah', sisa: 5 }, { jenis: 'mercusuar', sisa: 9 }, null]);
  sama('kristal: hanya bagian yang dilatih menyala', [...new Set(adegan.kristal.benda.flatMap((b) => b.sisi).filter((s) => s.w === WARNA.writing).map((s) => s.id))], ['writing']);
};
