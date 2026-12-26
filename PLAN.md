# Rencana kerja SCORES

Berkas ini mengatur urutan. Isi fitur ada di `SPEC.md`. Keadaan terbaru: `node alat/status.mjs` atau `/lanjut-scores`.

## Keadaan sekarang

Per 26 Desember 2026, v1.7.0 tayang di https://okiprakasa.github.io/SCORES/. Semua fitur Tahap 0 sampai 5 sudah dibangun dan lolos uji di Chrome. Login Google di HP asli sudah berhasil. Yang belum terbukti: pemakaian lain di HP asli (audio, rekaman, terpasang, mode pesawat).

| Tahap | Versi | Isi | Batas sasaran | Keadaan |
|---|---|---|---|---|
| 0 | v0.0.1 | Fondasi | - | Selesai, HP asli menunggu |
| 1 | v0.1 | Writing dan Speaking untuk IELTS Academic dan TOEFL iBT, rencana harian | 10 Jan 2027 | Selesai |
| 2 | v0.5 | Kata berulang, Buku Kesalahan, Reading | 24 Jan 2027 | Selesai (terbit sebagai v0.2.0) |
| 3 | v1.0 | Listening, simulasi, kelompok | 7 Feb 2027 | Selesai, audio belum didengar pemilik |
| - | - | **Mulai 15 Feb 2027 hanya perbaikan dan tambahan soal. Tes IELTS Oki, Maret 2027** | | |
| 4 | v1.1 | IELTS General Training | setelah tes IELTS | Selesai |
| - | - | **Tes TOEFL iBT istri, April 2027** | | |
| 5 | v1.1 | TOEFL ITP | setelah tes TOEFL iBT | Selesai |

**Prinsip urutan:** yang paling membantu tes Maret dan April 2027 dikerjakan lebih dulu. Bila terlambat, kurangi jumlah soalnya, jangan lewati ujinya.

## Menunggu pemilik

Yang hanya bisa diselesaikan pemilik, dari yang terpenting. Kirim hasilnya ke Claude Code lewat `/lanjut-scores`, lalu Claude mencatat dan mencentangnya di sini.

- [ ] **Coba di HP.** Pasang SCORES di satu iPhone dan satu Android lewat tombol **Pasang aplikasi**, lalu putar dunia 3D di Hari Ini. Buka https://okiprakasa.github.io/SCORES/uji-hp.html di browser, tekan setiap tombol, salin hasilnya, lalu ulangi dari aplikasi yang sudah dipasang. Coba juga membuka aplikasi dalam mode pesawat. Hasilnya masuk `CATATAN-HP.md`, dan jalan Speaking disesuaikan dengannya.
- [ ] **Isi tanggal tes yang pasti.** Untuk dua peserta, di Setelan aplikasi, bukan di repo. Rencana harian dihitung mundur dari tanggal itu.
- [ ] **Pakai tiga hari berturut-turut.** Satu hari biasa seharusnya selesai dalam sekitar 30 menit. Catat lama sebenarnya dan bagian yang membingungkan. Menurut hitungan mesin paling lama 34 menit (`tests/logika/rencana.mjs`).
- [ ] **Dengarkan audio.** 38 paket, sekitar 2,5 jam. Baru diperiksa mesin (SPEC 5.5). Mulai dari 12 paket IELTS Listening (sekitar 65 menit), lalu TOEFL iBT (18 menit), terakhir ITP. Sebutkan id paket yang sudah didengar dan yang janggal.
- [x] **Pasang Firebase.** Selesai 24 Desember 2026: proyek `scores-belajar`, database Jakarta, login Google, alamat situs, dan daftar email. Menambah email: `node alat/izin.mjs tambah <email>`. Sejak 26 Desember 2026 kunci web hanya diterima dari alamat SCORES dan jendela login Firebase, dan hanya untuk tiga API; login dari `localhost` ikut ditolak.
- [ ] **Coba masuk dengan dua akun Google.** Per 26 Desember 2026, setelah kunci web dibatasi: akun pertama berhasil masuk di komputer dan HP, latihan Kata di komputer sampai di server, keluar mengosongkan data di browser, dan akun kedua berhasil masuk tanpa membawa data akun pertama. Belum dicoba: latihan yang muncul di perangkat lain, dan kelompok. Coba juga satu email yang tidak didaftarkan: harus ditolak. Sejak masuk diwajibkan, tanpa login tidak ada layar lain yang boleh terbuka.

## Berikutnya untuk Claude Code

1. **Sesuaikan dengan hasil HP** begitu dikirim. Kesalahan di HP asli didahulukan dari semua yang lain.
2. **Tambah soal** menuju sasaran akhir SPEC 5.4, di sesi terpisah dengan `/soal-scores`. Dahulukan yang dipakai tes Maret, lalu April.

   | Tes | Bagian | Ada | Sasaran |
   |---|---|---|---|
   | IELTS | Writing Task 2 | 24 | 40 |
   | IELTS | Speaking (set) | 20 | 30 |
   | IELTS Academic | Writing Task 1 | 16 | 24 |
   | IELTS Academic | Reading (bacaan) | 12 | 24 |
   | IELTS | Listening (set 4 bagian) | 3 | 6 |
   | TOEFL iBT | Email dan Academic Discussion | 20 + 20 | 30 + 30 |
   | TOEFL iBT | Interview (set) | 20 | 30 |
   | TOEFL iBT | Listen and Repeat (set) | 12 | 20 |
   | TOEFL iBT | Build a Sentence | 80 | 150 |
   | TOEFL iBT | Reading dan Listening (set) | 2 + 2 | 4 + 4 |
   | Semua | Kata | 400 | 1.000 |

   General Training (4 set, 16 surat) dan TOEFL ITP (3 set) sudah memenuhi sasaran.
