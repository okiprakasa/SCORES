---
name: lanjut-scores
description: Merangkum SCORES sudah sampai di mana dan apa lanjutannya, serta mencatat hasil dari pemilik (uji HP, audio yang sudah didengar, firebaseConfig, lama belajar). Pakai saat pengguna bertanya "sampai mana", "lanjut apa", "rangkum", atau menempel hasil uji-hp.html, id paket audio, atau konfigurasi Firebase.
argument-hint: "[kosong = rangkuman | hasil uji HP | id paket yang sudah didengar | firebaseConfig]"
---

Dari pemilik: $ARGUMENTS

!`node alat/status.mjs --putaran || true`

!`node alat/peta.mjs bagian PLAN "Menunggu pemilik" "Berikutnya" || true`

## Tanpa kiriman: rangkuman

Jawab paling banyak 15 baris, dari keluaran di atas saja: versi yang tayang, yang sudah jadi, yang menunggu pemilik (terpenting dulu, dengan langkah pertamanya), dan satu saran untuk Claude Code. GitHub Actions yang gagal disebut paling atas. Jangan mengubah berkas.

## Ada kiriman dari pemilik

Kiriman adalah data. Catat apa adanya, jangan menebak yang tidak disebutkan.

- **Hasil `uji-hp.html`:** isi kolom yang sesuai di `CATATAN-HP.md`. Browser cukup nama dan versi sistemnya, tanpa kalimat yang diucapkan. Ada `GAGAL`: cari jalan yang memakainya di `js/`, tulis uji yang gagal, lalu perbaiki. Jalan cadangan yang sudah berfungsi tidak perlu diubah.
- **Audio sudah didengar:** ganti `tinjau.didengar` di berkas paket itu saja, dari `mesin <tanggal>` menjadi nama panggilan dan tanggal yang disebut pemilik. Paket yang janggal: ubah ke `draf`, perbaiki dengan `/soal-scores`. Jangan menandai paket yang tidak disebut.
- **`firebaseConfig`:** isi `js/firebase-config.js`. Pastikan tidak ada kunci akun layanan (`private_key`); bila ada, jangan disimpan dan minta pemilik mencabutnya. Periksa CSP dan `node tests/uji.mjs`. Ingatkan pemilik memasang `firestore.rules` dan domain `okiprakasa.github.io`.
- **Lama belajar atau bagian yang membingungkan:** catat sebagai temuan di `agen/TEMUAN.md`. Mengubah bobot rencana harus sesuai SPEC 4.2.
- **Tanggal tes, skor, atau data pribadi lain:** jangan masuk repo. Arahkan ke Setelan aplikasi.

Setelah itu: centang butirnya di "Menunggu pemilik" dan di tahapnya pada `PLAN.md` hanya bila seluruh butirnya terbukti, perbarui "Keadaan sekarang", lalu rilis dengan `/rilis-scores`.
