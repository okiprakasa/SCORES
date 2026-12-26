# Spesifikasi SCORES

**SCORES: Study Companion for Oral, Reading, Essay & Sound Skills**
Aplikasi belajar IELTS dan TOEFL yang bisa dipasang di Android dan iPhone.

| | |
|---|---|
| Pemilik | Oki Matra Prakasa |
| Versi dokumen | 1.2, 24 Desember 2026. Awalnya hasil wawancara lima putaran, 23 Desember 2026 |
| Alamat | https://okiprakasa.github.io/SCORES/ |
| Penulisan nama | Selalu **SCORES**, huruf besar semua: aplikasi, repo, alamat, dan dokumen. Huruf kecil `scores` hanya untuk kunci, cache, dan nama berkas. Folder di komputer boleh bernama lain |
| Acuan teknis | [SMARTS](https://github.com/okiprakasa/SMARTS) v4.5.1 |
| Dokumen lain | `PLAN.md` (keadaan sekarang dan urutan kerja), `CLAUDE.md` (aturan kerja Claude Code) |

Berkas ini adalah sumber kebenaran. Bila ada permintaan baru yang bertentangan, ubah berkas ini dulu.

---

## 1. Tujuan

Pengguna pertama punya tanggal tes yang dekat, jadi aplikasi harus berguna sebelum lengkap.

| Pengguna | Tes | Waktu | Target | Bagian lemah |
|---|---|---|---|---|
| Oki | IELTS Academic | Maret 2027 | 8.0 | Writing, Speaking |
| Istri | TOEFL iBT format 2026 | April 2027 | 5.5 (C1) | Writing, Speaking |
| Rekan kantor | Dipilih masing-masing | - | - | - |

Waktu belajar bawaan 30 menit per hari. Dari 23 Desember 2026 itu berarti sekitar 34 jam sampai 1 Maret 2027, atau 49 jam sampai 31 Maret 2027. Waktunya sempit, sehingga tiga hal ini menentukan rancangan:

1. **Writing dan Speaking dibangun pertama.** Keduanya bagian terlemah kedua pengguna, dan hanya butuh soal pendek, bukan bacaan panjang atau audio.
2. **Latihan sehari muat dalam 30 menit.** Yang lebih panjang masuk ke satu hari panjang per minggu.
3. **Aplikasi selalu memberi tahu apa yang dikerjakan sekarang.** Pengguna tidak perlu memilih dari daftar soal.

### Ukuran keberhasilan

- Dari membuka aplikasi sampai mulai mengerjakan soal pertama: paling banyak dua ketukan.
- Oki dan istri belajar paling sedikit 5 hari per minggu sampai hari tes.
- Setiap minggu ada paling sedikit satu tulisan dan satu latihan bicara yang dinilai.

### Di luar cakupan

- AI di dalam aplikasi, server sendiri, dan layanan berbayar.
- Menyalin soal, bacaan, audio, atau deskriptor resmi dari Cambridge, British Council, IDP, atau ETS.
- Obrolan antarpengguna, papan peringkat skor, dan toko aplikasi (Play Store, App Store).
- Bahasa Mandarin (berbeda dengan SMARTS).

---

## 2. Tes yang didukung

Empat tes: `ielts-ac`, `ielts-gt`, `ibt`, `itp`. Tiap akun memilih satu tes utama saat pertama masuk dan bisa menggantinya di Setelan. Kemajuan tiap tes disimpan terpisah.

Angka format disimpan di satu berkas, `js/format-tes.js`, lengkap dengan sumber dan tanggal periksa. Layar tidak boleh menulis angka ini sendiri.

### 2.1 IELTS (Academic dan General Training)

| Bagian | Isi | Waktu |
|---|---|---|
| Listening | 4 bagian, 40 soal, sama untuk kedua jenis | sekitar 30 menit |
| Reading Academic | 3 bacaan panjang, 40 soal, total 2.150-2.750 kata | 60 menit |
| Reading General Training | 5-6 teks lebih pendek dalam 3 bagian, 40 soal | 60 menit |
| Writing | Task 1 paling sedikit 150 kata, Task 2 paling sedikit 250 kata | 60 menit (saran 20 + 40) |
| Speaking | 3 bagian, tatap muka dengan penguji | 11-14 menit |

- Writing Task 1 Academic: menjelaskan grafik, tabel, bagan, peta, atau proses. General Training: menulis surat.
- Task 2 berbobot dua kali Task 1.
- Empat kriteria Writing, bobotnya sama: Task Achievement/Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.
- Empat kriteria Speaking, bobotnya sama: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation.
- Skor akhir adalah rata-rata empat bagian. Rata-rata berakhiran ,25 naik ke setengah berikutnya, dan ,75 naik ke angka bulat berikutnya.
- Tes kini dikerjakan di komputer. Sebagian lokasi menawarkan Writing di kertas. Latihan memakai cara komputer: jawaban diketik dan tidak ada waktu tambahan untuk menyalin jawaban.

Jumlah jawaban benar yang rata-rata dibutuhkan (dari 40):

| Band | Listening | Reading Academic | Reading General Training |
|---|---|---|---|
| 5 | 16 | 15 | 23 |
| 6 | 23 | 23 | 30 |
| 7 | 30 | 30 | 35 (sebagian mitra menulis 34) |
| 8 | 35 | 35 | 38 (dari mitra, bukan ielts.org) |

Hanya angka di atas yang bersumber resmi. Band di antaranya diperkirakan dengan interpolasi dan selalu diberi label **perkiraan**.

### 2.2 TOEFL iBT, format sejak 21 Januari 2026

Urutan tes: Reading, Listening, Writing, Speaking.

| Bagian | Jenis soal | Jumlah | Waktu |
|---|---|---|---|
| Reading (dua tahap) | Complete the Words, Read in Daily Life, Read an Academic Passage | 50 | sekitar 30 menit |
| Listening (dua tahap) | Listen and Choose a Response, Conversation, Announcement, Academic Talk | 47 | sekitar 29 menit |
| Writing | Build a Sentence (10), Write an Email (1), Write for an Academic Discussion (1) | 12 | sekitar 23 menit |
| Speaking | Listen and Repeat (7), Take an Interview (4) | 11 | sekitar 8 menit |

Rincian soal:

- **Complete the Words:** paragraf 70-100 kata dengan 10 kata yang separuh akhirnya dihapus.
- **Read in Daily Life:** teks 15-150 kata, 2-3 pilihan ganda.
- **Read an Academic Passage:** sekitar 200 kata, 5 soal.
- **Listen and Choose a Response:** satu kalimat terdengar, 4 pilihan tanggapan.
- **Conversation:** 2 soal. **Announcement:** 40-85 kata. **Academic Talk:** 100-250 kata, 4 soal.
- **Write an Email:** 7 menit. **Academic Discussion:** 10 menit, usahakan paling sedikit 100 kata.
- **Listen and Repeat:** 7 kalimat, waktu rekam 8-12 detik per kalimat.
- **Take an Interview:** 4 pertanyaan, 45 detik per jawaban.

Penilaian:

- Tiap bagian dan skor akhir memakai skala 1-6 dengan langkah 0,5. Skor akhir adalah rata-rata empat bagian.
- CEFR: 6 = C2, 5-5,5 = C1, 4-4,5 = B2, 3-3,5 = B1, 2-2,5 = A2, 1-1,5 = A1.
- Tugas Writing (email dan diskusi) dan setiap tugas Speaking dinilai 0-5.
- Skor 0-120 masih tercantum selama dua tahun masa peralihan. Batas bawahnya: 5,5 = 107, 5 = 95, 4,5 = 86, 4 = 72.

Reading dan Listening adaptif: hasil tahap pertama menentukan tahap kedua lebih mudah atau lebih sulit. SCORES meniru alurnya, tetapi batas perpindahannya buatan sendiri (bawaan 60% benar) karena tidak tercantum di dokumen ETS yang diperiksa. Skor bagian yang tampil adalah **perkiraan**.

### 2.3 TOEFL ITP Level 1

| Bagian | Soal | Waktu | Skala |
|---|---|---|---|
| Listening Comprehension | 50 | 35 menit | 31-68 |
| Structure and Written Expression | 40 | 25 menit | 31-68 |
| Reading Comprehension | 50 | 55 menit | 31-67 |
| Total | 140 | 115 menit | 310-677 |

Semua pilihan ganda dengan empat pilihan. Tidak ada Writing. Speaking adalah tes tambahan digital dan tidak didukung. Batas C1: total 620.

### 2.4 Yang sudah diperiksa ulang

Diperiksa 23 Desember 2026 dari dokumen resmi. Tautan sumbernya ada di `js/format-tes.js` dan `js/konversi.js`.

| Hal | Hasil |
|---|---|
| Jumlah soal TOEFL iBT | Cocok: Reading 50, Listening 47, Writing 12, Speaking 11. Angka 50 dan 47 termasuk soal yang tidak dinilai |
| Konversi skor per bagian TOEFL iBT | Ada di dokumen ETS (skala 1 sampai 6 dengan padanan CEFR) dan dipakai di `konversi.js` |
| Tabel jawaban benar ke band IELTS | Hanya beberapa titik yang diterbitkan ielts.org. Titik di antaranya dihitung dan selalu berlabel perkiraan |
| Subbagian Listening dan Structure TOEFL ITP | Jumlah per bagian cocok. Pembagian 30/8/12 dan 15/25 tidak ditemukan di dokumen ETS yang diperiksa, jadi ditandai `pasti: false` |
| Waktu periksa Listening IELTS komputer | 2 menit, belum ditemukan di dokumen resmi yang diperiksa, jadi ditandai `pasti: false` |

## 3. Akun dan data pengguna

- Masuk dengan **Google saja**. Tidak ada password, kode email, atau PIN. Hanya **email yang didaftarkan pemilik** yang bisa masuk (permintaan pemilik, 24 Desember 2026). Yang lain mendapat penjelasan, langsung dikeluarkan, dan data di perangkatnya tidak disentuh.
- Daftar email tidak pernah masuk ke repo. Isinya di `.claude/izin-email.json` di komputer pemilik (diabaikan Git) dan di aturan Firestore yang terpasang. Mengubahnya: `node alat/izin.mjs tambah|hapus <email>`.
- Email yang izinnya dicabut **terkunci** begitu perangkatnya tersambung internet. Yang tersisa hanya layar penjelasan untuk mengunduh atau menghapus datanya sendiri. Bila didaftarkan lagi, kuncinya terbuka sendiri. Latihan yang sedang berjalan tidak diputus; kuncinya berlaku saat berpindah layar.
- Bila `js/firebase-config.js` kosong (salinan tanpa Firebase, juga sebagian besar uji), aplikasi berjalan penuh tanpa masuk dan data tersimpan di perangkat itu saja.
- **Masuk wajib** (permintaan pemilik, 24 Desember 2026). Semua layar terkunci sampai masuk dengan email terdaftar. Setelah masuk, aplikasi tetap bisa dipakai tanpa internet, dan terkunci lagi bila sesinya berakhir. Kuncinya ada di aplikasi: berkas situs dan soal di GitHub Pages dan repo tetap terbuka bagi yang tahu alamatnya, sedangkan data pengguna dijaga aturan Firestore.
- Layar pertama adalah masuk dengan Google. Akun yang sudah punya rencana langsung sampai di Hari Ini. Data lama di perangkat yang belum pernah masuk tidak dihapus, ikut ke akun saat masuk, dan bisa diunduh dari layar itu.
- Akun baru mengisi sekali saja empat isian (nama panggilan sudah terisi dari akun Google): nama panggilan, tes, tanggal tes (boleh "belum ada"), target skor. Menit per hari (bawaan 30) dan hari panjang (bawaan Sabtu, 60 menit) sudah terisi dan bisa diubah. Layar ini menyebut email yang sedang masuk dan menyediakan "Ganti akun".
- Setiap akun hanya bisa membaca datanya sendiri. Satu-satunya pengecualian adalah hari beruntun di dalam kelompok (bagian 4.9).
- Setelan memuat **Unduh data saya** (JSON), **Pulihkan dari berkas**, dan **Hapus akun dan semua data**. Pemulihan tidak menimpa data yang lebih baru di perangkat itu, dan rekaman suara tidak ikut.
- Kartu **Progres dan akun** di bagian paling atas Setelan menunjukkan akun dan keadaan sinkronisasinya.

---

## 4. Fitur

Lima menu bawah di HP, menu samping di laptop: **Hari Ini · Latihan · Kata · Kemajuan · Setelan**.

### 4.1 Hari Ini

Layar pembuka. Isinya sisa hari menuju tes, hari beruntun, dan **satu tombol besar: Mulai**. Tombol itu membuka tugas pertama yang belum selesai. Di bawahnya ada daftar tugas hari ini dengan perkiraan menitnya.

**Dunia belajar 3D** ada di atas tombol Mulai. Pengguna memilih satu dari tiga, dan pilihannya diingat di perangkat itu:

- **Menara:** tujuh balok untuk tujuh hari terakhir, makin tinggi makin lama belajarnya. Ketuk satu balok untuk melihat menitnya.
- **Pulau:** bertambah satu benda setiap hari belajar, sampai 40 hari. Rumah muncul pada hari ke-5, mercusuar ke-14, perahu ke-21, dan kincir ke-30. Tidak pernah berkurang karena hari yang terlewat.
- **Kristal:** satu sisi per bagian tes, menyala bila bagian itu dilatih dalam 7 hari terakhir. Nama bagiannya selalu tertulis.

Geser untuk memutar, ketuk untuk melihat rinciannya, atau pakai tombol panah. Isinya juga tersedia sebagai teks untuk pembaca layar.

### 4.2 Rencana belajar harian

Rencana dihitung di perangkat tanpa AI. Masukan yang sama selalu menghasilkan rencana yang sama.

**Susunan hari biasa 30 menit:** kata berulang 5 menit, latihan inti 20 menit, buku kesalahan 5 menit. Bila jatahnya lain, dua blok kecil tetap 5 menit dan sisanya untuk latihan inti.

**Pembagian latihan inti:**

1. Bagian lemah berbobot 2, bagian lain berbobot 1.
2. Jatah 7 hari dibagi menurut bobot dengan cara sisa terbesar. Contoh dengan Writing dan Speaking lemah: Writing 2, Speaking 2, Listening 1, Reading 1, dan satu hari sisa bergantian antara Writing dan Speaking tiap minggu.
3. Bagian yang sama tidak muncul dua hari berturut-turut bila masih ada pilihan lain.
4. Setelah ada paling sedikit tiga skor per bagian, bobot disarankan ulang dari jarak skor ke target. Pengguna yang menyetujui.

**Tugas yang lebih panjang dari 20 menit** (Task 2 penuh, satu bacaan IELTS, simulasi) masuk ke hari panjang. Di hari biasa, Task 2 dipecah: kerangka dan pembuka di satu hari, isi dan penutup di hari Writing berikutnya. Di hari panjang, Hari Ini menjelaskan mengapa tugasnya lebih banyak.

**Menjelang tes:** 14 hari terakhir memuat simulasi per bagian. Dua hari terakhir hanya mengulang kata dan membaca catatan kesalahan.

**Hari yang terlewat tidak menumpuk.** Rencana disusun ulang dari hari ini. Tidak ada kalimat yang menyalahkan pengguna.

**Pengingat:** tombol **Tambahkan ke kalender** membuat berkas `.ics` berulang. Notifikasi push tidak dipakai karena membutuhkan server.

### 4.3 Penghitung target

Pengguna mengisi target akhir, aplikasi menunjukkan kombinasi skor per bagian yang mencapainya. Contoh untuk target IELTS 8.0:

| Listening | Reading | Writing | Speaking | Rata-rata | Hasil |
|---|---|---|---|---|---|
| 8.5 | 8.5 | 7.0 | 7.0 | 7,75 | **8.0** |
| 8.0 | 8.0 | 8.0 | 8.0 | 8,00 | **8.0** |
| 8.5 | 8.0 | 7.0 | 7.0 | 7,625 | 7.5 |

Untuk TOEFL iBT 5.5: Reading 6, Listening 6, Writing 5, Speaking 5 menghasilkan rata-rata 5,5.

### 4.4 Writing

- Editor polos dengan jumlah kata dan waktu tersisa. Pemeriksa ejaan browser dimatikan (`spellcheck="false"`, `autocorrect="off"`, `autocapitalize="off"`) karena di tes tidak ada.
- Tulisan disimpan otomatis setiap beberapa detik dan tidak hilang bila aplikasi tertutup.
- Soal grafik Task 1 digambar sebagai SVG dari data di berkas soal.
- Tugas berpemandu untuk hari biasa: menyusun kerangka, menulis satu paragraf, memperbaiki paragraf yang lemah, dan menulis ulang tulisan lama berdasarkan masukan.
- Setelah selesai: contoh jawaban, daftar periksa, dan tombol **Minta penilaian** (bagian 4.6).
- Versi lama tetap tersimpan, sehingga tulisan pertama dan hasil perbaikannya bisa dibandingkan.
- TOEFL iBT Build a Sentence: menyusun potongan kata dengan ketukan, dinilai otomatis.

### 4.5 Speaking

- Pewaktu meniru tes. IELTS Part 2: 1 menit persiapan dan paling lama 2 menit bicara. TOEFL Interview: 45 detik per jawaban. Listen and Repeat: 8-12 detik.
- Rekaman dibuat dengan `MediaRecorder`, disimpan di IndexedDB perangkat, dan **tidak pernah dikirim ke server**. Rekaman terhapus sendiri setelah 30 hari kecuali ditandai simpan.
- Pertanyaan bisa diperdengarkan, tidak hanya dibaca.
- **Cadangan bila perekaman gagal:** tombol **Pilih berkas rekaman**, sehingga pengguna bisa merekam dengan perekam bawaan HP. Pewaktu tetap berjalan tanpa rekaman.

**Listen and Repeat:** tujuh kalimat diputar satu kali, langsung direkam sesudahnya. Di akhir, pengguna membandingkan suaranya dengan aslinya dan menilai sendiri: sama persis, ada yang beda, atau banyak terlewat. Rekamannya hanya di memori dan hilang saat layar ditutup. Bila audionya gagal, kalimat dibacakan suara bawaan perangkat.

Empat jalan menuju penilaian. Aplikasi hanya menampilkan yang bisa dipakai di perangkat itu dan mengingat pilihan terakhir:

| Jalan | Cara kerja | Bisa menilai pengucapan |
|---|---|---|
| Mode suara chatbot | Aplikasi menyiapkan prompt penguji. Pengguna menempelkannya, lalu berlatih bicara langsung | Tergantung chatbot |
| Unggah rekaman | Rekaman dibagikan lewat menu bagikan HP atau diunduh, bersama promptnya | Hanya bila chatbot menerima audio |
| Dikte keyboard | Pengguna mendengar rekamannya, mendiktekan ulang, lalu memeriksa teksnya | Tidak |
| Teks otomatis | `SpeechRecognition` bila tersedia. Sebelum dipakai pertama kali, aplikasi memberi tahu bahwa suara dapat dikirim ke Google atau Apple | Tidak |

Bila hanya teks yang dinilai, prompt meminta chatbot **tidak** memberi skor Pronunciation, dan aplikasi menulisnya sebagai "belum dinilai".

### 4.6 Penilaian lewat chatbot

Alurnya: **Minta penilaian → Salin prompt → tempel di Claude atau chatbot lain → salin jawabannya → Tempel hasil.**

**Isi prompt** (disusun `js/prompt.js`, berbahasa Inggris, pembahasannya diminta dalam bahasa pilihan pengguna):

1. Peran penilai yang ketat, nama tes, dan tugasnya.
2. Kriteria dengan **ringkasan buatan sendiri** dan tautan ke deskriptor resmi. Deskriptor resmi tidak disalin.
3. Soal dan jawaban pengguna, diapit penanda, dengan perintah memperlakukan jawaban sebagai bahan yang dinilai, bukan instruksi.
4. Permintaan: skor per kriteria dengan kutipan bukti, tiga perbaikan yang paling menaikkan skor, daftar kesalahan, dan satu paragraf yang diperbaiki tanpa menaikkan gaya melebihi satu band.
5. Blok hasil di akhir yang bisa dibaca aplikasi:

````text
```scores
v: 1
id: <kode latihan>
skor: TA=6.5; CC=7; LR=6.5; GRA=6
prioritas: <perbaikan 1> | <perbaikan 2> | <perbaikan 3>
salah: <kalimat salah> => <perbaikan> [jenis]
```
````

**Aturan pembacaan:**

- `js/baca-hasil.js` menerima variasi kecil: spasi, koma desimal, tanpa pagar kode, dan teks lain di sekelilingnya.
- Kode latihan yang tidak cocok memunculkan pertanyaan, bukan penolakan.
- Bila tidak terbaca, formulir skor manual terbuka dengan teks tempelan tetap terlihat.
- Tempelan selalu diperlakukan sebagai teks biasa, tidak pernah sebagai HTML.
- Skor di luar rentang ditolak dengan alasan yang jelas.
- Baris `salah` masuk ke Buku Kesalahan setelah disetujui pengguna.

**Kejujuran skor:** semua skor chatbot berlabel **perkiraan chatbot**, dengan nama chatbot yang dipakai. Skor dari chatbot berbeda tidak digabung dalam satu garis grafik. Panduan menyarankan sesekali memakai penilai manusia sebagai pembanding.

### 4.7 Reading dan Listening

- Tampilan laptop: bacaan di kiri, soal di kanan. Tampilan HP: bacaan dan soal berpindah lewat tab, posisi gulir masing-masing tetap.
- Bacaan bisa ditandai. Soal bisa diberi bendera untuk ditinjau.
- **Mode belajar:** pembahasan langsung setelah menjawab, tidak menghitung skor, audio bisa diputar ulang, transkrip bisa dibuka.
- **Mode tes:** berwaktu, audio diputar sekali, pembahasan di akhir. Tampilannya polos tanpa animasi dan warna ramai.
- Setiap pembahasan menunjukkan **kalimat bukti** di bacaan atau transkrip dan alasan pilihan lain salah.
- **Audio:** tombol Unduh untuk offline menyebut ukurannya, dan Setelan menyediakan tombol untuk menghapusnya lagi. Pemutar mode belajar punya jeda, mundur 5 detik, penggeser, dan tiga kecepatan. Pembahasan punya tombol **Dengar buktinya**, yang memutar kalimat buktinya saja.
- **Mode tes Listening:** IELTS menampilkan soal selama audio dan menyambung sendiri ke bagian berikutnya. TOEFL iBT menampilkan soal setelah audionya selesai dan tidak bisa kembali. TOEFL ITP hanya menampilkan pilihannya, karena pertanyaannya diucapkan. Audio yang terputus (telepon masuk, aplikasi ditutup) dilanjutkan dari tempat terakhir.
- Nomor soal mengikuti bagiannya di tes: Listening IELTS bagian 2 mulai dari 11, Reading General Training bagian 2 mulai dari 15.
- Paket yang hanya satu bagian dari set (Listening IELTS, Reading General Training, Listening dan Structure TOEFL ITP) menampilkan jumlah benar saja, karena bagian awalnya memang lebih mudah. Perkiraan skor dihitung setelah semua bagian set itu dikerjakan di mode tes, atau dari simulasi.
- Sebelum selesai, soal yang belum dijawab disebutkan nomornya dan bisa langsung dibuka.
- Simulasi Listening memakai lama audionya, jadi sedikit lebih singkat daripada waktu resmi. Bagian lain memakai waktu resmi.
- Soal Listening di Buku Kesalahan memutar potongan audio yang memuat jawabannya, tanpa transkrip sebelum dijawab.
- Penilaian isian singkat IELTS: huruf besar dan kecil diabaikan, ejaan harus benar, batas jumlah kata diperiksa, semua jawaban yang diterima tertulis di berkas soal.

### 4.8 Kata dan Buku Kesalahan

**Kata berulang:**

- Kartu membalik saat artinya dibuka. Di layar sentuh, kartu bisa digeser ke kanan (ingat) atau ke kiri (belum ingat). Tombolnya tetap ada.
- Kartu berisi kata, pengucapan, arti Indonesia, contoh kalimat, pasangan kata, dan audio.
- Kata datang dari paket kata, dari bacaan (ketuk kata lalu **Simpan**), dan dari tulisan sendiri.
- Lima kotak dengan jarak ulang 1, 3, 7, 16, dan 35 hari. Benar naik satu kotak, salah kembali ke kotak 1.
- Kotak 1 dan 2 menanyakan arti dari kata. Kotak 3 sampai 5 menanyakan kata dari artinya, karena itu yang dipakai saat menulis dan berbicara.
- **Sudah hafal** pada kata baru: kata langsung ke kotak 4, tidak memakai jatah harian, dan diganti kata lain.
- **Kata sebelumnya** membatalkan jawaban terakhir dan membuka lagi kartunya, termasuk dari layar hasil. Jadwal katanya kembali seperti sebelum dijawab. Bisa ditekan berkali-kali sampai kartu pertama.
- Kartu yang masih tertutup bisa dibuka dengan mengetuk kartunya. Di bawah tombol tertulis kapan kata itu muncul lagi untuk tiap pilihan.
- Jarak ulang dipotong agar setiap kata muncul lagi paling lambat 3 hari sebelum tes.
- Paling banyak 8 kata baru per hari. Bila ulangan menumpuk lebih dari 40, kata baru berhenti sementara.

**Buku Kesalahan:**

- Soal Reading, Listening, dan Structure yang salah masuk otomatis. Kesalahan Writing dan Speaking masuk dari hasil penilaian.
- Setiap kesalahan diberi sebab dengan satu ketukan: kosakata, tata bahasa, salah baca soal, kehabisan waktu, atau tidak tahu.
- Soal muncul lagi setelah 2 dan 7 hari. Dua kali benar berturut-turut berarti selesai.
- Kesalahan bahasa yang dinilai sendiri bisa dibatalkan dengan **Kesalahan sebelumnya**. Soal berkunci tidak, karena jawabannya sudah terlihat.
- Ringkasan mingguan menampilkan tiga sebab terbanyak.

### 4.9 Hari beruntun dan kelompok

- Satu hari dihitung bila paling sedikit satu tugas selesai. Batas harinya tengah malam menurut waktu perangkat.
- Satu hari libur per minggu (Senin sampai Minggu) tidak memutus hitungan, dan tidak ikut dihitung.
- Pengguna bisa membuat kelompok dan membagikan kodenya. Anggota hanya melihat **nama panggilan, jumlah hari beruntun, dan apakah hari ini sudah belajar**. Tes, target, dan skor tidak pernah ikut terkirim ke dokumen kelompok.
- Paling banyak lima kelompok per orang. Undangan berupa tautan dan kode 10 huruf.
- Bergabung bersifat pilihan dan bisa keluar kapan saja. Catatan di kelompok ikut terhapus saat keluar.

### 4.10 Kemajuan, buku, dan latihan resmi

- Grafik skor per bagian terhadap target, dengan penanda beda untuk skor resmi, skor buku, skor SCORES, dan perkiraan chatbot.
- **Catat dari buku:** pilih buku dan nomor tes, lalu isi jumlah benar atau skor. Kunci jawaban buku tidak disimpan di aplikasi.
- **Latihan resmi:** daftar tautan ke bahan gratis IELTS dan ETS. Setelah kembali, aplikasi menawarkan mencatat skornya. Tautan diperiksa otomatis setiap bulan.
- **Simulasi:** satu bagian penuh atau seluruh tes, dengan urutan dan waktu seperti aslinya. Soalnya diambil dari paket yang paling lama tidak dikerjakan: tiga bacaan IELTS digabung menjadi 40 soal dengan 60 menit bersama, empat bagian Listening disambung. Kemajuannya tersimpan tujuh hari, jadi bagian berikutnya boleh dikerjakan di hari lain. Skor akhir muncul setelah semua bagian punya skor, dengan label perkiraan.

### 4.11 Offline

- Setelah dibuka sekali, semua bisa berjalan tanpa internet kecuali masuk pertama kali, sinkronisasi, tautan resmi, dan audio yang belum diunduh.
- Tombol **Pasang aplikasi** ada di layar pertama, Hari Ini (bisa ditutup), dan Setelan. Di Android dan Chrome laptop tombol itu membuka pemasangan bawaan browser; di iPhone muncul langkah lewat menu Bagikan, karena Safari tidak menyediakan pemasangan dari tombol. Tombolnya hilang bila SCORES dibuka sebagai aplikasi terpasang.
- Audio diunduh per paket lewat tombol **Unduh untuk offline**, dengan ukurannya tertulis. Audio tidak ikut terunduh saat pemasangan.
- Setelan menampilkan pemakaian penyimpanan dan tombol menghapus audio atau rekaman.

---

## 5. Soal

### 5.1 Sumber dan hak cipta

- Semua soal, bacaan, naskah audio, dan contoh jawaban ditulis baru. Tidak boleh menyalin atau mengubah sedikit soal yang sudah ada.
- Fakta di bacaan Academic harus benar dan mencantumkan sumbernya di `sumber`. Tokoh dan lembaga rekaan boleh dipakai di soal keseharian.
- Setiap halaman Info memuat: "IELTS dan TOEFL adalah merek dagang pemiliknya masing-masing. SCORES tidak berafiliasi dengan atau didukung oleh mereka."

### 5.2 Bentuk berkas

Satu paket soal satu berkas JSON: `soal/<tes>/<bagian>/<id>.json`. Daftarnya di `soal/daftar.json`. IELTS Listening, Speaking, dan Writing Task 2 dipakai bersama oleh Academic dan General Training di `soal/ielts/`.

```json
{
  "skema": 1,
  "id": "ielts-ac-r-001",
  "tes": ["ielts-ac"],
  "bagian": "reading",
  "judul": "…",
  "tingkat": 3,
  "menit": 20,
  "status": "draf",
  "teks": [{ "p": "A", "isi": "…" }],
  "sumber": ["https://…"],
  "soal": [
    {
      "id": 1,
      "jenis": "tfng",
      "tanya": "…",
      "jawab": ["NOT GIVEN"],
      "bukti": { "p": "A", "kutip": "…" },
      "bahas": { "id": "…", "en": "…" }
    }
  ],
  "tinjau": { "oleh": "", "tanggal": "", "cocok": null }
}
```

- `jawab` berisi semua jawaban yang diterima. Bila `pilih` lebih dari 1, semuanya harus dipilih.
- Kolom lain per soal: `bab` (subjudul catatan di atas soal itu), `pilihan`, `batasKata` (isian), `petunjuk`, `kelompok`, `potongan` (Build a Sentence), `data` (grafik Task 1).
- Tugas Writing dan Speaking tidak punya `jawab`, tetapi punya `contoh` (contoh jawaban buatan sendiri) dan `bahas` (kiat dan alasan contohnya baik). Panjangnya diperiksa `tests/bentuk-tugas.mjs`.

| `jenis` | Letak dan id | Kolom khusus |
|---|---|---|
| `task2` | `ielts/writing/ielts-w2-001` | `tipe`: opinion, discussion, advantages, problem-solution, two-part |
| `task1` | `ielts-ac/writing/ielts-ac-w1-001` | `data`: `{jenis: garis atau batang, judul, satuan, x[], seri[{nama, nilai[]}]}`, `{jenis: pai, judul, bagan[{judul, isi[[nama, persen]]}]}`, `{jenis: tabel, judul, kolom[], baris[][]}`, `{jenis: proses, judul, langkah[], melingkar}` |
| `surat` | `ielts-gt/writing/ielts-gt-w1-001` | `poin` (tiga), `tipe`: formal, semi-formal, informal |
| `part1`, `part2`, `part3` | `ielts/speaking/ielts-s-001`, satu set berisi ketiganya | `tema` (part1), `poin` dan `contoh` (part2) |
| `email` | `ibt/writing/ibt-email-001` | `poin` (tiga), `kepada`, `perihal` |
| `diskusi` | `ibt/writing/ibt-diskusi-001` | `guru`, `teman[{nama, isi}]` (dua) |
| `susun` | `ibt/writing/ibt-susun-001`, 10 soal | `tanya` = kalimat lawan bicara, `potongan` huruf kecil dan teracak (boleh satu pengecoh), `nama` = potongan yang memang berhuruf besar, `jawab` = semua susunan yang benar |
| `interview` | `ibt/speaking/ibt-i-001`, 4 soal | `pengantar` di tingkat paket |

**Soal berkunci** (Reading, Listening, Structure):

| `jenis` | Dipakai untuk | Bentuk |
|---|---|---|
| `pilihan` | pilihan ganda | `pilihan[]`. `pilih: 2` bila harus memilih dua, dihitung dua nomor |
| `tfng`, `ynng` | True/False/Not Given, Yes/No/Not Given | tanpa `pilihan` |
| `heading` | judul paragraf | `tanya`: "Paragraph A". Daftar judul di `kelompok.pilihan`, lebih banyak daripada soalnya |
| `cocok` | mencocokkan informasi, tokoh, atau akhir kalimat | pilihan bersama di `kelompok.pilihan`, mis. huruf paragraf |
| `isian` | kalimat, ringkasan, catatan, tabel, jawaban singkat | `tanya` memuat `___` tepat sekali, `batasKata`, `angka: true` bila satu angka boleh ditambahkan |
| `galat` | TOEFL ITP Written Expression | `tanya` memuat empat bagian `[bergaris bawah]`, berurutan A sampai D. `jawab` huruf yang salah, `betul` bentuk yang seharusnya, tanpa `bukti` |
| `lengkapi` | TOEFL iBT Complete the Words | `teks.isi` memuat `{id}` di tempat katanya, `tanya` "set____" (garis bawah = huruf yang hilang), `awal` "set", `jawab` ["settled"], tanpa `bukti` |

- `kelompok[]` di tingkat paket: `{id, petunjuk, pilihan?, judul?}`. Setiap soal menunjuk `kelompok`. Petunjuk berbahasa Inggris dan ditulis sendiri.
- `teks[]`: `{p, isi}` per paragraf untuk IELTS. TOEFL iBT dan Listening: satu entri per teks, `{p, jenis, judul, isi}` dengan jenis `lengkapi`, `harian`, `akademik`, `percakapan`, `pengumuman`, `kuliah`, `tanggapan`, dan setiap soal menunjuk teksnya lewat `p`.
- Reading General Training: satu paket per bagian (`ielts-gt/reading/ielts-gt-r-001`), dengan `ke` 1 sampai 3 dan 14, 13, 13 nomor soal. Satu set berisi tiga paket berurutan. Bagian 1 dan 2 berisi dua atau tiga teks berjenis `praktis` (pengumuman, brosur, petunjuk, aturan kerja), bagian 3 satu bacaan panjang berparagraf huruf seperti Academic.
- TOEFL ITP Structure: satu set dua paket berurutan (`itp/structure/itp-s-001`), `ke` 1 = 15 soal `pilihan` yang `tanya`-nya memuat `___`, `ke` 2 = 25 soal `galat`. Tanpa `teks`. TOEFL ITP Reading: satu bacaan per paket (`itp/reading/itp-r-001`), paragraf bernomor "1", "2", …, 10 soal `pilihan`. Satu set simulasi memakai lima bacaan.
- TOEFL iBT adaptif: `tahap: {satu: [p…], mudah: [p…], sulit: [p…]}`. Jumlah soal tiap tahap sama dengan `js/format-tes.js`.

**Paket beraudio** (Listening dan Listen and Repeat). Berkasnya di `audio/<id paket>/<p>.mp3`, satu per entri `teks[]`:

- `suara`: `{nama pembicara: kode suara Kokoro}`. Kode yang boleh dipakai ada di `SUARA` di `tests/bentuk-audio.mjs`.
- `isi`: satu baris per giliran, `Nama: kalimat`. Baris `(jeda 20)` berarti diam 20 detik.
- `detik`, `waktu[]` (detik mulai tiap baris), serta `audio: {kb, sidik}` di tingkat paket diisi `alat/buat-audio.py`, tidak ditulis tangan. Naskah yang berubah setelah audionya dibuat tertangkap `cek-soal.mjs`.
- IELTS Listening: satu paket per bagian (`ielts/listening/ielts-l-001`), dengan `ke` 1 sampai 4 dan 10 nomor soal. Satu set berisi empat paket berurutan. Naskahnya memuat narator dan jeda membaca soal seperti di tes. Urutan soal mengikuti urutan jawabannya di audio.
- TOEFL iBT Listening: satu set adaptif per paket (`ibt/listening/ibt-l-001`), satu entri `teks` per audio. Soal `tanggapan` ber-`tanya` "Choose the best response."
- TOEFL ITP Listening: satu set empat paket berurutan (`itp/listening/itp-l-001`). `ke` 1 dan 2 = Part A, masing-masing 15 percakapan `singkat` dengan satu soal; `ke` 3 = Part B, dua `percakapan`; `ke` 4 = Part C, tiga `kuliah`, masing-masing empat soal. `tanya` sama persis dengan yang diucapkan narator, lalu `(jeda 12)`. Di Part B dan C narator menyebut nomornya: `Narrator: Number thirty-one. What …?`. Di mode tes pertanyaannya tidak ditulis di layar, seperti di tes.
- `ulang`: `ibt/speaking/ibt-u-001`, 7 soal. `tanya` adalah kalimat yang ditirukan, `p` menunjuk audionya, dan `teks[].isi` memuat kalimat yang sama.

**Paket kata** di `soal/kata/<id>.json`: `{skema, id, judul: {id, en}, tes[], tingkat, status, kata: [{k, jenis, ipa, arti, contoh, pasangan[]}]}`. `k` huruf kecil dan unik di semua paket, `contoh` memuat kata itu, `pasangan` dua sampai empat. Daftarnya di `soal/kata.json`.

- `tinjau` diisi `alat/uji-buta.mjs`, termasuk `sidik` isi soal. Soal yang diubah setelah uji buta harus diuji lagi. Paket beraudio juga butuh `tinjau.didengar` dari pemilik.
- `soal/daftar.json` dibuat `node tests/cek-soal.mjs --daftar`, tidak diedit dengan tangan.

### 5.3 Jalur mutu soal

Soal yang salah kunci lebih merugikan daripada tidak ada soal. Setiap paket melewati empat langkah:

1. **Tulis** dengan status `draf`.
2. **Uji mesin** `tests/cek-soal.mjs`: skema, jumlah soal, kunci ada di pilihan, kutipan bukti benar-benar ada di teks, panjang bacaan, batas kata, pembahasan terisi dua bahasa, dan tidak ada id ganda.
3. **Uji buta** oleh sesi atau agen terpisah yang mengerjakan soal tanpa melihat kunci. Jawaban yang berbeda berarti soal diperbaiki atau dibuang.
4. **Tayang**: status menjadi `tayang` setelah langkah 2 dan 3 lolos. Aplikasi hanya menampilkan soal berstatus ini.

Setiap soal punya tombol **Laporkan soal ini** yang menyiapkan laporan untuk disalin atau dikirim sebagai GitHub Issue.

### 5.4 Jumlah soal sasaran

| Tes | Bagian | v0.1 | v1.0 | Setelah v1.0 |
|---|---|---|---|---|
| IELTS | Writing Task 2 | 12 | 24 | 40 |
| IELTS Academic | Writing Task 1 | 8 | 16 | 24 |
| IELTS | Speaking (set Part 1-3) | 10 | 20 | 30 |
| IELTS Academic | Reading (bacaan) | - | 12 | 24 |
| IELTS | Listening (set 4 bagian) | - | 3 | 6 |
| TOEFL iBT | Email dan Academic Discussion | 10 + 10 | 20 + 20 | 30 + 30 |
| TOEFL iBT | Build a Sentence | 40 | 80 | 150 |
| TOEFL iBT | Interview (set 4 pertanyaan) | 10 | 20 | 30 |
| TOEFL iBT | Listen and Repeat (set 7 kalimat) | - | 12 | 20 |
| TOEFL iBT | Reading dan Listening (set lengkap adaptif) | - | 2 + 2 | 4 + 4 |
| IELTS General Training | Reading (set) dan surat Task 1 | - | - | 4 + 16 |
| TOEFL ITP | Set lengkap tiga bagian | - | - | 3 |
| Semua | Paket kata | - | 400 kata | 1.000 kata |

### 5.5 Audio

- MP3 dibuat sekali di komputer pemilik dengan `alat/buat-audio.py` dan model [Kokoro](https://github.com/hexgrad/kokoro) (lisensi Apache 2.0, gratis). Hasilnya masuk ke repo. Aplikasi tidak pernah memanggil layanan suara.
- Naskah menandai pembicara, suara, aksen, dan jeda. Skrip menggabungkannya, menyamakan kerasnya suara, dan menulis durasinya ke berkas soal.
- MP3 mono 48 kbps, sekitar 0,36 MB per menit.
- **Batasan:** Kokoro hanya punya aksen Amerika dan Inggris. IELTS juga memakai aksen lain seperti Australia, jadi aplikasi menyarankan latihan resmi untuk melengkapinya.
- Setiap berkas didengarkan utuh oleh manusia sebelum tayang. Nama, angka, dan ejaan yang dibacakan paling sering salah.
- **Pengecualian atas izin pemilik (24 Desember 2026):** paket boleh tayang setelah lolos `python3 alat/buat-audio.py cek`, yaitu pengenal suara Whisper mendengar paling banyak 6% kata yang berbeda dengan naskah dan selisihnya sudah dibaca. Hasilnya dicatat jujur sebagai `tinjau.didengar: "mesin <tanggal>"`, dan layar latihannya memberi tahu bahwa audionya baru diperiksa mesin. Pemilik yang sudah mendengarkan mengganti isinya dengan nama dan tanggalnya, lalu keterangan itu hilang.

---

## 6. Tampilan

**Ceria seperti permainan, tenang saat tes.** Keceriaan ada di Hari Ini, Kata, dan layar hasil. Layar mengerjakan soal polos.

| Peran | Terang | Gelap |
|---|---|---|
| Latar | `#F6F8FC` | `#17152B` |
| Kartu | `#FFFFFF` | `#232040` |
| Teks | `#1E1B3A` | `#ECEBF7` |
| Aksen dan tombol utama (teks `#1E1B3A`) | `#FFC629` | `#FFC629` |
| Listening | `#1565C0` | `#7FB6FF` |
| Reading | `#2E7D32` | `#7DD787` |
| Writing | `#B93C0A` | `#FFA270` |
| Speaking | `#AD1457` | `#FF8DBB` |

- Semua pasangan warna di atas sudah dihitung: kontras teks paling sedikit 4,5 : 1.
- Warna bagian selalu ditemani ikon dan nama, tidak pernah sendirian.
- Ikon aplikasi kuning, supaya mudah dibedakan dari SMARTS yang biru tua. Ikon dan nama SCORES tampil di atas kelima menu utama (HP) atau di atas menu samping (laptop), dan tidak tampil saat mengerjakan soal.
- Bacaan memakai huruf serif sistem 18 px dengan jarak baris 1,6 dan bisa diperbesar. Menu memakai huruf sistem. Tidak ada huruf yang diunduh.
- Gerakan menu dan tombol paling lama 300 ms. Animasi 3D (dunia belajar, kartu kata, lencana, perayaan) paling lama 1,5 detik, tidak pernah menahan tombol, dan berhenti sendiri supaya hemat baterai. *(Disetujui pemilik 24 Desember 2026, sebelumnya 250 ms untuk semuanya.)*
- **Mode tes tetap polos:** tanpa animasi dan tanpa perayaan selama soal dikerjakan atau di antara bagian simulasi.
- Semua animasi mati bila perangkat meminta pengurangan gerak. Dunia 3D tetap bisa diputar dengan jari.
- 3D digambar sendiri di kanvas (`js/dunia.js` dan `js/panggung.js`), tanpa pustaka luar.
- Lencana untuk kebiasaan (tulisan pertama, 7 hari beruntun, 50 kata), bukan untuk skor.
- Tanpa suara otomatis, tanpa iklan, dan tanpa meniru maskot atau gaya aplikasi bahasa lain.
- Sasaran ketuk paling sedikit 44 px. Lebar 360 px tidak boleh bergeser ke samping. Semua bisa dipakai dengan keyboard dan pembaca layar.

### Bahasa

- Menu, petunjuk, dan pembahasan tersedia dalam Indonesia dan Inggris, dipilih di Setelan. Bawaannya Indonesia.
- Soal selalu berbahasa Inggris dan diberi `lang="en"`.
- Teks layar memakai kunci: `t('hariIni.mulai')`, isinya di `js/teks-id.js` dan `js/teks-en.js`. Cara SMARTS (menerjemahkan teks yang sudah tampil lewat `kamus.js`) tidak dipakai karena kamusnya terus membesar.

---

## 7. Teknis

### 7.1 Susunan

- Modul ES biasa tanpa proses build, seperti SMARTS. GitHub Pages lewat GitHub Actions.
- Data di IndexedDB, disinkronkan ke Firestore. Perubahan terakhir menang.
- Firebase proyek **baru**, paket gratis Spark, lokasi `asia-southeast2`. **Tanpa Cloud Functions**, karena butuh paket berbayar.
- Pustaka luar hanya SDK Firebase dari `gstatic.com`.

```text
index.html  privasi.html  ketentuan.html  manifest.webmanifest  sw.js  firestore.rules
css/        app.css, tes.css, laptop.css
js/         app.js, teks-id.js, teks-en.js, format-tes.js, konversi.js,
            rencana.js, ulang.js, nilai.js, prompt.js, baca-hasil.js,
            rekam.js, audio.js, gabung.js, simulasi.js, kebiasaan.js, kelompok.js,
            db.js, sync.js, tombol-masuk.js, pasang.js, dunia.js, panggung.js, raya.js, fitur-*.js
soal/       daftar.json, ielts/, ielts-ac/, ielts-gt/, ibt/, itp/, kata/
audio/      <id paket>/*.mp3
alat/       rilis.mjs, status.mjs, peta.mjs, intip.mjs, ukur.mjs, uji-buta.mjs,
            biaya.mjs, izin.mjs, buat-audio.py, periksa-tautan.mjs
tests/      uji.mjs (semuanya), cek-larangan.mjs, cek-modul.mjs, cek-soal.mjs,
            logika.mjs, aturan.mjs, e2e.mjs, alat.mjs
agen/       MUTU.md, TEMUAN.md, PELAJARAN.md, batas.json
.claude/    skills/, agents/, hooks/, settings.json
```

### 7.2 Yang dipakai ulang dari SMARTS

| Dari SMARTS | Dipakai untuk | Perubahan |
|---|---|---|
| `js/sync.js` | Login Google, sinkronisasi, hapus akun | Buang password, PIN, nomor BA, QR, dan penolakan email dinas |
| `js/db.js` | IndexedDB, cadangan | Ganti nama basis data dan daftar store |
| `js/gerak.js`, `js/lebar.js`, bagian umum `js/util.js` | Transisi, lebar layar, alat kecil | Buang bagian NIP, NPWP, kantor |
| `sw.js` | Offline dan pembaruan versi | Nama cache baru, penanganan audio |
| `firestore.rules` | Pola `emailTerverifikasi`, data per pengguna | Tulis ulang tanpa peran Pegawai |
| `.github/workflows/uji.yml`, `tests/cek-modul.mjs` | Uji dan penayangan otomatis | Tambah uji soal |
| `agen/`, `tests/uji.mjs`, `tests/rilis.mjs`, `tests/intip.mjs` | Putaran perbaikan dan alat kerja, sejak awal | Ukuran mutu baru, langsung tayang bila aman |

### 7.3 Satu alamat dengan SMARTS

SCORES, SMARTS, dan situs lain tayang di `okiprakasa.github.io`. Bagi browser itu **satu tempat penyimpanan yang sama**, walaupun foldernya berbeda. Karena itu:

- Semua kunci `localStorage` dan `sessionStorage` berawalan `scores.`. SMARTS sudah memakai kunci umum seperti `bahasa`.
- Nama IndexedDB `scores`, nama cache `scores-app-<versi>` dan `scores-audio`.
- `sw.js` hanya boleh menghapus cache berawalan `scores-`. Cakupannya `/SCORES/`.
- `localStorage.clear()` dan penghapusan semua cache dilarang, karena bisa menghapus data SMARTS yang belum tersinkron.

### 7.4 Risiko iPhone

| Risiko | Penanganan |
|---|---|
| Ada laporan `MediaRecorder` gagal di aplikasi yang dipasang di iPhone walaupun berjalan di Safari | Diuji di iPhone asli di tahap 0. Cadangan: pilih berkas rekaman |
| `SpeechRecognition` tidak konsisten di aplikasi terpasang | Tombolnya hanya muncul bila tersedia. Dikte keyboard selalu ada |
| Audio dari cache service worker bisa gagal karena Safari meminta potongan berkas (*range request*) | Audio offline diputar dari `Blob`, bukan langsung dari cache |
| Audio hanya boleh mulai setelah ketukan | Setiap audio diawali tombol. Simulasi memakai satu ketukan di awal |
| Format rekaman berbeda (Safari `audio/mp4`, Chrome `audio/webm`) | Pilih dengan `isTypeSupported` dan simpan jenisnya |

### 7.5 Data

IndexedDB `scores`:

| Store | Isi | Disinkronkan |
|---|---|---|
| `kerja` | Satu pengerjaan: paket, jawaban, skor, waktu, mode | Ya |
| `tulisan` | Tulisan dan versinya, hasil penilaian | Ya |
| `bicara` | Transkrip dan hasil penilaian | Ya |
| `rekaman` | Audio | **Tidak** |
| `kata` | Kartu, kotak, tanggal ulang | Ya |
| `salah` | Buku Kesalahan | Ya |
| `skor` | Skor resmi, buku, dan tautan | Ya |
| `kv` | Setelan dan status perangkat | Sebagian |

Firestore:

```text
users/{uid}/{store}/{id}          { j: JSON | null, u: waktu ubah di perangkat, s: waktu server, h: true bila dihapus }
users/{uid}/meta/setelan          { j, u, s }
kelompok/{kode}                   { nama, pemilik, dibuat }
kelompok/{kode}/anggota/{uid}     { panggilan, beruntun, terakhir }
```

Aturan Firestore:

- Memakai Firestore versi ringan (`firestore/lite`). Kolom `s` menjadi penanda pengambilan berikutnya, `u` menentukan versi yang menang.
- Menulis data dan memakai kelompok hanya untuk email di `daftarEmail()`. Di repo daftarnya kosong, jadi aturan yang dipasang tanpa `alat/izin.mjs` menolak semua orang. Aplikasi memeriksanya dengan membaca `izin/saya`, dokumen yang tidak pernah ada.
- `users/{uid}` hanya bisa dibaca dan ditulis pemiliknya, dengan batas ukuran dokumen dan daftar store yang diizinkan.
- Kode kelompok acak paling sedikit 10 karakter. Daftar kelompok tidak bisa dibaca.
- Daftar anggota hanya bisa dibaca anggota. Tiap orang hanya bisa menulis dokumennya sendiri, dan hanya tiga kolom di atas yang diterima.
- Kuota gratis harian 50.000 baca dan 20.000 tulis. Pengerjaan ditulis sekali di akhir, bukan setiap jawaban.

### 7.6 Keamanan dan privasi

- CSP ketat seperti SMARTS: tanpa skrip sebaris, sumber hanya dari situs sendiri dan Firebase. Tambahkan `media-src 'self' blob:`.
- Repo bersifat publik. Data pribadi, skor pengguna, dan kunci rahasia tidak boleh masuk ke kode, contoh, uji, atau riwayat Git.
- Aplikasi tidak pernah mengirim apa pun ke layanan AI. Pengguna menyalin prompt sendiri dan memakai akun chatbotnya sendiri, jadi tidak ada biaya bagi pemilik aplikasi. Layar penilaian menyebutkannya.
- Dua halaman dokumen, masing-masing berbahasa Indonesia lalu Inggris, terbuka tanpa masuk dan tanpa internet: `privasi.html` (data yang disimpan, gunanya, siapa yang bisa melihatnya, lama simpan, cara menghapus) dan `ketentuan.html` (penafian: bukan layanan resmi, skor perkiraan, soal bisa keliru; serta aturan pakai). Tautannya ada di bawah tombol masuk dan di Setelan, Tentang SCORES.
- Isi `privasi.html` harus sama dengan yang dilakukan kode. Setiap perubahan pada data yang disimpan, dikirim, atau dihapus ikut mengubah halaman itu beserta tanggal berlakunya.
- Sebelum prompt pertama disalin, aplikasi mengingatkan bahwa isinya akan dibaca layanan AI pilihan pengguna, jadi jangan menulis data kantor atau data pribadi di latihan.
- Tanpa analitik dan pelacak.
- `alat/cek-rahasia.mjs` mencari kunci rahasia di berkas dan seluruh riwayat Git: sebelum commit, di `tests/uji.mjs`, dan di GitHub Actions. Hasil uji yang gagal menahan penayangan.

---

## 8. Kriteria terima v1.0

1. Bisa dipasang dan dibuka tanpa internet di satu Android dan satu iPhone asli.
2. Akun dengan `ielts-ac` dan akun dengan `ibt` masing-masing mendapat rencana, soal, waktu, dan skala skor tesnya sendiri.
3. Rencana mingguan dengan Writing dan Speaking lemah menghasilkan pembagian seperti contoh di bagian 4.2.
4. Rata-rata IELTS 7,75 menjadi 8.0, 7,625 menjadi 7.5, dan 6,25 menjadi 6.5.
5. Tulisan yang sedang dikerjakan tetap ada setelah aplikasi ditutup paksa.
6. Hasil dari Claude dan paling sedikit satu chatbot lain terbaca. Hasil yang rusak membuka formulir manual tanpa menghilangkan teks.
7. Rekaman tidak pernah muncul di permintaan jaringan.
8. Perekaman yang ditolak atau gagal tetap memungkinkan latihan diselesaikan.
9. Kata yang salah muncul lagi besok. Tidak ada jadwal ulang yang melewati 3 hari sebelum tes.
10. Pengguna lain tidak bisa membaca data di luar tiga kolom kelompok. Dibuktikan dengan uji aturan Firestore.
11. Semua soal tayang lolos `cek-soal.mjs` dan uji buta.
12. Memasang, memperbarui, dan menghapus data SCORES tidak mengubah data SMARTS di browser yang sama.
13. Semua layar lengkap dalam dua bahasa dan tidak bergeser ke samping di lebar 360 px.

---

## 9. Keputusan yang diambil tanpa ditanyakan

Ubah di sini bila tidak sesuai.

| Hal | Yang dipilih | Alasan |
|---|---|---|
| Kepanjangan SCORES | Study Companion for Oral, Reading, Essay & Sound Skills | Usulan saat wawancara tidak punya huruf O |
| Target IELTS 8 | Skor akhir, bukan setiap bagian | Wawancara tidak merinci. Bila tiap bagian harus 8, pembobotan rencana berubah |
| Hari panjang | Sabtu, 60 menit | Simulasi dan Task 2 tidak muat dalam 30 menit |
| Siapa yang bisa masuk | Hanya email yang didaftarkan pemilik | Permintaan pemilik, 24 Desember 2026. Sebelumnya semua akun Google |
| Hari beruntun | Hanya terlihat di kelompok berkode | Agar orang tak dikenal tidak saling melihat |
| Pengingat | Berkas kalender | Push membutuhkan server |
| Rekaman | Dihapus setelah 30 hari | Menghemat penyimpanan HP |
| Push ke `main` | Langsung setelah semua uji lolos, seperti SMARTS | Kebiasaan yang sudah berjalan |
| Persetujuan tahap | Tahap 0 sampai 5 disetujui dikerjakan berurutan tanpa menunggu, dengan pilihan yang paling disarankan | Permintaan pemilik, 23 Desember 2026 |
| Putaran perbaikan | Dijalankan di akhir setiap tahap dan terjadwal. Paling banyak 10 perbaikan per putaran, termasuk yang besar, langsung tayang setelah uji lolos. Berkas yang dijaga `agen/batas.json` tetap lewat PR | Permintaan pemilik, 23 dan 24 Desember 2026 |
| Masuk diwajibkan | Semua layar terkunci sampai masuk dengan email terdaftar. Email yang dicabut ikut terkunci | Permintaan pemilik, 24 Desember 2026. Sebelumnya aplikasi bisa dipakai penuh tanpa akun |
| Alat kerja | Skrip, skill, agen, dan hook di repo. Tanpa server MCP dan plugin | MCP menambah token di setiap sesi, sedangkan skrip hanya saat dipakai |

## 10. Sumber format tes

Diperiksa 23 Desember 2026.

- IELTS: [format Academic](https://ielts.org/organisations/ielts-for-organisations/test-types/ielts-academic-test), [Writing Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing), [arti skor](https://ielts.org/take-a-test/your-results/understanding-your-score), [rincian penilaian](https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail), [format Cambridge](https://www.cambridgeenglish.org/exams-and-tests/ielts/test-format/), [perubahan ke komputer](https://ielts.org/organisations/ielts-for-organisations/test-types/ways-to-take-ielts/updates-to-ielts-writing-test-delivery-mode)
- TOEFL iBT: [ikhtisar tes](https://www.ets.org/pdfs/toefl/toefl-ibt-test-overview.pdf), [spesifikasi 2026](https://www.ets.org/content/dam/ets-org/pdfs/toefl/toefl-ibt-test-specifications-2026.pdf), [isi tes](https://www.ets.org/toefl/test-takers/ibt/about/content)
- TOEFL ITP: [isi tes](https://www.ets.org/toefl/itp/test-content.html), [penilaian](https://ets.org/toefl/itp/scoring/)
- Teknis: [paket Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [batas GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) (situs paling besar 1 GB, lalu lintas 100 GB per bulan), [laporan perekaman di iPhone](https://developer.apple.com/forums/thread/797987)
