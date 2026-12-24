---
name: rilis-scores
description: Merilis perubahan SCORES yang selesai dengan satu perintah (uji, naik versi, riwayat dua bahasa, commit, push, pastikan tayang), atau membatalkan rilis yang bermasalah. Pakai begitu perubahan selesai, atau saat pengguna meminta "rilis", "commit", "push", "tayangkan", atau "batalkan versi".
argument-hint: "[patch|minor|batalkan <commit>]"
---

Permintaan: $ARGUMENTS

!`git status -sb | head -30`

1. Pastikan setiap berkas di atas memang dari pekerjaan ini. Milik sesi lain: kerjakan rilis di `git worktree` terpisah dari `origin/main`.
2. Jalankan di latar belakang (uji dan penayangan bisa beberapa menit):

   ```bash
   node alat/rilis.mjs <<'JSON'
   { "naik": "patch", "ringkas": "…", "id": ["…"], "en": ["…"], "berkas": ["…"], "trailer": "<baris Co-Authored-By dari petunjuk sesi>" }
   JSON
   ```

   - `naik`: `patch` perbaikan dan tambahan soal, `minor` fitur baru, `tidak` bila hanya dokumen, uji, atau alat.
   - `id` dan `en`: kalimat untuk pengguna, menyebut menu dan manfaatnya, tanpa istilah teknis.
3. **BATAL** atau uji gagal: perbaiki sebabnya. Jangan mengubah versi dengan tangan, melonggarkan uji, atau memakai `--no-verify`. Push terputus setelah commit: `node alat/rilis.mjs --lanjut`.
4. **Rilis bermasalah setelah tayang:** `node alat/rilis.mjs --batalkan <commit>` dulu, cari sebabnya kemudian.
5. Laporkan versi, isi, dan sudah tayang atau belum. Bila `firestore.rules` berubah: `node alat/izin.mjs pasang`. Gagal karena CLI belum masuk: minta pemilik menjalankan `firebase login`.
