# Rencana kerja SCORES

Baca `SPEC.md` dulu. Berkas ini mengatur urutan, bukan isi fitur.

**Prinsip urutan:** yang paling membantu tes Maret dan April 2027 dikerjakan lebih dulu. Keempat tes tetap didukung oleh mesin yang sama sejak awal, hanya isi soalnya yang menyusul.

Tanggal di bawah adalah **batas sasaran** yang dihitung mundur dari hari tes, bukan perkiraan lama pengerjaan. Bila sebuah tahap terlambat, kurangi jumlah soalnya, jangan lewati ujinya.

| Tahap | Versi | Isi | Batas sasaran |
|---|---|---|---|
| 0 | - | Fondasi dan uji iPhone | 31 Des 2026 |
| 1 | v0.1 | Writing dan Speaking untuk IELTS Academic dan TOEFL iBT, rencana harian | 10 Jan 2027 |
| 2 | v0.5 | Kata berulang, Buku Kesalahan, Reading | 24 Jan 2027 |
| 3 | v1.0 | Listening, simulasi, kelompok | 7 Feb 2027 |
| - | - | **Tes IELTS Oki, Maret 2027.** Mulai 15 Feb hanya perbaikan dan tambahan soal | |
| 4 | v1.1 | IELTS General Training | setelah tes IELTS, selesai 24 Desember 2026 |
| - | - | **Tes TOEFL iBT istri, April 2027** | |
| 5 | v1.1 | TOEFL ITP | setelah tes TOEFL iBT, selesai 24 Desember 2026 |

**Belajar tidak menunggu aplikasi.** Sampai v0.1 tayang, mulai dari bahan resmi gratis dan satu tulisan per minggu yang dinilai lewat chatbot.

---

## Persiapan: alat kerja

- [x] Skill, agen, hook, dan skrip untuk membangun, menguji, merilis, dan memperbaiki.
- [x] Larangan di CLAUDE.md dan kunci soal dijaga mesin.
- [x] GitHub Actions: uji setiap push, periksa tautan tiap bulan.

## Menunggu pemilik

Pekerjaan yang tidak bisa diselesaikan tanpa pemilik. Tahap berikutnya tetap berjalan.

