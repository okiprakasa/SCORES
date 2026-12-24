// Tombol "Masuk dengan Google" beserta langkah sesudahnya. Dipakai layar pertama dan Setelan.
import { setelan, ubahSetelan } from './setelan.js';
import * as sync from './sync.js';
import { t } from './teks.js';
import { dialog, h } from './util.js';

/** Setelah Google selesai: tanya bila perangkat ini milik akun lain, samakan data, lalu buka layarnya. ke: alamat layar, bawaan tetap di sini. */
async function lanjut(a, ke) {
  if (await sync.milikAkunLain(a.uid) && !(await dialog(t('setelan.akunLain'), t('setelan.akunLainJelas'), [{ teks: t('umum.batal'), nilai: false }, { teks: t('setelan.gantiAkun'), nilai: true, bahaya: true }]))) { await sync.batalMasuk(); return; }
  await sync.pakaiAkun(a.uid);
  if (!setelan().tes && !setelan().nama && a.displayName) await ubahSetelan({ nama: a.displayName.trim().split(/\s+/)[0].slice(0, 30) }); // akun baru: isian awal tinggal memilih tes
  if (localStorage.getItem('scores.undangan')) ke = '#/kebiasaan';
  if (ke) history.replaceState(null, '', ke); // tanpa menggambar layarnya sekarang, supaya kode undangan masih ada setelah dimuat ulang
  location.reload();
}
/** [tombol, pesan]. sudah: dipanggil bila ternyata sesi lama masih ada. */
export function tombolMasuk({ kelas = '', ke = '', sudah = null } = {}) {
  const pesan = h('p', { class: 'galat', role: 'alert' });
  const gagal = (e) => { console.warn('masuk', e); tombol.disabled = false; pesan.textContent = t(sync.pesanGalat(e)); };
  const teruskan = (a) => sync.sahkan(a).then(() => lanjut(a, ke)).catch(gagal); // sesi lama tetap diperiksa izinnya
  const tombol = h('button', { type: 'button', class: `tombol utama ${kelas}`, disabled: !sync.siap(), onclick: () => {
    pesan.textContent = '';
    sync.masuk().then((a) => a && lanjut(a, ke)).catch(gagal); // langsung dari ketukan, tanpa menunggu apa pun sebelumnya
  } }, t('setelan.masukGoogle'));
  const siapkan = () => sync.siapkan().then(() => { pesan.textContent = ''; if (sync.akun()) (sudah || teruskan)(sync.akun()); else tombol.disabled = false; }, () => {
    pesan.textContent = t(navigator.onLine ? 'galat.google' : 'galat.jaringan');
    addEventListener('online', siapkan, { once: true });
  });
  siapkan();
  return [tombol, pesan];
}
