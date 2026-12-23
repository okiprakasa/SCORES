// Setelah menulis atau bicara: rekaman, contoh jawaban, daftar periksa, dan penilaian lewat chatbot.
// Alamat: #/nilai/tulisan/<id> atau #/nilai/bicara/<id>.
import { buka, segarkan } from './app.js';
import { bacaHasil } from './baca-hasil.js';
import { catatSalahBahasa, catatSkor } from './catat.js';
import { db } from './db.js';
import { TES } from './format-tes.js';
import { gambarSoal } from './fitur-tulis.js';
import { ikon } from './ikon.js';
import { angkaSkor, kepala, paragraf, pilihanSatu } from './komponen.js';
import { bukaPaket } from './konten.js';
import { bandKriteria, skorTugasIbt } from './konversi.js';
import { KRITERIA, kriteriaUntuk, promptNilai, promptSuara } from './prompt.js';
import { Pengenal, akhiran, simpanRekaman } from './rekam.js';
import { tombolSimulasi } from './simulasi.js';
import { bahasa, dwi, t } from './teks.js';
import { dialog, ganti, h, hitungKata, jam, kabar, salin, tambah, tanggal, tglPanjang, unduh } from './util.js';

const CHATBOT = [['Claude', 'https://claude.ai/new'], ['ChatGPT', 'https://chatgpt.com/'], ['Gemini', 'https://gemini.google.com/app'], ['lain', null]];
const kodeDari = (x) => x.id.slice(0, 5).toUpperCase();
/** Skor bagian dari skor kriteria, atau null bila belum ada yang dinilai. */
export function skorDari(tes, bagian, skor) {
  if (TES[tes].holistik) return skor.Tugas == null ? null : skorTugasIbt(bagian, skor.Tugas);
  return bandKriteria(skor);
}

function kartuHasil(x) {
  const n = x.hasil.at(-1);
  if (!n) return null;
  const skala = TES[x.tes].kriteria;
  return h('section', { class: `sorot b-${x.bagian}` },
    h('div', { class: 'hitung' }, h('b', {}, angkaSkor(n.skorBagian, x.tes)), h('span', {}, t('nilai.perkiraan', { nama: n.chatbot === 'lain' ? 'chatbot' : n.chatbot }), h('br'), h('span', { class: 'kecil' }, tglPanjang(n.tgl, bahasa())))),
    h('ul', { class: 'kriteria' }, Object.entries(n.skor).map(([k, v]) => h('li', {}, h('span', {}, t(`kriteria.${k}`)), h('span', { class: 'batang-skor', 'aria-hidden': 'true' }, h('i', { gaya: { width: `${v == null ? 0 : ((v - skala.min) / (skala.max - skala.min)) * 100}%` } })), h('strong', { class: 'angka' }, v == null ? t('nilai.belumDinilai') : v.toFixed(1))))),
    n.prioritas.length > 0 && h('div', {}, h('h2', {}, t('nilai.prioritas')), h('ol', {}, n.prioritas.map((p) => h('li', {}, p)))));
}

