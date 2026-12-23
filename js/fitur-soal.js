// Mengerjakan paket berkunci: Reading, Listening, dan Structure. Alamat: #/soal/<paket>/<mode>.
// Mode belajar membahas tiap soal langsung. Mode tes berwaktu, polos, dan membahas di akhir.
import { buka } from './app.js';
import { bacaan } from './bacaan.js';
import { catatKerja, catatSalah, catatSkor } from './catat.js';
import { db } from './db.js';
import { TES } from './format-tes.js';
import { ikon } from './ikon.js';
import { angkaSkor, bilah, kepala, pilihanSatu } from './komponen.js';
import { bukaPaket } from './konten.js';
import { skorBagian } from './konversi.js';
import { nilaiPaket, nilaiSoal, tahapBerikut } from './nilai.js';
import { pewaktu } from './pewaktu.js';
import { setelan, tesKini } from './setelan.js';
import { kartuSoal, kelompokSoal, kepalaKelompok, lengkapi, nomorSoal, pembahasan, pilihSebab } from './soal-tampil.js';
import { t } from './teks.js';
import { SEBAB } from './ulang.js';
import { dialog, ganti, h, hitungKata, jam, kabar, tambah } from './util.js';

const PANJANG_TAB = 300; // bacaan sepanjang ini mendapat tab sendiri di HP
const laptop = matchMedia('(min-width: 1024px)');
const kunciDraf = (id) => `soal:${id}`;
const UMUM = { satu: 'Choose the correct answer.', dua: 'Choose TWO answers.' };

/** Soal yang dikerjakan: semua, atau tahap satu ditambah tahap kedua yang terbuka. */
const soalAktif = (paket, d) => (paket.tahap ? [...paket.tahap.satu, ...(d.tahap ? paket.tahap[d.tahap] : [])].flatMap((p) => paket.soal.filter((s) => s.p === p)) : paket.soal);
/** Satu layar per teks untuk paket bertahap, satu layar untuk satu bacaan IELTS. */
function susunLayar(paket, d) {
  if (!paket.teks?.length) return [{ teks: [], soal: paket.soal }];
  if (!paket.teks[0].jenis) return [{ teks: paket.teks, soal: paket.soal }];
  const urut = paket.tahap ? [...paket.tahap.satu, ...(d.tahap ? paket.tahap[d.tahap] : [])] : paket.teks.map((x) => x.p);
  return urut.map((p) => ({ teks: paket.teks.filter((x) => x.p === p), soal: paket.soal.filter((s) => s.p === p), p }));
}
const terjawab = (j) => (Array.isArray(j) ? j.length > 0 : j != null && String(j).trim() !== '');

