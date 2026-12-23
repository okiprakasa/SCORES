// Teks layar bahasa Indonesia. Kuncinya harus sama dengan teks-en.js.
export default {
  umum: { menu: 'Menu utama', menit: '{n} menit', batal: 'Batal', versiBaru: 'Versi baru SCORES sudah siap.', perbarui: 'Perbarui', menyusul: 'Bagian ini sedang disiapkan dan akan muncul di pembaruan berikutnya.' },
  menu: { hariIni: 'Hari Ini', latihan: 'Latihan', kata: 'Kata', kemajuan: 'Kemajuan', setelan: 'Setelan' },
  bagian: { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking', structure: 'Structure' },
  tes: { 'ielts-ac': 'Untuk kuliah dan pendaftaran profesi', 'ielts-gt': 'Untuk bekerja dan pindah negara', ibt: 'Format baru sejak Januari 2026, skor 1 sampai 6', itp: 'Tes di lembaga, skor 310 sampai 677' },
  mulai: {
    judul: 'Belajar IELTS dan TOEFL, sedikit setiap hari', pengantar: 'Isi beberapa hal ini, lalu SCORES menyusun rencana harian Anda. Semuanya bisa diubah nanti di Setelan.',
    nama: 'Nama panggilan', tes: 'Tes yang akan Anda ikuti', tanggal: 'Tanggal tes', tanggalKosong: 'Kosongkan bila belum ada.', target: 'Target skor',
    lemah: 'Bagian yang ingin lebih sering dilatih', lemahJelas: 'Bagian yang dipilih muncul dua kali lebih sering.', punyaAkun: 'Sudah memakai SCORES di perangkat lain? Masuk dulu', simpan: 'Buat rencana saya', isiNama: 'Nama panggilan belum diisi.', isiTes: 'Pilih dulu tes yang akan Anda ikuti.',
  },
  hariIni: { salam: 'Halo, {nama}', mulai: 'Mulai', sisa: 'hari lagi menuju {tes}' },
  setelan: {
    belajar: 'Tes dan waktu belajar', tes: 'Tes utama', menit: 'Waktu belajar di hari biasa', hariPanjang: 'Hari belajar panjang', menitPanjang: 'Waktu belajar di hari panjang', sabtu: 'Sabtu', minggu: 'Minggu', jumat: 'Jumat', tidakAda: 'Tidak ada',
    tampilan: 'Tampilan', bahasa: 'Bahasa menu dan pembahasan', tema: 'Tema', otomatis: 'Ikuti perangkat', terang: 'Terang', gelap: 'Gelap', ukuranBaca: 'Ukuran huruf bacaan', ukuran0: 'Kecil', ukuran1: 'Sedang', ukuran2: 'Besar', ukuran3: 'Sangat besar',
    akun: 'Akun', tanpaAkun: 'Data Anda tersimpan di perangkat ini saja. Masuk dengan Google akan tersedia di pembaruan berikutnya, dan data ini ikut terbawa.', masukGoogle: 'Masuk dengan Google', masukJelas: 'Masuk supaya kemajuan Anda sama di HP dan laptop. Data di perangkat ini ikut terbawa.', keluar: 'Keluar dari akun',
    keluarRekaman: '{n} rekaman suara hanya ada di perangkat ini dan ikut terhapus. Latihan dan tulisan Anda tetap ada di akun.', keluarHapus: 'Keluar dan hapus rekaman', hapusPerangkatSaja: 'Anda sedang tidak masuk, jadi hanya data di perangkat ini yang dihapus. Data di akun tetap ada. Untuk menghapusnya juga, masuk dulu dengan Google.', akunLain: 'Perangkat ini dipakai akun lain', akunLainJelas: 'Data akun sebelumnya di perangkat ini akan diganti dengan data akun yang baru masuk.', gantiAkun: 'Ganti akun', belumTerkirim: '{n} perubahan belum terkirim. Sambungkan internet dulu, lalu keluar.',
    data: 'Data Anda', pemakaian: 'Memakai {mb} MB penyimpanan di perangkat ini.', unduhData: 'Unduh data saya', hapusSemua: 'Hapus semua data', hapusYa: 'Hapus semuanya', hapusJelas: 'Semua latihan, tulisan, rekaman, dan kemajuan di perangkat ini akan dihapus dan tidak bisa dikembalikan.', hapusAkunJelas: 'Akun SCORES beserta semua data di server dan di perangkat ini akan dihapus dan tidak bisa dikembalikan. Google akan meminta Anda memilih akun sekali lagi.',
    info: 'Tentang SCORES', riwayat: 'Yang baru, {tgl}', merek: 'IELTS dan TOEFL adalah merek dagang pemiliknya masing-masing. SCORES tidak berafiliasi dengan atau didukung oleh mereka.', privasi: 'Kebijakan privasi',
  },
  sinkron: { diam: 'Semua perubahan sudah tersimpan di akun.', kirim: 'Sedang menyamakan data.', galat: 'Data belum bisa disamakan. Akan dicoba lagi.', luring: 'Tidak ada internet. Data disamakan setelah tersambung.' },
  galat: {
    judul: 'Layar ini gagal dibuka', layar: 'Data Anda tetap aman. Muat ulang aplikasi, dan periksa internet bila bagian ini baru pertama kali dibuka.', simpanan: 'Penyimpanan browser tidak bisa dibuka. Tutup mode penyamaran atau kosongkan sedikit ruang di HP, lalu muat ulang.', muatUlang: 'Muat ulang', umum: 'Belum berhasil. Coba sekali lagi.', jaringan: 'Tidak ada internet. Sambungkan dulu, lalu coba lagi.',
    jendela: 'Jendela Google diblokir browser. Ketuk tombolnya sekali lagi.', domain: 'Alamat aplikasi ini belum didaftarkan di Firebase.', izin: 'Server menolak permintaan ini. Keluar lalu masuk lagi.',
  },
};
