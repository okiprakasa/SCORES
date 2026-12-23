---
name: soal-scores
description: Membuat, memeriksa, dan menayangkan paket soal SCORES (reading, listening, writing, speaking, structure, kata) dengan uji mesin dan uji buta. Pakai saat pengguna meminta soal baru, menambah latihan, memperbaiki soal yang dilaporkan, atau menayangkan draf.
argument-hint: "[jumlah] [bagian] [tes], mis. 4 reading ielts-ac"
---

Permintaan: $ARGUMENTS. Kerjakan terpisah dari pembuatan fitur. Menjalankan skill ini berarti pengguna meminta subagen `penulis-soal` dan `penguji-buta`.

1. **Bentuk dan jumlah:** `node alat/peta.mjs bagian SPEC 5.2 5.4`. Judul dan topik yang sudah ada: `grep -o '"judul":"[^"]*"' soal/daftar.json`. Jangan mengulang topik.
2. **Tulis:** beri `penulis-soal` paling banyak 4 paket reading atau listening, atau 20 soal pendek, per agen. Sebutkan id, topik, tingkat, dan satu contoh berkas yang sudah tayang. Beberapa agen boleh berjalan bersamaan bila id-nya berbeda.
3. **Uji mesin:** `node tests/cek-soal.mjs --daftar`.
4. **Uji buta:** `node alat/uji-buta.mjs siapkan <id…>`, lalu minta `penguji-buta` mengerjakan `.buta/<id>.json`, paling banyak 4 paket per agen. Jangan menyebut kunci, letak berkas asli, atau dugaan jawabannya. Setelah itu `node alat/uji-buta.mjs banding <id…>`.
5. **Yang berbeda:** baca ulang teksnya. Kunci yang salah dibetulkan, soal yang bisa ditafsirkan ganda ditulis ulang, yang masih meragukan dibuang. Jangan mengganti kunci hanya supaya sama. Soal yang berubah diuji buta lagi oleh agen baru.
6. **Tayang:** `node alat/uji-buta.mjs tayang <id…>`. Paket beraudio tetap `draf` sampai pemilik mendengarkannya (`tinjau.didengar`).
7. **Rilis** dengan `/rilis-scores`, `naik: patch`. Laporkan jumlah tayang, yang dibuang, dan sebabnya.
