import { t } from './teks.js';
import { h, tambah } from './util.js';

export const tampil = (isi) => { tambah(isi, h('div', { class: 'kepala' }, h('h1', {}, t('menu.kata'))), h('p', { class: 'kartu kosong' }, t('umum.menyusul'))); };
