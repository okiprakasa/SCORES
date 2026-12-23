# SCORES

Study Companion for Oral, Reading, Essay & Sound Skills: aplikasi belajar IELTS dan TOEFL yang bisa dipasang di Android dan iPhone.

- Isi fitur: [SPEC.md](SPEC.md). Urutan kerja: [PLAN.md](PLAN.md). Aturan kerja: [CLAUDE.md](CLAUDE.md).
- Alamat: https://okiprakasa.github.io/SCORES/

IELTS dan TOEFL adalah merek dagang pemiliknya masing-masing. SCORES tidak berafiliasi dengan atau didukung oleh mereka. Semua soal ditulis baru.

## Alat kerja

Dipakai lewat Claude Code di folder ini.

| Perintah | Hasil |
|---|---|
| `/tahap-scores` | Mengerjakan tahap berikutnya di PLAN.md |
| `/soal-scores 4 reading ielts-ac` | Membuat paket soal, uji mesin, uji buta, lalu tayang |
| `/perbaiki-scores` | Satu putaran perbaikan sampai tayang |
| `/rilis-scores` | Uji, naik versi, commit, push, dan pastikan tayang |

Tanpa Claude: `node tests/uji.mjs` menjalankan semua uji, `node alat/status.mjs` menampilkan keadaan proyek, `node alat/biaya.mjs` menampilkan pemakaian token.
