# Pelajaran

Kesalahan yang memakan waktu, supaya tidak terulang. Paling banyak 20 baris. Yang terulang dijadikan pemeriksaan mesin, lalu barisnya dihapus.

Bentuk: `tanggal · yang terjadi · sebabnya · cara menghindarinya`
2026-12-23 · layar kosong saat aplikasi dibuka · `await` di tingkat atas `app.js` saling tunggu dengan layar yang mengimpornya · jalankan pembuka aplikasi di dalam fungsi async
2026-12-23 · uji mikrofon menggantung di Chrome tanpa layar · izin mikrofon macOS tidak pernah dijawab · pakai `mikrofonPalsu` dari `tests/layar.mjs`
2026-12-23 · agen baru di `.claude/agents` tidak dikenal · daftar agen hanya dibaca saat sesi dimulai · di sesi yang sama, pakai `general-purpose` dan suruh membaca berkas agennya
2026-12-23 · uji sinkron lolos padahal kodenya salah · Firebase tiruan memulihkan sesi seketika · tiruan harus meniru jeda dan urutan aslinya
2026-12-23 · catatan lama menimpa versi baru dari perangkat lain · layar menyimpan saat ditutup walaupun tidak ada ketikan · simpan hanya setelah ada perubahan, dan bandingkan `_u` sebelum menimpa
2026-12-23 · latihan berjalan ganda karena ketuk dua kali · fungsi async dipanggil lagi sebelum selesai · kunci per langkah, dan uji dengan dua `click()` berurutan
2026-12-24 · data pengguna terhapus saat luring · `catch(() => null)` menyamakan "gagal dimuat" dengan "sudah tidak ada" · bedakan keduanya, dan hapus hanya bila daftar resminya berhasil dibaca
2026-12-24 · uji gagal atau lolos tergantung kecepatan (dua kali, sekali hanya di GitHub) · `count()` dibaca sebelum layar digambar, atau jeda tetap 60 ms · tunggu dengan `waitFor()`, dan buka layar hanya lewat `bukaLayar`
2026-12-24 · penguji buta salah menyalin jawaban di 14 soal · 38 soal dikerjakan sekaligus tanpa memeriksa teksnya · suruh mencari kalimat buktinya dulu, dan baca ulang teks sebelum menyalahkan kunci
2026-12-24 · uji lolos di komputer, gagal di GitHub lewat tengah malam · zona waktu Node (UTC) berbeda dari browser uji (WIB) · `tests/layar.mjs` mengunci zona waktunya; coba juga dengan `TZ=UTC`
2026-12-24 · uji buta tertimpa saat audio dibuat · `buat-audio.py` memegang isi berkas soal selama satu menit lalu menuliskannya kembali · jangan jalankan `banding` pada paket yang audionya sedang dibuat
2026-12-24 · tombol putar mati setelah audio gagal · `audio.paused` tetap `false` setelah galat, dan `load()` mengembalikan posisi ke 0 · pakai tanda gagal sendiri dan simpan posisinya sebelum memuat ulang
2026-12-24 · simulasi Structure gagal dibuka padahal paketnya satu per satu berjalan · penggabungan menganggap semua paket punya `teks` · setiap bagian tes punya satu alur simulasi di `tests/alur` dan satu baris gabungan di `tests/daftar-layar.mjs`
2026-12-24 · audio lolos padahal satu kalimat tidak terdengar oleh pemeriksa · Whisper melompati kalimat setelah jeda, dan selisihnya masih di bawah 6% · `cek` kini mendengarkan ulang per baris dan gagal bila lima kata berturut-turut hilang
2026-12-24 · tugas berkala kehilangan foldernya dan pagar SMARTS bocor · folder proyek dipindah dan `SMARTS` menjadi `Smarts`, sedangkan alamat lengkap dan huruf besarnya tertulis tetap · setelah memindah folder, periksa `~/.claude/scheduled-tasks`, dan bandingkan nama folder tanpa membedakan huruf besar
2026-12-26 · email panjang tertutup tombol padahal uji dan ukuran lolos · `ukur.mjs` hanya membandingkan dengan tepi layar, bukan dengan elemen di sebelahnya · potret layar dengan isi terpanjang, dan periksa `scrollWidth <= clientWidth` pada teksnya
