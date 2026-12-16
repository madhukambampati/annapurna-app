// Old links may contain a search term. Keep only the filters in the address
// before loading the app, even if the search chunk is slow or unavailable.
if (/^\/search\/?$/i.test(location.pathname) && location.search) {
  const url = new URL(location.href);
  if (url.searchParams.has('q')) {
    window.__techvisualSearch = url.searchParams.get('q').replace(/[\r\n]/g, '').slice(0, 100);
    url.searchParams.delete('q');
    history.replaceState(history.state, '', url.href);
  }
}

// Applies the saved theme before first paint (external file: the CSP forbids inline scripts).
// Offline navigation may serve the cached home shell for another URL.
if (document.documentElement.dataset.route === location.pathname) {
  document.documentElement.dataset.opening = '';
}
try {
  if (location.pathname === '/' && localStorage.getItem('techvisual.lang') === 'te') {
    document.documentElement.lang = 'te';
  }
  var t = localStorage.getItem('techvisual.theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {
  /* storage unavailable: follow the system theme */
}
