# SCORES

**Study Companion for Oral, Reading, Essay & Sound Skills.** Aplikasi belajar IELTS dan TOEFL yang bisa dipasang di Android dan iPhone, dan tetap berjalan tanpa internet.

**Buka: https://okiprakasa.github.io/SCORES/**

<p>
  <img src=".github/gambar/hari-ini.png" width="240" alt="Layar Hari Ini: hitung mundur ke hari tes, tombol Mulai, dan daftar tugas">
  <img src=".github/gambar/latihan.png" width="240" alt="Layar Latihan: Simulasi, Listening, Reading, Writing, dan Speaking">
  <img src=".github/gambar/kemajuan.png" width="240" alt="Layar Kemajuan: perkiraan skor dan target">
</p>

Nama dan skor pada gambar adalah data contoh.

## Isi aplikasi

- Rencana harian sekitar 30 menit, dihitung mundur dari tanggal tes.
- Empat tes: IELTS Academic, IELTS General Training, TOEFL iBT (format 2026), dan TOEFL ITP.
- Latihan Writing, Speaking, Reading, Listening, dan Structure, simulasi, kata berulang, dan Buku Kesalahan.
- Tampilan bahasa Indonesia dan Inggris.
- Writing dan Speaking dinilai lewat chatbot pilihan pengguna: aplikasi menyiapkan prompt untuk disalin, lalu membaca hasil yang ditempel. Tidak ada AI di dalam aplikasi.
- Skor yang bukan dari tabel resmi selalu ditandai sebagai perkiraan.

## Memasang di HP

Ketuk **Pasang aplikasi** di SCORES, atau pasang sendiri:

- **iPhone:** buka alamat di atas dengan Safari, ketuk Bagikan, lalu Tambah ke Layar Utama.
- **Android:** buka dengan Chrome, ketuk menu titik tiga, lalu Instal aplikasi atau Tambahkan ke layar utama.

## Privasi

- SCORES hanya bisa dipakai setelah masuk dengan Google memakai email yang didaftarkan pemilik. Progres tersimpan di perangkat dan disamakan ke akun, jadi tetap bisa dipakai tanpa internet setelah masuk.
- Rekaman suara tetap di perangkat dan tidak ikut sinkronisasi maupun cadangan. Rekaman hanya keluar bila pengguna sendiri membagikannya.
- Fitur teks otomatis bersifat pilihan. Bila dipakai, browser dapat mengirim suara ke Google atau Apple, dan aplikasi memberi tahu lebih dulu.
- Tidak ada analitik atau iklan. Selengkapnya: [Kebijakan Privasi](https://okiprakasa.github.io/SCORES/privasi.html) dan [Ketentuan dan Penafian](https://okiprakasa.github.io/SCORES/ketentuan.html).

## Dokumen

| Berkas | Isi |
|---|---|
| [SPEC.md](SPEC.md) | Isi fitur, sumber kebenaran |
| [PLAN.md](PLAN.md) | Keadaan sekarang, yang menunggu pemilik, dan urutan kerja |
| [CLAUDE.md](CLAUDE.md) | Aturan kerja Claude Code |
| [CATATAN-HP.md](CATATAN-HP.md) | Hasil uji di HP asli |
| [agen/](agen/) | Ukuran mutu, temuan, dan pelajaran putaran perbaikan |

## Alat kerja

Dipakai lewat Claude Code di folder repo ini.

| Perintah | Hasil |
|---|---|
| `/lanjut-scores` | Rangkuman sampai di mana dan langkah berikutnya, atau mencatat hasil dari pemilik |
| `/tahap-scores` | Mengerjakan tahap atau fitur di PLAN.md |
| `/soal-scores 4 reading ielts-ac` | Membuat paket soal, uji mesin, uji buta, lalu tayang. Di sesi terpisah dari fitur |
| `/perbaiki-scores` | Satu putaran perbaikan sampai tayang, bisa dengan fokus, misalnya `/perbaiki-scores tampilan` |
| `/rilis-scores` | Uji, naik versi, commit, push, dan pastikan tayang. `/rilis-scores batalkan <commit>` untuk mengembalikan |

Tanpa Claude:

```bash
python3 -m http.server 8080        # coba di komputer
npm --prefix tests install         # sekali saja, untuk uji
node tests/uji.mjs                 # semua uji
node alat/status.mjs               # keadaan proyek
node alat/izin.mjs                 # email yang boleh masuk (butuh Firebase CLI)
```

Aplikasinya modul ES biasa tanpa proses build. Setiap push ke `main` diuji GitHub Actions, dan baru tayang di GitHub Pages bila semuanya lolos. Menemukan soal yang keliru? [Buat issue](https://github.com/okiprakasa/SCORES/issues/new) dan sebutkan judul latihannya.

---

IELTS dan TOEFL adalah merek dagang pemiliknya masing-masing. SCORES tidak berafiliasi dengan atau didukung oleh mereka. Semua soal ditulis baru.
