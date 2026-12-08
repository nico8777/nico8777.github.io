(() => {
  const key = 'portfolio_language';
  const base = new URL('.', location.href);
  const language = document.documentElement.lang;
  try {
    if (location.pathname === base.pathname && localStorage.getItem(key) === 'en') {
      const english = new URL('en.html', base);
      english.search = location.search;
      english.hash = location.hash;
      location.replace(english.href);
      return;
    }
    if (location.pathname !== base.pathname) localStorage.setItem(key, language);
  } catch {
    // Both language pages remain available if storage is disabled.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const links = document.querySelectorAll('.language-switch a');
    function preserveSection() {
      for (const link of links) {
        const destination = new URL(link.href);
        destination.hash = location.hash;
        link.href = destination.href;
      }
    }
    preserveSection();
    window.addEventListener('hashchange', preserveSection);
    for (const link of links) link.addEventListener('pointerdown', preserveSection);
  });
})();
