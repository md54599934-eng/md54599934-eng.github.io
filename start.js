// সুন্দর সাদা মেসেজ বাক্স, ব্রাউজারের ধূসর alert-এর বদলে
const msgQueue = [];
let msgOpen = false;
function showMsg() {
  if (msgOpen || !msgQueue.length) return;
  msgOpen = true;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px';
  const box = document.createElement('div');
  box.style.cssText = 'background:#ffffff;color:#14202e;border-radius:18px;padding:24px 20px;width:100%;max-width:340px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4)';
  const text = document.createElement('p');
  text.style.cssText = 'font-size:17px;line-height:1.5;margin:0 0 18px;white-space:pre-line';
  text.textContent = msgQueue.shift();
  const ok = document.createElement('button');
  ok.textContent = 'ঠিক আছে';
  ok.style.cssText = 'background:#1a7f4b;color:#fff;border:0;border-radius:12px;padding:12px 0;width:100%;font-size:16px;font-weight:bold';
  ok.onclick = () => { wrap.remove(); msgOpen = false; showMsg(); };
  box.append(text, ok);
  wrap.append(box);
  document.body.append(wrap);
}
window.alert = function (msg) { msgQueue.push(String(msg)); showMsg(); };

// অ্যাপ চালু
theme(+get('theme') || 0);
home();
addEventListener('click', () => {
  if (!history.state || !history.state.tk) history.pushState({ tk: 1 }, '');
}, true);
addEventListener('popstate', () => { if (logged) shopPage(); else home(); });
