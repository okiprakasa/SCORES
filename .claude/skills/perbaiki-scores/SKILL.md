---
name: perbaiki-scores
description: Menjalankan putaran perbaikan SCORES sendiri (amati, pilih, kerjakan, uji, tinjau, commit, push, catat pelajaran). Pakai saat pengguna meminta self-improve, "perbaiki SCORES", mencari yang bisa ditingkatkan, di akhir setiap tahap, atau saat tugas terjadwal memanggilnya.
argument-hint: "[tujuan|tampilan|mudah|performa|keamanan|soal|alat|semua] [otomatis]"
---

Fokus: $ARGUMENTS. Kosong: pilih yang paling lama tidak dikerjakan menurut "Catatan putaran". `otomatis` berarti tidak ada pemilik yang menunggu. Menjalankan skill ini berarti pengguna meminta satu subagen `peninjau`.

!`node alat/status.mjs --putaran || true`

`PUTARAN: TIDAK PERLU` dan pemanggilnya tugas terjadwal: berhenti di sini, laporkan satu baris.

1. **Batas dan daftar:** `cat agen/MUTU.md agen/PELAJARAN.md agen/TEMUAN.md`.
2. **Tempat kerja.** Putaran `otomatis`: `git worktree add --detach <folder sementara> origin/main`, sambungkan `tests/node_modules` dengan symlink, dan hapus worktree setelah selesai. Selain itu cukup di folder kerja.
3. **Amati** sesuai fokus, dan catat hanya yang terlihat atau terukur:
   - `tujuan`: jalankan satu hari belajar sebagai Oki (`ielts-ac`) dan sebagai istri (`ibt`). Berapa ketukan sampai soal pertama, apakah muat 30 menit, apakah ada langkah buntu?
   - `tampilan` dan `mudah`: `node alat/ukur.mjs` dulu. Lalu potret layar yang bermasalah atau berubah sejak putaran terakhir dengan `node alat/intip.mjs`, 360 dan 1366 px, terang dan gelap. Rapikan saja: layar yang perlu dirombak dicatat di TEMUAN.md sebagai `perlu izin`.
   - `performa`: `node alat/ukur.mjs`, bandingkan dengan tabel di MUTU.md.
   - `keamanan`: data yang masuk ke HTML, aturan Firestore, CSP, isi permintaan jaringan, data pribadi di repo.
   - `soal`: contoh acak paket tayang dan laporan soal. `alat`: `node alat/biaya.mjs`, lalu pangkas yang paling boros.
4. **Pilih paling banyak 10 per putaran**, kecil maupun besar (persetujuan pemilik 24 Desember 2026). Yang besar dirilis sendiri-sendiri, supaya bisa dibatalkan satu per satu. Fitur baru yang mengubah isi SPEC.md: perbarui SPEC.md dalam rilis yang sama. Jangan mencari-cari pekerjaan demi memenuhi angka 10. GitHub Actions yang gagal selalu pertama, lalu permintaan pemilik, lalu nilai tertinggi. Tidak ada yang bernilai di atas 0: catat dan berhenti. Putaran tanpa perubahan adalah hasil yang sah.
5. **Kerjakan.** Kesalahan: tulis uji yang gagal dulu. Tampilan: bandingkan gambar sebelum dan sesudah.
6. **Tinjau.** Minta `peninjau` memeriksa diff, dengan ringkasan maksudnya. Pastikan sendiri temuannya sebelum memperbaiki. Tidak beres setelah dua kali: batalkan perubahan itu dan catat sebabnya.
7. **Catat, lalu rilis.** Hapus temuan yang selesai dari TEMUAN.md, tambah satu baris "Catatan putaran" (paling banyak 15 baris). Rilis seperti `/rilis-scores`, dengan `--otomatis` bila tidak ada pemilik. Keluar 3 berarti perlu izin: ulangi dengan `--otomatis --pr`, dan jangan menggabungkannya sendiri.
8. **Belajar.** Ada kesalahan yang memakan waktu atau berulang: tambah satu baris di PELAJARAN.md. Sudah tercatat sebelumnya: ubah menjadi pemeriksaan mesin (uji, `cek-larangan`, atau hook), lalu hapus barisnya.
9. **Laporkan** singkat: masalah pengguna yang selesai, angka sebelum dan sesudah, versi atau tautan PR, dan yang perlu diputuskan.
