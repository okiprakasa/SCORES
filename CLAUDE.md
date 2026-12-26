# SCORES

PWA belajar IELTS dan TOEFL untuk Android dan iPhone. Modul ES biasa tanpa build, data di IndexedDB + Firestore, tayang dari GitHub Pages (`main`).
Isi fitur ada di `SPEC.md`, keadaan dan urutan kerja di `PLAN.md`.
Nama selalu ditulis **SCORES** di aplikasi, repo, alamat, dan dokumen, walaupun folder di komputer bernama `Scores`. Folder SMARTS ada di sebelahnya, bernama `Smarts`.

Jawaban ke pengguna berbahasa Indonesia yang sederhana. Bila permintaan bertentangan dengan `SPEC.md`, tanyakan, lalu perbarui `SPEC.md` lebih dulu.

## Mulai dari sini (hemat token)

Keadaan proyek sudah tampil di awal sesi. Jangan membaca SPEC, PLAN, atau berkas besar utuh.

```bash
node alat/peta.mjs                        # daftar modul dan yang diekspor
node alat/peta.mjs cari "pewaktu"         # letak fungsi, kunci teks, dan judul dokumen
node alat/peta.mjs bagian SPEC 4.4 7.5    # bagian dokumen itu saja
node alat/intip.mjs hari-ini --lebar=360,1366 --tema=terang,gelap   # lihat layar, --teks bila cukup tulisannya
```

Skill: `/lanjut-scores` (sampai di mana, apa lanjutannya, dan mencatat hasil dari pemilik), `/tahap-scores` (membangun), `/soal-scores` (soal), `/perbaiki-scores` (putaran perbaikan), `/rilis-scores` (tayang). Perubahan selesai langsung dirilis tanpa menunggu diminta.

## Cara kerja

- Kerjakan satu tahap `PLAN.md` pada satu waktu, mulai dengan rencana singkat, dan centang butir yang selesai. Tunggu persetujuan, kecuali tahapnya sudah disetujui di SPEC bagian 9.
- Akhir setiap tahap: satu putaran `/perbaiki-scores semua` sebelum tahap berikutnya.
- Sebelum menulis dari nol, lihat tabel "Yang dipakai ulang dari SMARTS" di SPEC 7.2. Salin bagian yang perlu saja.
- Pembuatan soal dan pembuatan fitur dikerjakan di sesi berbeda.
- Setelah satu fitur selesai, tunjukkan cara mencobanya di HP.

## Larangan

- **Jangan menyalin** soal, bacaan, audio, contoh jawaban, atau deskriptor band resmi dari Cambridge, British Council, IDP, atau ETS, termasuk versi yang diubah sedikit. Beri tautan saja.
- **Jangan mengganggu SMARTS.** Kedua aplikasi berbagi penyimpanan browser di `okiprakasa.github.io`. Semua kunci `localStorage` dan `sessionStorage` berawalan `scores.`, basis data bernama `scores`, cache berawalan `scores-`. Dilarang memakai `localStorage.clear()` atau menghapus cache tanpa memeriksa awalannya.
- **Jangan mengirim rekaman suara** ke mana pun. Rekaman tidak ikut sinkronisasi, cadangan, atau log.
- Jangan menambah Cloud Functions, layanan berbayar, API AI, analitik, atau pustaka luar selain SDK Firebase.
- Jangan memakai `innerHTML` untuk teks pengguna atau tempelan chatbot. Pakai `textContent` atau `esc()`.
- Jangan memasukkan data pribadi, skor asli, atau kunci rahasia ke repo. Repo ini publik. (`firebase-config.js` bukan rahasia.) Email yang boleh masuk hanya diubah lewat `node alat/izin.mjs tambah|hapus <email>`.

## Kaidah kode

- Istilah domain berbahasa Indonesia: `rencana`, `tulisan`, `rekaman`, `salah`. Nama bagian tes tetap: `listening`, `reading`, `writing`, `speaking`, `structure`.
- Kode tes: `ielts-ac`, `ielts-gt`, `ibt`, `itp`. Perbedaan antartes dibaca dari `js/format-tes.js`, bukan dari `if` yang tersebar.
- Jumlah soal, waktu, dan skala hanya ada di `js/format-tes.js` dan `js/konversi.js`, lengkap dengan tautan sumber dan tanggal periksa.
- Logika murni (`rencana.js`, `ulang.js`, `nilai.js`, `konversi.js`, `prompt.js`, `baca-hasil.js`) tidak menyentuh DOM, jaringan, atau jam. Tanggal hari ini masuk sebagai parameter.
- Teks layar lewat `t('kunci')`. Setiap kunci ada di `js/teks-id.js` dan `js/teks-en.js`. Soal diberi `lang="en"`.
- Skor yang bukan dari tabel resmi selalu berlabel perkiraan.
- Berkas JS baru didaftarkan di `ASSETS` sw.js. Berkas di `audio/` tidak didaftarkan.

## Tampilan

