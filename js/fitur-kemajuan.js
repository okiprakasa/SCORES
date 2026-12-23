import { t } from './teks.js';
import { h } from './util.js';

export const tampil = (isi) => { isi.append(h('div', { class: 'kepala' }, h('h1', {}, t('menu.kemajuan'))), h('p', { class: 'kartu kosong' }, t('umum.menyusul'))); };