1. ~~Tayangkan aplikasi.~~ Selesai 24 Desember 2026: `https://okiprakasa.github.io/SCORES/`.
2. **Coba di HP.** Buka `https://okiprakasa.github.io/SCORES/uji-hp.html` di iPhone dan Android, tekan setiap tombol, lalu kirim hasilnya ke Claude Code. Ulangi dari aplikasi yang sudah dipasang di layar utama.
3. **Tanggal tes yang pasti** untuk dua peserta, diisi di aplikasi (Setelan), bukan di repo.
4. **Firebase, bila ingin data sama di beberapa perangkat.** Aplikasi tetap berjalan tanpa ini.
   - [Firebase Console](https://console.firebase.google.com/): buat proyek baru (paket Spark, tanpa Google Analytics).
   - Security › Authentication › Sign-in method: aktifkan **Google** saja. Di Settings › Authorized domains tambahkan `okiprakasa.github.io`.
   - Databases & Storage › Firestore: buat database edisi Standard, lokasi `asia-southeast2` (Jakarta, tidak bisa diubah lagi), mode produksi. Tempel isi `firestore.rules` di tab Rules, lalu Publish.
   - Project settings › Your apps › ikon Web `</>`: daftarkan aplikasi (tanpa Firebase Hosting), lalu tempel `firebaseConfig` ke Claude Code. Claude memasangnya di `js/firebase-config.js`, memeriksa proyeknya, dan merilis.

---

## Tahap 0: Fondasi

**Yang dikerjakan pemilik**

- [x] Buat repo publik `SCORES` di GitHub, taruh `SPEC.md`, `PLAN.md`, dan `CLAUDE.md` di folder utama.
- [ ] Settings › Pages › Source: **GitHub Actions**.
- [ ] Buat proyek Firebase baru, paket **Spark**. Aktifkan login Google saja. Tambahkan `okiprakasa.github.io` ke Authorized domains.
- [ ] Buat Firestore di `asia-southeast2`, mode produksi.
- [ ] Siapkan satu iPhone dan satu Android untuk mencoba.
- [ ] Isi dua tanggal tes yang pasti.

**Yang dikerjakan Claude Code**

- [x] Kerangka aplikasi: lima menu, dua bahasa, tema terang dan gelap, manifest, ikon, service worker.
- [x] `format-tes.js` dan `konversi.js`, setelah memeriksa ulang daftar di SPEC bagian 2.4.
- [x] Login Google, IndexedDB, sinkronisasi, aturan Firestore beserta ujinya. Login dan sinkronisasi belum dicoba ke Firebase asli karena proyeknya belum ada.
- [x] Uji otomatis dan penayangan lewat GitHub Actions.
- [x] Halaman uji `uji-hp.html`: rekam, putar ulang, bagikan berkas, pengenalan suara, salin dan tempel, putar audio dari `Blob`.

**Lulus bila**

- [ ] Terpasang di iPhone dan Android, terbuka tanpa internet. *(Menunggu pemilik. Tanpa internet sudah lolos di Chrome.)*
- [ ] Hasil halaman uji di kedua HP dicatat di `CATATAN-HP.md`. Jalan Speaking disesuaikan dengan hasilnya. *(Menunggu pemilik.)*
- [x] (Chrome di komputer, `tests/e2e.mjs`; HP belum) Data SMARTS di HP yang sama tidak berubah setelah SCORES dipasang dan datanya dihapus.

**Putaran perbaikan Tahap 0 (23 Desember 2026):** layar awal kosong, data bocor saat berganti akun, setelan akun tertimpa perangkat baru, baris terhapus yang muncul lagi, alamat rusak, penyimpanan diblokir, dan tata letak laptop. Semuanya diperbaiki dan punya uji.

## Tahap 1: v0.1, Writing dan Speaking

- [x] Isian awal akun dan `rencana.js` beserta ujinya.
- [x] Layar Hari Ini dengan satu tombol Mulai.
- [x] Editor Writing: simpan otomatis, jumlah kata, waktu, versi tulisan.
- [x] Latihan Speaking: pewaktu, perekaman, cadangan pilih berkas.
- [x] `prompt.js` dan `baca-hasil.js` untuk IELTS Writing, IELTS Speaking, email, Academic Discussion, dan Interview.
- [x] Build a Sentence.
- [x] Penghitung target, catat skor buku, daftar tautan resmi, dan grafik skor sederhana.
- [x] Soal sesuai kolom v0.1 di SPEC bagian 5.4.

**Lulus bila**

- [x] Oki menyelesaikan satu Task 2 dan satu Speaking Part 2, dari rencana sampai skornya tercatat, di HP. *(Lolos di Chrome lebar HP, `tests/alur/2-writing.mjs` dan `3-speaking.mjs`. Belum dicoba di HP asli.)*
- [x] Istri menyelesaikan satu email dan satu set Interview dengan cara yang sama. *(Sama seperti di atas.)*
- [x] Hasil dari dua chatbot berbeda terbaca. Contoh hasil yang rusak ikut menjadi berkas uji.

Pemakaian sungguhan tiga hari digabung dengan masa coba setelah Tahap 3, atas permintaan pemilik untuk langsung lanjut.

## Tahap 2: v0.5, Reading dan pengulangan

- [x] `ulang.js` (lima kotak) dan layar Kata.
- [x] Buku Kesalahan, termasuk baris `salah` dari penilaian chatbot.
- [x] Mesin Reading: semua jenis soal IELTS Academic dan tiga jenis soal TOEFL iBT, mode belajar dan mode tes.
- [x] `nilai.js` untuk pilihan ganda dan isian singkat.
- [x] `tests/cek-soal.mjs` lengkap dan jalur uji buta.
- [x] 8 bacaan IELTS Academic, 1 set Reading TOEFL iBT, 200 kata. *(Jadi: 12 bacaan, 2 set, 400 kata. Semuanya lolos uji buta.)*

**Lulus bila**

- [x] Satu paket yang sengaja diberi kunci salah tertangkap uji mesin atau uji buta. *(`tests/alat.mjs`.)*
- [x] Soal yang dijawab salah muncul lagi pada hari yang benar. *(`tests/alur/5-kata.mjs`.)*
- [ ] Hari biasa dengan rencana penuh selesai dalam sekitar 30 menit, diukur dengan pemakaian sungguhan. *(Menunggu pemakaian. Rencana untuk hari 30 menit paling lama 34 menit, `tests/logika/rencana.mjs`.)*

## Tahap 3: v1.0, Listening dan simulasi

- [x] `alat/buat-audio.py`. Satu contoh dibuat dan diperiksa dulu, baru sisanya.
- [x] Mesin Listening IELTS dan TOEFL iBT, unduh audio per paket.
- [x] Listen and Repeat.
- [x] Alur adaptif dua tahap untuk TOEFL iBT.
- [x] Simulasi per bagian dan simulasi penuh.
- [x] Kelompok dan hari beruntun, lencana, pengingat kalender.
- [x] Sisa soal sesuai kolom v1.0 di SPEC bagian 5.4.

**Lulus bila** semua butir SPEC bagian 8 terpenuhi. Rekan kantor baru diundang setelah ini.

- [ ] Mendengarkan semua MP3. *(Menunggu pemilik. Audionya baru diperiksa mesin, lihat SPEC 5.5. Setelah didengar, ganti `tinjau.didengar` di berkas soalnya dengan nama dan tanggal.)*
- [ ] SPEC bagian 8 butir 1, terpasang dan terbuka tanpa internet di iPhone dan Android asli. *(Menunggu pemilik.)*
- [ ] Kelompok dan sinkron dicoba dengan dua akun Google sungguhan. *(Menunggu pemilik, setelah proyek Firebase ada. Sudah lolos dengan Firebase tiruan dan emulator aturan.)*

## 15 Februari sampai hari tes

Tidak ada fitur baru. Yang boleh: perbaikan kesalahan, tambahan soal untuk bagian terlemah, dan perubahan bobot rencana. Setiap rilis harus kecil dan bisa dibatalkan.

## Tahap 4 dan 5

**v1.1, General Training.** Bagian lain memakai soal IELTS yang sudah ada.

- [x] Reading tiga bagian: teks praktis, nomor bersambung, dan simulasi 40 soal.
- [x] 4 set Reading (12 paket) dan 16 surat Task 1.

**v1.1, TOEFL ITP.** Dirilis bersama General Training. Skala 310-677.

- [x] Listening dengan pertanyaan yang diucapkan, Structure, Written Expression, dan Reading.
- [x] Simulasi per bagian dan seluruh tes.
- [x] 3 set lengkap (420 soal).

**Putaran perbaikan Tahap 4 dan 5 (24 Desember 2026):** tiga belas masalah dari peninjau dan pemakaian sendiri, antara lain simulasi Structure yang gagal dibuka, satu bagian mudah yang mendapat skor penuh, dan pemeriksa audio yang melewatkan kalimat. Semuanya diperbaiki, dan yang menyangkut aplikasi punya uji.

- Sesudahnya: putaran perbaikan berkala seperti folder `agen/` di SMARTS.

---

## Risiko

| Risiko | Tanda | Tindakan |
|---|---|---|
| Waktu habis untuk membuat aplikasi, bukan belajar | Seminggu tanpa tulisan yang dinilai | Bekukan pembangunan, pakai versi yang ada |
| Perekaman gagal di iPhone | Halaman uji tahap 0 | Pakai perekam bawaan dan pilih berkas. Jangan habiskan waktu mengakalinya |
| Kunci soal salah | Laporan atau uji buta berbeda | Tarik paketnya ke `draf` hari itu juga |
| Skor chatbot terlalu murah hati | Skor SCORES jauh di atas skor resmi | Tulis selisihnya di Kemajuan, perketat prompt, minta penilaian manusia |
| Suara AI kurang alami | Contoh pertama tahap 3 | Pakai tautan resmi untuk Listening, audio sendiri hanya untuk kalimat pendek |

---

## Perintah di Claude Code

Jalankan dari folder repo `SCORES`.

| Perintah | Kapan |
|---|---|
| `/tahap-scores` | Mengerjakan atau melanjutkan tahap. Diakhiri satu putaran perbaikan |
| `/soal-scores 4 reading ielts-ac` | Membuat soal, di sesi terpisah dari pembuatan fitur |
| `/perbaiki-scores` | Putaran perbaikan kapan saja, misalnya `/perbaiki-scores tampilan` |
| `/rilis-scores batalkan <commit>` | Mengembalikan rilis yang bermasalah |