/** Formulir skor, dipakai untuk hasil yang terbaca maupun yang diisi sendiri. */
function formulir({ x, store, chatbot, ulasan, baca, tutup }) {
  const { min, max } = TES[x.tes].kriteria;
  const daftar = kriteriaUntuk(x.tes, x.bagian, x.jenis);
  const pilihan = [];
  for (let n = max; n >= min; n -= 0.5) pilihan.push(n);
  const skor = Object.fromEntries(daftar.map((k) => [k, baca.skor[k] ?? null]));
  const salah = baca.salah.map((s) => ({ ...s, simpan: true }));
  const galat = h('p', { class: 'galat', role: 'alert' });
  return h('section', { class: 'kartu', id: 'formulir' }, h('h2', {}, t(baca.ada ? 'nilai.terbaca' : 'nilai.isiSendiri')),
    baca.tebakan && baca.ada && h('p', { class: 'catatan' }, t('nilai.tebakan')),
    baca.galat.map((g) => h('p', { class: 'galat' }, t(`nilai.galat.${g.jenis}`, { nama: t(`kriteria.${g.kriteria}`), nilai: g.nilai, min, max }))),
    h('div', { class: 'daftar kisi' }, daftar.map((k) => h('div', { class: 'isian' }, h('label', { for: `skor-${k}` }, t(`kriteria.${k}`)), h('select', { id: `skor-${k}`, onchange: (e) => { skor[k] = e.target.value === '' ? null : +e.target.value; } }, h('option', { value: '' }, t('nilai.belumDinilai')), pilihan.map((n) => h('option', { value: String(n), selected: skor[k] === n }, n.toFixed(1))))))),
    baca.prioritas.length > 0 && h('div', {}, h('h3', {}, t('nilai.prioritas')), h('ol', {}, baca.prioritas.map((p) => h('li', {}, p)))),
    salah.length > 0 && h('fieldset', {}, h('legend', {}, t('nilai.salahMasuk')), salah.map((s) => h('label', { class: 'pilihan' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { s.simpan = e.target.checked; } }), h('span', { lang: 'en' }, h('s', {}, s.salah), ' → ', h('strong', {}, s.benar))))),
    galat,
    h('div', { class: 'bungkus' }, h('button', { class: 'tombol utama', onclick: async (e) => {
      const skorBagian = skorDari(x.tes, x.bagian, skor);
      if (skorBagian == null) { galat.textContent = t('nilai.pilihSkor'); return; }
      e.currentTarget.disabled = true;
      const hasil = { tgl: tanggal(), versi: x.versi?.length || 1, chatbot, skor, skorBagian, prioritas: baca.prioritas, ulasan: ulasan.slice(0, 20000) };
      await db.simpan(store, { ...x, hasil: [...x.hasil, hasil] });
      await catatSkor({ tes: x.tes, bagian: x.bagian, jenis: x.jenis, skor: skorBagian, sumber: 'chatbot', chatbot, rinci: skor, ref: x.id });
      for (const s of salah.filter((y) => y.simpan)) await catatSalahBahasa({ tes: x.tes, bagian: x.bagian, ref: x.id, ...s });
      kabar(t('nilai.tersimpan'));
      segarkan();
    } }, t('nilai.simpan')), h('button', { class: 'tombol', onclick: tutup }, t('umum.batal'))));
}

