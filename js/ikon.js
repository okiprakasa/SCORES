// Ikon garis 24×24, digambar sebagai elemen SVG.
import { h } from './util.js';

const GARIS = {
  hariIni: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  latihan: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  kata: 'M4 5h10v14H4zM8 5V3h12v14h-6M7 10h4M7 14h4',
  kemajuan: 'M4 20h16M6 16v-3M11 16V9M16 16V5',
  setelan: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  listening: 'M7 14a5 5 0 1 1 10-3c0 3-3 3-3 6a3 3 0 0 1-5 2M10 11a2 2 0 1 1 3 1.700c-1 .6-1.500 1.200-1.500 2.300',
  reading: 'M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13C17 4 14 4.500 12 6zM12 6v13',
  writing: 'M5 19l1-4L16 5l3 3L9 18zM13 8l3 3M4 21h16',
  speaking: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',
  structure: 'M4 6h7v5H4zM13 13h7v5h-7zM7.500 11v4.500H13',
  suara: 'M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', salah: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9.500 9.500l5 5M14.500 9.500l-5 5',
  kembali: 'M15 5l-7 7 7 7', lanjut: 'M9 5l7 7-7 7', tutup: 'M6 6l12 12M18 6L6 18', centang: 'M5 12l5 5 9-10',
  putar: 'M8 5l11 7-11 7z', jeda: 'M8 5v14M16 5v14', rekam: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z', henti: 'M7 7h10v10H7z',
  mundur: 'M4 5v5h5M4.500 10a8 8 0 1 1-.3 4', salin: 'M9 9h11v11H9zM5 15H4V4h11v1', bagi: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', unduh: 'M12 4v11M8 11l4 4 4-4M5 20h14',
  api: 'M12 21a6 6 0 0 0 6-6c0-5-5-6-5-12-3 2-4 5-3 8-1 0-2-1-2-2-1 2-2 4-2 6a6 6 0 0 0 6 6z',
  bendera: 'M6 21V4h11l-2 4 2 4H6', tambah: 'M12 5v14M5 12h14', hapus: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', suara: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',
  jam: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 8v4l3 2', tautan: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', kelompok: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c2.500.5 4 2.500 4 6',
};
export const ikon = (nama, ukuran = 24) => h('svg', { viewBox: '0 0 24 24', width: ukuran, height: ukuran, class: `ikon ikon-${nama}`, 'aria-hidden': 'true' }, h('path', { d: GARIS[nama] || GARIS.latihan }));
