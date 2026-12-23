# Pelajaran

Kesalahan yang memakan waktu, supaya tidak terulang. Paling banyak 20 baris. Yang terulang dijadikan pemeriksaan mesin, lalu barisnya dihapus.

Bentuk: `tanggal · yang terjadi · sebabnya · cara menghindarinya`
2026-12-23 · layar kosong saat aplikasi dibuka · `await` di tingkat atas `app.js` saling tunggu dengan layar yang mengimpornya · jalankan pembuka aplikasi di dalam fungsi async
2026-12-23 · uji mikrofon menggantung di Chrome tanpa layar · izin mikrofon macOS tidak pernah dijawab · pakai `mikrofonPalsu` dari `tests/layar.mjs`
2026-12-23 · agen baru di `.claude/agents` tidak dikenal · daftar agen hanya dibaca saat sesi dimulai · di sesi yang sama, pakai `general-purpose` dan suruh membaca berkas agennya
2026-12-23 · uji sinkron lolos padahal kodenya salah · Firebase tiruan memulihkan sesi seketika · tiruan harus meniru jeda dan urutan aslinya