function kartuPenilaian({ x, store, siapkanPrompt }) {
  let chatbot = localStorage.getItem('scores.chatbot') || 'Claude';
  const tempel = h('textarea', { id: 'tempel', rows: 5, 'aria-describedby': 'tempel-ket' });
  const wadah = h('div', {});
  const tautan = h('a', { class: 'tombol', target: '_blank', rel: 'noopener noreferrer' });
  const aturTautan = () => { const [, url] = CHATBOT.find(([n]) => n === chatbot) || []; tautan.hidden = !url; if (url) { tautan.href = url; ganti(tautan, ikon('tautan'), t('nilai.bukaChatbot', { nama: chatbot })); } };
  const proses = async () => {
    const teks = tempel.value;
    if (!teks.trim()) { kabar(t('nilai.tempelDulu')); tempel.focus(); return; }
    const { min, max } = TES[x.tes].kriteria;
    const baca = bacaHasil(teks, { kriteria: kriteriaUntuk(x.tes, x.bagian, x.jenis), min, max, kode: kodeDari(x) });
    if (baca.ada && !baca.kodeCocok && !(await dialog(t('nilai.kodeBeda'), t('nilai.kodeBedaJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('nilai.tetapPakai'), nilai: true, utama: true }]))) return;
    if (!baca.ada) kabar(t('nilai.takTerbaca'), { lama: 6000 });
    ganti(wadah, formulir({ x, store, chatbot, ulasan: teks, baca, tutup: () => ganti(wadah) }));
    wadah.scrollIntoView({ block: 'start' });
  };
  const bisaBaca = !!navigator.clipboard?.readText;
  aturTautan();
  const sudah = x.hasil.length > 0 && !(x.versi?.length > x.hasil.at(-1).versi);
  return h(sudah ? 'details' : 'section', { class: 'kartu', id: 'penilaian' }, h(sudah ? 'summary' : 'h2', {}, t(sudah ? 'nilai.lagi' : 'nilai.minta')),
    h('p', { class: 'redup' }, t('nilai.mintaJelas')),
    pilihanSatu(t('nilai.pilihChatbot'), CHATBOT.map(([n]) => [n, n === 'lain' ? t('nilai.lain') : n]), chatbot, (n) => { chatbot = n; localStorage.setItem('scores.chatbot', n); aturTautan(); }),
    h('ol', { class: 'langkah' },
      h('li', {}, h('div', { class: 'daftar' }, siapkanPrompt())),
      h('li', {}, h('div', { class: 'daftar' }, h('p', {}, t('nilai.tempelDiChatbot')), tautan)),
      h('li', {}, h('div', { class: 'daftar' }, h('label', { for: 'tempel' }, t('nilai.tempelHasil')),
        bisaBaca && h('button', { class: 'tombol utama', onclick: () => { navigator.clipboard.readText().then((s) => { tempel.value = s; proses(); }, () => { kabar(t('nilai.tempelManual')); tempel.focus(); }); } }, t('nilai.tempelOtomatis')),
        h('span', { id: 'tempel-ket', class: 'kecil redup' }, t('nilai.tempelJelas')), tempel, h('button', { class: `tombol ${bisaBaca ? '' : 'utama'}`, onclick: proses }, t('nilai.baca'))))),
    wadah);
}
const tombolSalin = (label, buat, utama = true) => h('button', { class: `tombol ${utama ? 'utama' : ''}`, onclick: async (e) => { const b = e.currentTarget; if (await salin(buat())) { b.textContent = t('nilai.tersalin'); setTimeout(() => ganti(b, ikon('salin'), label), 2500); } else kabar(t('nilai.gagalSalin')); } }, ikon('salin'), label);
const kartuPeriksa = (jenis) => h('section', { class: 'kartu' }, h('h2', {}, t('nilai.periksa')), h('div', { class: 'daftar' }, t(`periksa.${jenis}`).split('|').map((p) => h('label', { class: 'pilihan' }, h('input', { type: 'checkbox' }), h('span', {}, p)))));
const kartuContoh = (soal) => h('details', { class: 'kartu' }, h('summary', {}, t('nilai.contoh')), h('p', { class: 'kecil redup' }, t('nilai.contohJelas')), h('div', { class: 'soal-teks', lang: 'en' }, paragraf(soal.contoh)), h('p', {}, dwi(soal.bahas)));

function tampilTulisan(isi, x, paket) {
  const soal = paket.soal[0];
  const v = x.versi.at(-1) || { isi: x.isi, kata: hitungKata(x.isi), detik: x.detik };
  const kode = kodeDari(x);
  const prompt = () => promptNilai({ tes: x.tes, bagian: 'writing', jenis: x.jenis, soal: paket.soal, jawaban: v.isi, kode, bahasa: bahasa(), kata: v.kata, detik: v.detik });
  let versi = x.versi.length - 1;
  const teks = h('div', { class: 'soal-teks', lang: 'en' });
  const pilihVersi = (i) => { versi = i; const y = x.versi[i] || v; ganti(teks, paragraf(y.isi)); ganti(ketVersi, t('nilai.ketVersi', { kata: y.kata, waktu: jam(y.detik), tgl: tglPanjang(y.tgl || x.tgl, bahasa()) }), y.kataTepat != null && y.kataTepat < y.kata ? ` ${t('nilai.kataTepat', { n: y.kataTepat })}` : ''); };
  const ketVersi = h('p', { class: 'kecil redup' });
  pilihVersi(versi);
  const dinilai = x.hasil.length && x.hasil.at(-1).versi >= x.versi.length;
  tambah(isi,
    h('div', { class: 'daftar' }, kartuHasil(x),
      dinilai && h('section', { class: 'kartu' }, h('h2', {}, t('nilai.tulisUlang')), h('p', {}, t('nilai.tulisUlangJelas')), h('a', { class: 'tombol utama', href: `#/tulis/${x.paket}/ulang/${x.id}` }, t(x.status === 'tulis' ? 'nilai.lanjutUlang' : 'nilai.tulisUlangTombol'))),
      !dinilai && kartuPeriksa(x.jenis),
      kartuPenilaian({ x, store: 'tulisan', siapkanPrompt: () => [h('p', {}, t('nilai.salinDulu')), tombolSalin(t('nilai.salinPrompt'), prompt)] })),
    h('div', { class: 'daftar' },
      h('section', { class: 'kartu' }, h('h2', {}, t('nilai.tulisanAnda')), x.versi.length > 1 && pilihanSatu(t('nilai.versi'), x.versi.map((_, i) => [i, t('nilai.versiKe', { n: i + 1 })]), versi, pilihVersi), ketVersi, teks),
      kartuContoh(soal),
      h('details', { class: 'kartu' }, h('summary', {}, t('nilai.soal')), gambarSoal(soal)),
      x.hasil.at(-1)?.ulasan && h('details', { class: 'kartu' }, h('summary', {}, t('nilai.ulasan')), h('div', { class: 'ulasan' }, x.hasil.at(-1).ulasan)),
      hapusCatatan('tulisan', x)));
}
const hapusCatatan = (store, x) => h('button', { class: 'tombol bahaya', onclick: async () => {
  if (!(await dialog(t('nilai.hapus'), t('nilai.hapusJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('nilai.hapusYa'), nilai: true, bahaya: true }]))) return;
  for (const r of (await db.semua('rekaman')).filter((y) => y.ref === x.id)) await db.hapus('rekaman', r.id);
  await db.hapus(store, x.id);
  buka('kemajuan/arsip', { ganti: true });
} }, t('nilai.hapus'));

async function kartuRekaman(x, url) {
  const semua = (await db.semua('rekaman')).filter((r) => r.ref === x.id).sort((a, b) => (a.bagian === b.bagian ? a._u - b._u : a.bagian < b.bagian ? -1 : 1));
  const nama = (r) => `scores-${x.judul.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${r.bagian}.${akhiran(r.jenis)}`;
  const bagikan = (r) => { // langsung dari ketukan
    const f = new File([r.blob], nama(r), { type: r.jenis.split(';')[0] });
    if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f] }).catch((e) => { if (e.name !== 'AbortError') unduh(nama(r), r.blob); }); else unduh(nama(r), r.blob);
  };
  return h('section', { class: 'kartu' }, h('h2', {}, t('nilai.rekaman')),
    semua.length ? h('p', { class: 'redup kecil' }, t('nilai.rekamanJelas')) : h('p', {}, t('nilai.belumRekam')),
    semua.map((r) => { const u = URL.createObjectURL(r.blob); url.push(u); return h('div', { class: 'rekaman' }, h('strong', {}, `${t(`bicara.${r.bagian}`)}${semua.filter((y) => y.bagian === r.bagian).length > 1 ? ` (${semua.filter((y) => y.bagian === r.bagian).indexOf(r) + 1})` : ''}`, r.detik ? h('span', { class: 'redup angka' }, ` ${jam(r.detik)}`) : ''), h('audio', { controls: true, preload: 'metadata', src: u }),
      h('div', { class: 'bungkus' }, h('button', { class: 'tombol', onclick: () => bagikan(r) }, ikon('bagi'), t('nilai.bagikan')), h('button', { class: 'pil', 'aria-pressed': String(!!r.simpan), onclick: async (e) => { const b = e.currentTarget; r.simpan = !r.simpan; await db.simpan('rekaman', r); b.setAttribute('aria-pressed', String(r.simpan)); kabar(t(r.simpan ? 'nilai.disimpan' : 'nilai.terhapusNanti')); } }, t('nilai.simpanRekaman')))); }),
    h('div', { class: 'isian' }, h('label', { for: 'berkas' }, t('nilai.pilihBerkas')), h('input', { id: 'berkas', type: 'file', accept: 'audio/*,video/mp4,video/quicktime', onchange: async (e) => { const f = e.target.files[0]; if (!f) return; await simpanRekaman({ blob: f, detik: 0 }, { ref: x.id, bagian: x.jenis === 'set' ? 'part2' : x.jenis }); segarkan(); } })));
}
/** Teks otomatis dari browser. Pemberitahuan muncul sebelum pemakaian pertama. */
function tombolDikte(area, simpan) {
  if (!Pengenal) return null;
  let p = null;
  const b = h('button', { class: 'tombol', onclick: () => {
    if (p) { p.stop(); return; }
    if (localStorage.getItem('scores.izinTeks') !== '1') {
      dialog(t('nilai.izinTeks'), t('nilai.izinTeksJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('nilai.izinTeksYa'), nilai: true, utama: true }]).then((ya) => { if (ya) { localStorage.setItem('scores.izinTeks', '1'); kabar(t('nilai.ketukLagi')); } });
      return;
    }
    p = new Pengenal(); p.lang = 'en-US'; p.continuous = true; p.interimResults = false;
    p.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) area.value = `${area.value.trim()} ${e.results[i][0].transcript.trim()}`.trim(); simpan(); };
    p.onerror = (e) => { if (!['aborted', 'no-speech'].includes(e.error)) kabar(t('nilai.dikteGagal')); };
    p.onend = () => { p = null; ganti(b, ikon('speaking'), t('nilai.dikte')); };
    try { p.start(); ganti(b, ikon('henti'), t('nilai.dikteBerhenti')); } catch { p = null; kabar(t('nilai.dikteGagal')); }
  } }, ikon('speaking'), t('nilai.dikte'));
  return b;
}
async function tampilBicara(isi, x, paket) {
  const url = [];
  const kode = kodeDari(x);
  let cara = localStorage.getItem('scores.caraBicara') || 'suara';
  const area = h('textarea', { id: 'transkrip', rows: 6, lang: 'en', spellcheck: 'false', oninput: () => { clearTimeout(area.jam); area.jam = setTimeout(simpan, 1000); } });
  area.value = x.transkrip || '';
  const simpan = async () => { if (x.transkrip === area.value) return; x.transkrip = area.value; await db.simpan('bicara', x); };
  const dasar = { tes: x.tes, bagian: 'speaking', jenis: x.jenis, soal: paket.soal, kode, bahasa: bahasa() };
  const wadah = h('div', { class: 'daftar' });
  const gambar = () => ganti(wadah, h('p', {}, t(`nilai.cara.${cara}Jelas`)),
    cara === 'suara' && tombolSalin(t('nilai.salinPrompt'), () => promptSuara({ ...dasar, pengantar: paket.pengantar })),
    cara === 'rekaman' && tombolSalin(t('nilai.salinPrompt'), () => promptNilai({ ...dasar, cara: 'rekaman' })),
    cara === 'teks' && [h('div', { class: 'isian' }, h('label', { for: 'transkrip' }, t('nilai.transkrip')), area), tombolDikte(area, simpan), h('button', { class: 'tombol utama', onclick: async (e) => { const b = e.currentTarget; if (!area.value.trim()) { kabar(t('nilai.transkripKosong')); area.focus(); return; } const ok = await salin(promptNilai({ ...dasar, cara: 'transkrip', jawaban: area.value, kata: hitungKata(area.value) })); b.textContent = t(ok ? 'nilai.tersalin' : 'nilai.gagalSalin'); setTimeout(() => ganti(b, ikon('salin'), t('nilai.salinPrompt')), 2500); simpan(); } }, ikon('salin'), t('nilai.salinPrompt'))]);
  gambar();
  const contoh = paket.soal.filter((s) => s.contoh);
  tambah(isi,
    h('div', { class: 'daftar' }, kartuHasil(x), await kartuRekaman(x, url), kartuPeriksa(x.jenis)),
    h('div', { class: 'daftar' },
      kartuPenilaian({ x, store: 'bicara', siapkanPrompt: () => [pilihanSatu(t('nilai.cara.judul'), ['suara', 'rekaman', 'teks'].map((k) => [k, t(`nilai.cara.${k}`)]), cara, (k) => { cara = k; localStorage.setItem('scores.caraBicara', k); gambar(); }), wadah] }),
      contoh.length > 0 && h('details', { class: 'kartu' }, h('summary', {}, t('nilai.contoh')), h('p', { class: 'kecil redup' }, t('nilai.contohJelas')), contoh.map((s) => h('div', { class: 'daftar' }, h('h3', { lang: 'en' }, s.tanya), h('div', { class: 'soal-teks', lang: 'en' }, paragraf(s.contoh)), h('p', {}, dwi(s.bahas))))),
      h('a', { class: 'tombol', href: `#/bicara/${x.paket}` }, t('nilai.ulangi')),
      x.hasil.at(-1)?.ulasan && h('details', { class: 'kartu' }, h('summary', {}, t('nilai.ulasan')), h('div', { class: 'ulasan' }, x.hasil.at(-1).ulasan)),
      hapusCatatan('bicara', x)));
  return { bersih: async () => { clearTimeout(area.jam); await simpan(); url.forEach((u) => URL.revokeObjectURL(u)); } };
}

export async function tampil(isi, [store, ref]) {
  const x = ['tulisan', 'bicara'].includes(store) && (await db.ambil(store, ref));
  if (!x) { tambah(isi, kepala(t('nilai.tidakAda'), 'kemajuan/arsip'), h('p', { class: 'kartu kosong' }, t('nilai.tidakAdaJelas'))); return null; }
  const paket = await bukaPaket(x.paket);
  isi.classList.add('dua');
  tambah(isi, kepala(x.judul, 'hari-ini'));
  const simulasi = await tombolSimulasi('tombol utama lebar');
  tambah(isi, simulasi);
  x.hasil ||= [];
  if (store === 'tulisan') { x.versi ||= []; tampilTulisan(isi, x, paket); return null; }
  return tampilBicara(isi, x, paket);
}
