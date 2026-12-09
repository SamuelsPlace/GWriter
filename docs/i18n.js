function initI18n(dict) {
  function applyLang(lang) {
    const t = dict[lang] || dict.en;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) el.textContent = t[key];
    });
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang')));
  });

  const urlLang = new URLSearchParams(location.search).get('lang');
  const initialLang =
    urlLang === 'ru' || (!urlLang && (navigator.language || '').toLowerCase().startsWith('ru'))
      ? 'ru'
      : 'en';
  applyLang(initialLang);
}
