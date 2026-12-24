---
name: tahap-scores
description: Mengerjakan tahap pembangunan SCORES di PLAN.md, dari rencana sampai tayang. Pakai saat pengguna meminta "kerjakan tahap", "lanjutkan SCORES", atau membuat fitur yang tercantum di PLAN.md. Bukan untuk membuat soal (/soal-scores).
argument-hint: "[nomor tahap, kosong = yang sedang berjalan]"
---

Tahap yang diminta: $ARGUMENTS (kosong: tahap berjalan di bawah). Semua tahap selesai dan tidak ada yang diminta: jangan mengarang tahap baru, pakai `/lanjut-scores`.

!`node alat/status.mjs || true`

1. **Baca yang perlu saja.** `node alat/peta.mjs bagian PLAN "Tahap N"`, lalu bagian SPEC yang disebut fiturnya, misalnya `node alat/peta.mjs bagian SPEC 4.4 7.5`. Kode yang sudah ada: `node alat/peta.mjs` dan `cari`. Dari SMARTS (`../Smarts`, hanya dibaca) salin bagian yang perlu saja, sesuai SPEC 7.2.
2. **Rencana singkat**: berkas yang dibuat, berkas SMARTS yang disalin, cara mengujinya. Tunggu persetujuan, kecuali tahap itu sudah disetujui di SPEC bagian 9 atau di percakapan. Pilihan yang tidak mengubah SPEC: ambil yang terbaik dan sebutkan.
3. **Kerjakan per butir.** Tulis ujinya bersama fiturnya. Selagi mengerjakan: `node tests/uji.mjs --cepat`. Tampilan dilihat sendiri dengan `node alat/intip.mjs` di 360 dan 1366 px, terang dan gelap.
4. **Rilis setiap butir yang bisa berdiri sendiri** lewat langkah di `/rilis-scores`, sambil mencentangnya di PLAN.md. Butir yang hanya bisa dibuktikan di HP asli atau oleh pemilik tidak dicentang; tulis di bagian "Menunggu pemilik" PLAN.md.
5. **Akhir tahap:** jalankan satu putaran `/perbaiki-scores semua` sebelum tahap berikutnya.
6. Laporkan singkat: yang bisa dicoba dan caranya di HP, yang menunggu pemilik, dan tahap berikutnya.
