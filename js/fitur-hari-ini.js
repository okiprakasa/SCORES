// Layar pembuka: sisa hari, hari beruntun, satu tombol Mulai, dan daftar tugas hari ini.
import { TES } from './format-tes.js';
import { setelan, tesKini } from './setelan.js';
import { t } from './teks.js';
import { h, selisih, tanggal } from './util.js';

export async function tampil(isi) {
  const { tes, tanggal: tglTes } = tesKini();
  const sisa = tglTes ? selisih(tanggal(), tglTes) : null;
  isi.append(
    h('div', { class: 'kepala' }, h('h1', {}, t('hariIni.salam', { nama: setelan().nama }))),
    h('section', { class: 'sorot' },
      h('div', { class: 'hitung' }, sisa > 0 ? [h('b', {}, String(sisa)), h('span', {}, t('hariIni.sisa', { tes: TES[tes].nama }))] : h('span', {}, TES[tes].nama))),
    h('p', { class: 'kartu kosong' }, t('umum.menyusul')));
}
