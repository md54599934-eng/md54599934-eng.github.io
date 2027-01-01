// থিম আর অ্যাপ চালু
const themes = [
  ['#06231c','#0b3529','#5ee0b8','#06231c','#12493a','#fff'],
  ['#0a1a33','#12294d','#6db3ff','#0a1a33','#1c3a66','#fff'],
  ['#241033','#37194d','#c99aff','#241033','#472466','#fff'],
  ['#2b1a08','#45300f','#ffb86d','#2b1a08','#5c411a','#fff'],
  ['#f2f2f2','#ffffff','#0b7a55','#fff','#e2e2e2','#111']
];
function theme(n) {
  const t = themes[n] || themes[0];
  const r = document.documentElement.style;
  r.setProperty('--bg', t[0]); r.setProperty('--card', t[1]);
  r.setProperty('--btn', t[2]); r.setProperty('--btxt', t[3]);
  r.setProperty('--ghost', t[4]); r.setProperty('--txt', t[5]);
  localStorage.setItem('theme', n);
}
theme(+get('theme') || 0);
home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
function makeQR(text, id) {
  const el = (id && document.getElementById(id)) || document.querySelector('.qr div') || document.getElementById('qr');
  if (!el) return;
  el.innerHTML = '<img alt="QR" src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(text || '') + '">';
}
