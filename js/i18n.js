(() => {
  'use strict';
  const cache = new Map();
  let requestId = 0;
  const get = (dictionary, key) => key.split('.').reduce((value, part) => value?.[part], dictionary);
  async function load(lang) {
    if (!cache.has(lang)) {
      const response = await fetch(`locales/${lang}.json`);
      if (!response.ok) throw new Error(`Translation HTTP ${response.status}`);
      cache.set(lang, await response.json());
    }
    return cache.get(lang);
  }
  async function applyLanguage(lang, updateUrl = false) {
    const id = ++requestId;
    try {
      const dictionary = await load(lang);
      if (id !== requestId) return;
      for (const [attribute, target] of [['data-i18n', 'textContent'], ['data-i18n-title', 'title'], ['data-i18n-content', 'content']]) {
        document.querySelectorAll(`[${attribute}]`).forEach(el => {
          const value = get(dictionary, el.getAttribute(attribute));
          if (typeof value === 'string') el[target] = value;
        });
      }
      document.documentElement.lang = lang;
      document.title = get(dictionary, 'seo.title');
      document.querySelectorAll('[data-cv-link]').forEach(a => a.href = get(dictionary, 'contact.cv_path'));
      document.querySelectorAll('.lang-button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      if (updateUrl) {
        const url = new URL(location.href);
        url.searchParams.set('lang', lang);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
      window.dispatchEvent(new Event('resize'));
    } catch (error) {
      console.error('Unable to load portfolio translations:', error);
    }
  }
  document.querySelectorAll('.lang-button').forEach(b => b.addEventListener('click', () => applyLanguage(b.dataset.lang, true)));
  applyLanguage(new URLSearchParams(location.search).get('lang') === 'it' ? 'it' : 'en');
})();