3. **Putaran perbaikan** berkala dengan `/perbaiki-scores`.

**15 Februari sampai hari tes:** tidak ada fitur baru. Yang boleh hanya perbaikan kesalahan, tambahan soal untuk bagian terlemah, dan perubahan bobot rencana. Setiap rilis kecil dan bisa dibatalkan. Rekan kantor baru diundang setelah semua butir SPEC bagian 8 terpenuhi.

---

## Tahap 0: Fondasi

- [x] Repo publik `SCORES`, GitHub Pages lewat GitHub Actions, dan uji setiap push.
- [x] Skill, agen, hook, dan skrip kerja. Larangan di CLAUDE.md dan kunci soal dijaga mesin.
- [x] Kerangka aplikasi: lima menu, dua bahasa, tema terang dan gelap, manifest, ikon, service worker.
- [x] `format-tes.js` dan `konversi.js`, setelah memeriksa ulang daftar di SPEC 2.4.
- [x] Login Google, IndexedDB, sinkronisasi, aturan Firestore beserta ujinya.
- [x] Halaman uji `uji-hp.html`.
- [x] Data SMARTS tidak berubah setelah SCORES dipasang dan datanya dihapus. *(Chrome di komputer, `tests/e2e.mjs`.)*
- [ ] Terpasang di iPhone dan Android, terbuka tanpa internet. *(Menunggu pemilik. Tanpa internet sudah lolos di Chrome.)*

## Tahap 1: v0.1, Writing dan Speaking

- [x] Isian awal, `rencana.js`, dan layar Hari Ini dengan satu tombol Mulai.
- [x] Editor Writing: simpan otomatis, jumlah kata, waktu, versi tulisan.
- [x] Latihan Speaking: pewaktu, perekaman, cadangan pilih berkas.
- [x] `prompt.js` dan `baca-hasil.js` untuk IELTS Writing, IELTS Speaking, email, Academic Discussion, dan Interview. Hasil dari dua chatbot berbeda terbaca.
- [x] Build a Sentence.
- [x] Penghitung target, catat skor buku, tautan resmi, dan grafik skor.
- [x] Alur Task 2, Speaking Part 2, email, dan Interview dari rencana sampai skor tercatat. *(Chrome lebar HP, `tests/alur/2-writing.mjs` dan `3-speaking.mjs`.)*

## Tahap 2: v0.5, Reading dan pengulangan

- [x] `ulang.js` (lima kotak), layar Kata, dan Buku Kesalahan, termasuk baris `salah` dari penilaian chatbot. Soal yang salah muncul lagi pada hari yang benar.
- [x] Mesin Reading: semua jenis soal IELTS Academic dan tiga jenis soal TOEFL iBT, mode belajar dan mode tes.
- [x] `tests/cek-soal.mjs` dan jalur uji buta. Paket yang sengaja diberi kunci salah tertangkap.
- [x] 12 bacaan IELTS Academic, 2 set Reading TOEFL iBT, 400 kata.
- [ ] Hari biasa selesai dalam sekitar 30 menit. *(Menunggu pemakaian sungguhan.)*

## Tahap 3: v1.0, Listening dan simulasi

- [x] `alat/buat-audio.py`, mesin Listening IELTS dan TOEFL iBT, unduh audio per paket.
- [x] Listen and Repeat, dan alur adaptif dua tahap untuk TOEFL iBT.
- [x] Simulasi per bagian dan simulasi penuh.
- [x] Kelompok dan hari beruntun, lencana, pengingat kalender.
- [x] Soal sesuai kolom v1.0 di SPEC 5.4.
- [ ] Semua MP3 didengarkan. *(Menunggu pemilik.)*
- [ ] Kelompok dan sinkron dicoba dengan dua akun Google sungguhan. *(Menunggu pemilik. Firebase sudah ada.)*

## Tahap 4 dan 5: v1.1, General Training dan TOEFL ITP

- [x] General Training: Reading tiga bagian dengan nomor bersambung, simulasi 40 soal, 4 set Reading (12 paket), 16 surat Task 1.
- [x] TOEFL ITP, skala 310-677: Listening dengan pertanyaan yang diucapkan, Structure, Written Expression, Reading, simulasi, dan 3 set lengkap (420 soal).

Hasil putaran perbaikan setiap tahap ada di `agen/TEMUAN.md`.

---

## Risiko

| Risiko | Tanda | Tindakan |
|---|---|---|
| Waktu habis untuk membuat aplikasi, bukan belajar | Seminggu tanpa tulisan yang dinilai | Bekukan pembangunan, pakai versi yang ada |
| Perekaman gagal di iPhone | Hasil `uji-hp.html` | Pakai perekam bawaan dan pilih berkas. Jangan habiskan waktu mengakalinya |
| Kunci soal salah | Laporan atau uji buta berbeda | Tarik paketnya ke `draf` hari itu juga |
| Skor chatbot terlalu murah hati | Skor SCORES jauh di atas skor resmi | Tulis selisihnya di Kemajuan, perketat prompt, minta penilaian manusia |
| Suara AI kurang alami | Saat pemilik mendengarkan audio | Pakai tautan resmi untuk Listening, audio sendiri hanya untuk kalimat pendek |
