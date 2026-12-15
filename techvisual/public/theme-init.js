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