- Perbaikan berkala lewat `/perbaiki-scores tampilan`. Agen `penata-tampilan` hanya untuk rombak satu layar atas permintaan (sebutkan mode `rombak`), bukan pemeriksaan sebelum rilis.
- Ukur dulu, baru memotret: `node alat/ukur.mjs` menemukan isi meluber, sasaran ketuk kecil, dan kontras rendah tanpa gambar.
- Memotret layar yang berubah saja: `node alat/intip.mjs <layar> --lebar=360,1366 --tema=terang,gelap`. Hasilnya satu gambar gabungan. Ukurannya di `agen/MUTU.md`.
- Ceria di luar, tenang saat tes. Warna, huruf, dan gerakan: `node alat/peta.mjs bagian SPEC 6`.
- Mulai 15 Februari 2027 sampai kedua tes selesai: perbaikan saja, tanpa rombak.

## Jebakan iPhone

- Login Google, pemutaran audio, dan izin mikrofon harus dipanggil langsung dari ketukan, tanpa `await` sebelumnya.
- `MediaRecorder` dan `SpeechRecognition` bisa gagal di aplikasi terpasang walaupun berjalan di Safari. Selalu sediakan cadangan dan lihat hasil di `CATATAN-HP.md`.
- Audio offline diputar dari `Blob`, bukan langsung dari cache service worker.
- Pilih format rekaman dengan `isTypeSupported`. Jangan menganggap semuanya `webm`.

## Soal

- Bentuk berkas dan jalur mutunya di SPEC bagian 5. Paket baru selalu `draf`.
- `tayang` hanya setelah `node tests/cek-soal.mjs` lolos dan agen terpisah yang tidak melihat kunci mendapat jawaban yang sama.
- Bila ragu pada satu soal, buang. Jangan mengubah kunci agar cocok dengan uji buta tanpa membaca ulang teksnya.
- Setiap MP3 didengarkan pemilik sebelum tayang.

## Uji dan rilis

`node tests/uji.mjs` menjalankan semuanya bersamaan dan hanya menampilkan yang gagal; `--cepat` selagi mengerjakan. Bagiannya:

```bash
npm --prefix tests install         # sekali saja
node tests/cek-larangan.mjs        # Larangan dan Kaidah kode di atas
node alat/cek-rahasia.mjs          # kunci rahasia di berkas dan riwayat git
node tests/cek-modul.mjs           # impor, ASSETS, kunci teks ID/EN, versi
node tests/cek-soal.mjs            # semua paket soal
node tests/logika.mjs              # rencana, ulang, nilai, konversi, baca-hasil
node tests/e2e.mjs                 # alur utama di Chrome, lebar 360 dan 1366
npm --prefix tests run aturan      # aturan Firestore di emulator, butuh Java 21
python3 -m http.server 8080        # coba di komputer
```

- Setiap kesalahan yang diperbaiki mendapat satu uji yang gagal sebelum perbaikan.
- Rilis hanya lewat `node alat/rilis.mjs` (`/rilis-scores`): menaikkan `APP_VERSION` dan `VERSION`, menulis `js/riwayat.js` dua bahasa, menguji, commit `vX.Y.Z: ringkasan`, push ke `main`, dan memastikan tayang. Hook dan `pre-push` menolak push tanpa uji. Perubahan pada `firestore.rules` tidak ikut tayang lewat push: pasang dengan `node alat/izin.mjs pasang`, jangan disalin ke Console, karena daftar email di repo kosong.
- Mulai 15 Februari 2027 sampai kedua tes selesai: hanya perbaikan dan tambahan soal. Fitur baru ditunda walaupun kecil.

## Keamanan

- Rahasia hanya di server atau `.env`. Jangan menaruhnya di kode, frontend, log, uji, dokumen, atau commit, dan jangan menampilkannya di chat.
- SCORES tidak punya server sendiri, dan semua yang tayang terlihat oleh pengunjung. Bila sebuah fitur hanya bisa jalan dengan membuka rahasia di browser, berhenti dan tanya.
- Koleksi Firestore baru: tutup dulu, baru buka seperlunya, lalu uji sebagai pengguna lain di `tests/aturan.mjs`.
- Tidak ada data kantor atau data pribadi di repo, termasuk di data contoh.
- Di awal sesi, pastikan `git config core.hooksPath` berisi `.githooks`. Jangan memakai `--no-verify`.
- `node alat/cek-rahasia.mjs` ikut dalam `tests/uji.mjs` dan `pre-commit`. Jangan tayang bila ada RAHASIA atau BELUM LENGKAP. TINJAU untuk kunci web Firebase memang wajar.

## Bahasa di layar

- Bahasa Indonesia baku yang ringkas dan hangat, memakai "Anda". Tombol menyebut hasilnya: "Simpan tulisan", bukan "Submit".
- Tidak menyalahkan pengguna yang melewatkan hari. Tidak menjanjikan skor.
- Pesan galat menyebut apa yang terjadi dan apa yang bisa dilakukan.
