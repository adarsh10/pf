(() => {
  document.documentElement.setAttribute('data-theme', 'dark');
  try { localStorage.removeItem('theme'); } catch { /* Storage is optional. */ }
})();
