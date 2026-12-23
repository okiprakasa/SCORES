// Dijalankan sebelum halaman digambar, supaya tema dan bahasa tidak berkedip.
(() => {
  const tema = localStorage.getItem('scores.tema');
  if (tema === 'terang' || tema === 'gelap') document.documentElement.dataset.tema = tema;
  if (localStorage.getItem('scores.bahasa') === 'en') document.documentElement.lang = 'en';
})();
