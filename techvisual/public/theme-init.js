// Applies the saved theme before first paint (external file: the CSP forbids inline scripts).
try {
  var t = localStorage.getItem('techvisual.theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {
  /* storage unavailable: follow the system theme */
}