export async function tampil(isi, [idPaket, modeMinta]) {
  const paket = await bukaPaket(idPaket);
  const kini = tesKini().tes, tes = paket.tes.includes(kini) ? kini : paket.tes[0];
  const draf = await db.kv(kunciDraf(idPaket));
  let d = null, w = null, tutupLayar = null, simpanNanti = null;

  const simpan = () => { clearTimeout(simpanNanti); simpanNanti = null; return d && !d.selesai ? db.setKv(kunciDraf(idPaket), { ...d, detik: w?.detik() ?? d.detik }) : Promise.resolve(); };
  const berubah = () => { simpanNanti ||= setTimeout(simpan, 1200); };
  const sembunyi = () => { if (document.hidden) simpan(); }; // aplikasi HP bisa dimatikan kapan saja setelah ditinggalkan
  document.addEventListener('visibilitychange', sembunyi);
  addEventListener('pagehide', simpan);

  // ---- pembuka: pilih mode, atau lanjutkan yang tertunda
  function awal() {
    let mode = modeMinta === 'tes' || modeMinta === 'belajar' ? modeMinta : localStorage.getItem('scores.mode') || 'belajar';
    const jelas = h('p', { class: 'redup' });
    const gambar = () => { jelas.textContent = t(`soal.mode.${mode}Jelas`, { n: paket.menit }); };
    gambar();
    const n = nilaiPaket(soalAktif(paket, {}), {}).dari;
    const mulai = (lanjut) => {
      d = lanjut ? { ...draf } : { mode, jawab: {}, tanda: [], bendera: [], periksa: [], ke: 0, tahap: null, detik: 0 };
      if (!lanjut) localStorage.setItem('scores.mode', mode);
      kerjakan();
    };
    ganti(isi, kepala(paket.judul, `latihan/${paket.bagian}`),
      h('p', {}, t(paket.tahap ? 'soal.ringkasTahap' : 'soal.ringkas', { bagian: t(`bagian.${paket.bagian}`), n, menit: paket.menit })),
      draf && h('section', { class: 'kartu' }, h('h2', {}, t('soal.tertunda')), h('p', {}, t('soal.tertundaJelas', { n: Object.values(draf.jawab).filter(terjawab).length, waktu: jam(draf.detik), mode: t(`soal.mode.${draf.mode}`) })), h('button', { class: 'tombol utama', onclick: () => mulai(true) }, t('soal.lanjutkan'))),
      h('section', { class: 'kartu' }, pilihanSatu(t('soal.pilihMode'), [['belajar', t('soal.mode.belajar')], ['tes', t('soal.mode.tes')]], mode, (v) => { mode = v; gambar(); }), jelas,
        h('button', { class: `tombol ${draf ? '' : 'utama besar'}`, onclick: async () => { if (!draf || await dialog(t('soal.ulangJudul'), t('soal.ulangJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('soal.dariAwal'), nilai: true, bahaya: true }])) mulai(false); } }, t(draf ? 'soal.dariAwal' : 'soal.mulai'))));
  }

  // ---- mengerjakan
  function kerjakan() {
    document.body.classList.add('fokus');
    w = pewaktu({ batas: d.mode === 'tes' ? paket.menit * 60 : 0, awal: d.detik, saatHabis: () => { kabar(t('soal.waktuHabis'), { lama: 6000 }); if (d.mode === 'tes') setTimeout(akhiri); } });
    layar();
  }
  function layar(tinjau = null) {
    tutupLayar?.();
    const daftar = susunLayar(paket, d);
    const ke = Math.min(tinjau?.ke ?? d.ke, daftar.length - 1);
    const { teks, soal } = daftar[ke];
    const selesai = d.selesai, belajar = d.mode === 'belajar';
    const nomor = nomorSoal(soalAktif(paket, d));
    const panjang = teks.reduce((a, x) => a + hitungKata(x.isi), 0) > PANJANG_TAB;
    const kartu = new Map();
    const tombolNomor = new Map();
    const tandai = () => { for (const [id, b] of tombolNomor) { const s = soal.find((x) => x.id === id); b.className = `pil nomor-soal ${selesai || d.periksa.includes(id) ? (nilaiSoal(s, d.jawab[id]).benar ? 'benar' : 'salah') : terjawab(d.jawab[id]) ? 'terisi' : ''} ${d.bendera.includes(id) ? 'berbendera' : ''}`; b.setAttribute('aria-label', [t('soal.nomor', { n: nomor.get(id) }), t(terjawab(d.jawab[id]) ? 'soal.terisi' : 'soal.belumTerisi'), d.bendera.includes(id) && t('soal.ditandai')].filter(Boolean).join(', ')); } };

    // bacaan: satu teks bernomor huruf, atau teks pendek apa adanya
    const kosongan = soal.filter((s) => s.jenis === 'lengkapi');
    let baca = null, elBaca = null, isianKata = null;
    if (kosongan.length) {
      isianKata = lengkapi({ teks: teks[0], soal: kosongan, nomor, jawab: d.jawab, saatUbah: (id, v) => { d.jawab[id] = v; tandai(); berubah(); } });
      elBaca = h('div', { class: 'daftar' }, h('div', { class: 'kepala-kelompok', lang: 'en' }, h('h2', {}, teks[0].judul), h('p', {}, 'Type the missing letters to complete each word.')), isianKata.el);
    } else if (teks.length) {
      baca = bacaan({ teks, berhuruf: !teks[0].jenis, tanda: new Set(d.tanda), saatTanda: (x) => { d.tanda = [...x]; berubah(); } });
      elBaca = baca.el;
    }

    const keBukti = (s) => {
      const span = baca?.bukti(s.bukti);
      if (!span) return;
      if (tab) tab.pilih('baca');
      span.scrollIntoView({ block: 'center', behavior: 'instant' });
    };
    const bahas = (s) => {
      const hasil = nilaiSoal(s, d.jawab[s.id]);
      kartu.get(s.id)?.kunci(hasil);
      return pembahasan({ paket, s, jawab: d.jawab[s.id], hasil, lihatBukti: baca && s.bukti ? () => keBukti(s) : null, tambahan: !hasil.benar && sebab(s) });
    };
    const catat = (s) => catatSalah({ tes, bagian: paket.bagian, paket: idPaket, soal: s.id, jawab: [d.jawab[s.id] ?? ''].flat().join(' / ') });

    // soal, berurutan menurut kelompoknya
    const elSoal = h('div', { class: 'daftar panel-soal' });
    let kelompokLalu;
    for (const s of soal.filter((x) => x.jenis !== 'lengkapi')) {
      const k = kelompokSoal(paket, s);
      const tandaKelompok = k?.id ?? (s.pilih > 1 ? `dua-${s.id}` : 'satu');
      if (tandaKelompok !== kelompokLalu) {
        const seisi = k ? soal.filter((x) => x.kelompok === k.id) : s.pilih > 1 ? [s] : runtun(soal, s);
        tambah(elSoal, kepalaKelompok(k || { petunjuk: s.pilih > 1 ? UMUM.dua : UMUM.satu }, seisi, nomor));
        kelompokLalu = tandaKelompok;
      }
      const umpan = h('div');
      const bendera = !selesai && h('button', { class: 'bulat bendera', 'aria-pressed': String(d.bendera.includes(s.id)), 'aria-label': t('soal.bendera', { n: nomor.get(s.id) }), onclick: () => { d.bendera = d.bendera.includes(s.id) ? d.bendera.filter((x) => x !== s.id) : [...d.bendera, s.id]; bendera.setAttribute('aria-pressed', String(d.bendera.includes(s.id))); tandai(); berubah(); } }, ikon('bendera', 20));
      const periksa = h('button', { class: 'tombol', hidden: true, onclick: async () => {
        periksa.remove();
        d.periksa = [...d.periksa, s.id];
        ganti(umpan, bahas(s));
        tandai(); lanjutan(); berubah();
        if (!nilaiSoal(s, d.jawab[s.id]).benar) await catat(s);
      } }, t('soal.periksa'));
      const x = kartuSoal({ s, nomor: nomor.get(s.id), kelompok: k, nilai: d.jawab[s.id], kanan: bendera, saatUbah: (v) => { d.jawab[s.id] = v; periksa.hidden = !belajar || !terjawab(v); tandai(); berubah(); } });
      kartu.set(s.id, x);
      tambah(x.el, umpan, belajar && !selesai && periksa);
      if (selesai || d.periksa.includes(s.id)) { ganti(umpan, bahas(s)); periksa.remove(); } else periksa.hidden = !belajar || !terjawab(d.jawab[s.id]);
      tambah(elSoal, x.el);
    }
    // Complete the Words diperiksa sekaligus, supaya kalimatnya terbaca utuh dulu
    const umpanKata = h('div', { class: 'daftar' });
    const bahasKata = () => { isianKata.kunci((s) => nilaiSoal(s, d.jawab[s.id])); ganti(umpanKata, kosongan.filter((s) => !nilaiSoal(s, d.jawab[s.id]).benar).map((s) => h('div', { class: 'soal' }, h('div', { class: 'baris soal-kepala' }, h('span', { class: 'nomor' }, nomor.get(s.id)), h('strong', { class: 'tumbuh', lang: 'en' }, s.jawab[0])), pembahasan({ paket, s, jawab: d.jawab[s.id] })))); };
    const periksaKata = kosongan.length > 0 && belajar && !selesai && h('button', { class: 'tombol utama', onclick: async () => {
      periksaKata.remove();
      d.periksa = [...d.periksa, ...kosongan.map((s) => s.id)];
      bahasKata(); tandai(); lanjutan(); berubah();
      for (const s of kosongan) if (!nilaiSoal(s, d.jawab[s.id]).benar) await catat(s);
    } }, t('soal.periksaSemua'));
    if (kosongan.length) {
      if (selesai || kosongan.every((s) => d.periksa.includes(s.id))) { bahasKata(); if (periksaKata) periksaKata.remove(); }
      tambah(elSoal, umpanKata, !kosongan.every((s) => d.periksa.includes(s.id)) && periksaKata);
    }

    // tombol pindah: antarlayar, antartahap, dan selesai
    const aksi = h('div', { class: 'daftar' });
    const batasTahap = paket.tahap ? (ke < paket.tahap.satu.length ? [0, paket.tahap.satu.length] : [paket.tahap.satu.length, daftar.length]) : [0, daftar.length];
    const terakhir = ke === batasTahap[1] - 1;
    const pindah = (n) => { d.ke = n; berubah(); layar(tinjau && { ke: n }); };
    function lanjutan() {
      const semuaDiperiksa = soal.every((s) => d.periksa.includes(s.id));
      ganti(aksi,
        h('div', { class: 'bungkus nomor-daftar', role: 'group', 'aria-label': t('soal.daftarNomor') }, soal.map((s) => { const b = h('button', { type: 'button', onclick: () => { tab?.pilih('soal'); (kartu.get(s.id)?.el || isianKata?.isian(s.id))?.scrollIntoView({ block: 'center', behavior: 'instant' }); (kartu.get(s.id) || { fokus: () => isianKata?.isian(s.id).focus() }).fokus(); } }, nomor.get(s.id)); tombolNomor.set(s.id, b); return b; })),
        h('div', { class: 'baris' },
          ke > batasTahap[0] && h('button', { class: 'tombol', onclick: () => pindah(ke - 1) }, ikon('kembali', 20), t('soal.sebelumnya')),
          selesai ? h('button', { class: 'tombol utama tumbuh', onclick: () => (ke < daftar.length - 1 ? pindah(ke + 1) : hasil()) }, t(ke < daftar.length - 1 ? 'umum.berikutnya' : 'soal.keHasil'))
            : h('button', { class: `tombol tumbuh ${!belajar || semuaDiperiksa ? 'utama' : ''}`, onclick: () => (terakhir ? (paket.tahap && !d.tahap ? tahapDua() : tanyaAkhir()) : pindah(ke + 1)) }, t(!terakhir ? 'umum.berikutnya' : paket.tahap && !d.tahap ? 'soal.tahapDua' : 'soal.selesai'))));
      tandai();
    }
    lanjutan();

    // tab di HP, berdampingan di laptop
    let tab = null;
    const berjudul = elBaca && h('section', { class: 'panel-baca', 'aria-label': t('soal.bacaan') }, elBaca);
    const panelSoal = h('section', { class: 'panel-tanya', 'aria-label': t('soal.soal') }, elSoal, aksi);
    if (berjudul && panjang) tab = buatTab({ baca: berjudul, soal: panelSoal });
    const kemajuan = daftar.length > 1 && h('span', { class: 'label angka' }, `${ke + 1}/${daftar.length}`);
    isi.classList.toggle('kerja', !!elBaca);
    isi.classList.toggle('bertab', !!tab);
    ganti(isi, bilah(paket.judul, `latihan/${paket.bagian}`, kemajuan, !selesai && w.el), tab?.el, berjudul, panelSoal);
    tutupLayar = tab?.lepas;
    scrollTo(0, 0);
    if (tinjau?.soal) { const s = soal.find((x) => x.id === tinjau.soal); tab?.pilih('soal'); (kartu.get(s?.id)?.el || isianKata?.isian(s?.id))?.scrollIntoView({ block: 'start', behavior: 'instant' }); if (tinjau.bukti) keBukti(s); }
  }
  const sebab = (s) => pilihSebab(null, async (v) => { const x = await db.ambil('salah', `${idPaket}.${s.id}`); if (x) await db.simpan('salah', { ...x, sebab: v }); }, SEBAB);

  function tahapDua() {
    const kosong = paket.soal.filter((s) => paket.tahap.satu.includes(s.p) && !terjawab(d.jawab[s.id])).length;
    dialog(t('soal.tahapDuaJudul'), t(kosong ? 'soal.tahapKosong' : 'soal.tahapJelas', { n: kosong }), [{ teks: t('soal.periksaLagi'), nilai: false }, { teks: t('soal.tahapDua'), nilai: true, utama: true }]).then((ya) => {
      if (!ya || d.selesai) return;
      const n = nilaiPaket(paket.soal.filter((s) => paket.tahap.satu.includes(s.p)), d.jawab);
      d.tahap = tahapBerikut(n.benar, n.dari, TES[tes].bagian[paket.bagian].batasTahap);
      d.ke = paket.tahap.satu.length;
      simpan();
      layar();
    });
  }
  async function tanyaAkhir() {
    const kosong = soalAktif(paket, d).filter((s) => !terjawab(d.jawab[s.id])).length;
    if (kosong && !(await dialog(t('soal.selesaiJudul'), t('soal.selesaiKosong', { n: kosong }), [{ teks: t('soal.periksaLagi'), nilai: false }, { teks: t('soal.selesai'), nilai: true, utama: true }]))) return;
    await akhiri();
  }
  async function akhiri() {
    if (d.selesai) return;
    d.detik = w.henti();
    const soal = soalAktif(paket, d);
    const n = nilaiPaket(soal, d.jawab);
    d.selesai = true;
    document.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true })); // waktu habis saat dialog terbuka
    const separuh = paket.tahap && !d.tahap; // tahap kedua belum dikerjakan: skornya akan terlalu tinggi
    clearTimeout(simpanNanti); simpanNanti = null;
    const skor = separuh ? null : skorBagian(tes, paket.bagian, n.benar, n.dari);
    d.skor = skor?.skor;
    // yang belum diperiksa satu per satu baru dicatat di sini. Soal yang tidak sempat dikerjakan di mode belajar tidak dianggap salah
    for (const s of soal) if (!n.per[s.id].benar && !d.periksa.includes(s.id) && (d.mode === 'tes' || terjawab(d.jawab[s.id]))) await catatSalah({ tes, bagian: paket.bagian, paket: idPaket, soal: s.id, jawab: [d.jawab[s.id] ?? ''].flat().join(' / ') });
    await catatKerja({ tes, bagian: paket.bagian, jenis: 'latihan', paket: idPaket, detik: d.detik, benar: n.benar, dari: n.dari, mode: d.mode });
    if (d.mode === 'tes' && skor) await catatSkor({ tes, bagian: paket.bagian, skor: skor.skor, pasti: false, benar: n.benar, dari: n.dari, sumber: 'scores', ref: idPaket });
    await db.setKv(kunciDraf(idPaket), undefined);
    hasil();
  }

  // ---- hasil: jumlah benar, perkiraan skor, lalu soal yang salah
  function hasil() {
    tutupLayar?.(); tutupLayar = null;
    isi.classList.remove('kerja', 'bertab');
    const soal = soalAktif(paket, d), nomor = nomorSoal(soal), n = nilaiPaket(soal, d.jawab), daftar = susunLayar(paket, d);
    const buatTinjau = (s, bukti) => layar({ ke: Math.max(0, daftar.findIndex((l) => l.soal.includes(s))), soal: s.id, bukti });
    const salah = soal.filter((s) => !n.per[s.id].benar);
    ganti(isi, bilah(paket.judul, 'hari-ini'),
      h('section', { class: 'sorot' }, h('div', { class: 'hitung' }, h('b', {}, `${n.benar}/${n.dari}`), h('span', {}, t('soal.benar'))),
        h('p', {}, d.mode === 'tes' && d.skor != null ? t('soal.perkiraan', { skor: angkaSkor(d.skor, tes), tes: TES[tes].nama }) : paket.tahap && !d.tahap ? t('soal.tahap.belum') : t('soal.tanpaSkor'), ' ', t('soal.lama', { waktu: jam(d.detik) })),
        d.tahap && h('p', { class: 'kecil' }, t(`soal.tahap.${d.tahap}`))),
      h('section', { class: 'kartu' }, h('h2', {}, t('soal.semuaNomor')), h('p', { class: 'kecil redup' }, t('soal.ketukNomor')),
        h('div', { class: 'bungkus nomor-daftar' }, soal.map((s) => { const benar = n.per[s.id].benar; return h('button', { class: `pil nomor-soal ${benar ? 'benar' : 'salah'}`, 'aria-label': `${t('soal.nomor', { n: nomor.get(s.id) })}, ${t(benar ? 'umum.benar' : 'umum.belumTepat')}`, onclick: () => buatTinjau(s) }, nomor.get(s.id)); }))),
      salah.length > 0 && h('h2', {}, t('soal.yangSalah')), salah.length > 0 && h('p', { class: 'redup' }, t('soal.masukBuku')),
      salah.map((s) => h('section', { class: 'kartu soal' }, h('div', { class: 'baris soal-kepala' }, h('span', { class: 'nomor' }, nomor.get(s.id)), h('div', { class: 'tumbuh soal-tanya', lang: 'en' }, s.tanya)),
        terjawab(d.jawab[s.id]) && h('p', { class: 'kecil' }, `${t('soal.jawabanAnda')} `, h('span', { lang: 'en' }, [d.jawab[s.id]].flat().join(' / '))),
        s.jenis !== 'lengkapi' && (s.pilihan || kelompokSoal(paket, s)?.pilihan || ['tfng', 'ynng'].includes(s.jenis)) && h('p', { class: 'kecil' }, `${t('soal.jawaban')} `, h('strong', { lang: 'en' }, s.jawab.join(' / '))),
        pembahasan({ paket, s, jawab: d.jawab[s.id], lihatBukti: () => buatTinjau(s, true), tambahan: s.jenis !== 'lengkapi' && (d.mode === 'tes' || terjawab(d.jawab[s.id])) && sebab(s) }))),
      h('button', { class: 'tombol utama', onclick: () => buka('hari-ini') }, t('umum.kembaliHariIni')));
    scrollTo(0, 0);
  }

  awal();
  return { bersih: async () => { document.removeEventListener('visibilitychange', sembunyi); removeEventListener('pagehide', simpan); tutupLayar?.(); if (d && !d.selesai) await simpan(); w?.henti(); } };
}
/** Soal pilihan ganda berurutan tanpa kelompok, mulai dari s. */
function runtun(soal, s) {
  const i = soal.indexOf(s);
  let j = i;
  while (soal[j + 1] && !soal[j + 1].kelompok && !(soal[j + 1].pilih > 1)) j++;
  return soal.slice(i, j + 1);
}
/** Dua panel bergantian di HP dengan gulirannya masing-masing. Di laptop keduanya tampil dan tab disembunyikan CSS. */
function buatTab(panel) {
  const guling = { baca: 0, soal: 0 };
  let kini = 'baca';
  const tombol = Object.fromEntries(Object.keys(panel).map((k) => [k, h('button', { type: 'button', role: 'tab', onclick: () => pilih(k) }, t(`soal.${k === 'baca' ? 'bacaan' : 'soal'}`))]));
  const gambar = () => { for (const k of Object.keys(panel)) { panel[k].hidden = !laptop.matches && k !== kini; tombol[k].setAttribute('aria-selected', String(k === kini)); } };
  const pilih = (k) => { if (laptop.matches || k === kini) return; guling[kini] = scrollY; kini = k; gambar(); scrollTo(0, guling[k]); };
  gambar();
  laptop.addEventListener('change', gambar);
  return { el: h('div', { class: 'tab-soal', role: 'tablist' }, Object.values(tombol)), pilih, lepas: () => laptop.removeEventListener('change', gambar) };
}
