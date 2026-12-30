// দোকানের বাড়তি ফিচার (এক জায়গায়, কোনো setInterval ছাড়া)
(() => {
const q = id => document.getElementById(id);
const make = (tag, text, fn) => { const e = document.createElement(tag); if (text) e.textContent = text; if (fn) e.onclick = fn; return e; };
const input = (ph, type = 'text') => Object.assign(make('input'), { placeholder: ph, type });
const get = k => localStorage.getItem(k);
const set = (k, v) => localStorage.setItem(k, v);
const LINK = 'https://md54599934-eng.github.io/khata.html';
localStorage.removeItem('kpass'); // আগে জমা থাকা খোলা পাসওয়ার্ড মুছে দেয়

const nav = document.querySelector('header nav');
const stotal = q('stotal'), shop = stotal.parentElement;
const tabBtn = name => [...document.querySelectorAll('button')].find(b => b.textContent === name);
const shopTab = tabBtn('দোকান'), famTab = tabBtn('পরিবার');
const openShop = () => shopTab.click();
const customers = () => d.shop || [];
const sum = (c, sign) => c.tx.filter(x => x.a * sign > 0).reduce((s, x) => s + Math.abs(x.a), 0);
const due = c => sum(c, 1) - sum(c, -1);
if (famTab) famTab.style.display = 'none';

function sheet(title) {
  const o = make('div'), close = make('button', 'বন্ধ করুন', () => o.remove());
  o.style.cssText = 'position:fixed;inset:0;z-index:20;background:var(--bg);color:var(--ink);padding:20px;overflow:auto';
  o.append(make('h2', title), close);
  document.body.append(o);
  return { add: (...e) => close.before(...e), remove: () => o.remove() };
}
function menuItem(text, fn) {
  const b = make('button', text, e => { e.stopPropagation(); nav.hidden = true; fn(); });
  b.style.cssText = 'background:none;color:var(--ink);text-align:left;font-weight:normal;margin:0';
  nav.append(b);
  return b;
}

// Firebase (পাসওয়ার্ড ফোনে জমা রাখে না, লগইন Firebase নিজেই মনে রাখে)
let fbp;
const fire = () => fbp || (fbp = (async () => {
  const base = 'https://www.gstatic.com/firebasejs/13.4.0/';
  const [A, F, S] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(base + 'firebase-' + n + '.js')));
  const app = A.getApps()[0] || A.initializeApp({ apiKey: 'AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM', authDomain: 'amar-hisab-91f6c.firebaseapp.com', projectId: 'amar-hisab-91f6c', appId: '1:770808389818:web:445ba196c5354a625ba283' });
  const auth = F.getAuth(app);
  await auth.authStateReady();
  return { F, S, auth, db: S.getFirestore(app) };
})().catch(e => { fbp = null; throw e; }));

// অনলাইনে পাঠানো
const msg = make('p');
async function sync() {
  try {
    const { S, auth, db } = await fire(), u = auth.currentUser;
    if (!u || !u.emailVerified) { msg.textContent = 'আগে দোকান রেজিস্টার বা লগইন করুন (ইমেইল যাচাই করে)।'; return; }
    msg.textContent = 'পাঠানো হচ্ছে…';
    const info = JSON.parse(get('shopInfo') || '{}');
    if (get('shopName')) info.shop = get('shopName');
    await S.setDoc(S.doc(db, 'shops', u.uid), info, { merge: true });
    let n = 0;
    for (const c of customers()) {
      if (!c.phone) continue;
      await S.setDoc(S.doc(db, 'shops', u.uid, 'khata', c.phone.trim()), { name: c.name,
        entries: c.tx.map(x => ({ type: x.a > 0 ? 'baki' : 'joma', amount: Math.abs(x.a), date: new Date(x.t).toLocaleDateString('bn-BD') })) });
      n++;
    }
    set('kcode', u.uid);
    msg.textContent = n + ' জনের হিসাব অনলাইনে গেছে। দোকানের কোড: ' + u.uid;
  } catch (e) { msg.textContent = 'পাঠানো যায়নি। ইন্টারনেট দেখুন। ' + (e.code || ''); }
}
let timer, last = JSON.stringify(customers());
const oldSave = save;
save = function () {
  oldSave.apply(this, arguments);
  const now = JSON.stringify(customers());
  if (now !== last && get('kcode')) { clearTimeout(timer); timer = setTimeout(sync, 3000); }
  last = now;
};

// রেজিস্ট্রেশন / লগইন
function register() {
  const s = sheet('দোকান রেজিস্ট্রেশন'), status = make('p');
  const name = input('দোকানের নাম'), mail = input('ইমেইল', 'email'), pass = input('পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)', 'password');
  name.value = get('shopName') || '';
  const go = async isNew => {
    const n = name.value.trim(), m = mail.value.trim();
    if (!n || !m || pass.value.length < 6) return status.textContent = 'তিনটি ঘরই ঠিকভাবে পূরণ করুন।';
    status.textContent = 'অপেক্ষা করুন…';
    try {
      const { F, auth } = await fire();
      const { user } = await (isNew ? F.createUserWithEmailAndPassword : F.signInWithEmailAndPassword)(auth, m, pass.value);
      set('shopName', n); title();
      if (!user.emailVerified) return status.textContent = 'ইমেইলে যাচাই লিংক যাবে (Spam দেখুন)। লিংকে চাপ দিয়ে "লগইন" চাপুন।';
      s.remove(); openShop(); sync();
    } catch (e) { status.textContent = 'হয়নি। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট দেখুন। ' + (e.code || ''); }
  };
  s.add(name, mail, pass, make('button', 'নতুন অ্যাকাউন্ট খুলুন', () => go(true)), make('button', 'লগইন', () => go(false)), status);
}
const myBtn = make('button', '', () => get('shopName') ? openShop() : register());
document.querySelector('header').after(myBtn);
function title() {
  const name = get('shopName');
  myBtn.textContent = name ? '🏪 ' + name + ' - দোকানের খাতা' : '🏪 দোকান রেজিস্ট্রেশন করুন';
  document.querySelector('h1').textContent = name || 'আমার হিসাব টালি খাতা';
}
title();

// WhatsApp
function whatsapp() {
  const code = get('kcode');
  if (!code) return alert('আগে "অনলাইনে পাঠান" চাপুন, তাহলে দোকানের কোড তৈরি হবে।');
  const s = sheet('কাকে পাঠাবেন?'), find = input('নাম খুঁজুন'), list = make('div');
  const show = () => list.replaceChildren(...customers().filter(c => c.phone && c.name.includes(find.value.trim())).map(c => make('button', c.name, () => {
    let p = c.phone.replace(/[০-৯]/g, x => '০১২৩৪৫৬৭৮৯'.indexOf(x)).replace(/\D/g, '');
    if (p.length === 8) p = '230' + p;
    if (p.length === 11 && p[0] === '0') p = '88' + p;
    const text = `আসসালামু আলাইকুম ${c.name}, আপনার হিসাব দেখতে ${LINK} লিংকে গিয়ে দোকানের কোড ${code} আর আপনার মোবাইল নম্বর ${c.phone} দিন।`;
    window.open('https://wa.me/' + p + '?text=' + encodeURIComponent(text), '_blank');
  })));
  find.oninput = show; show(); s.add(find, list);
}
const send = make('button', 'অনলাইনে পাঠান', sync), wa = make('button', 'WhatsApp এ হিসাব পাঠান', whatsapp);
stotal.after(send, wa, msg);

// দোকান রিপোর্ট (সরাসরি জমা তথ্য থেকে)
function report() {
  openShop();
  const s = sheet('দোকান রিপোর্ট'), list = customers().slice().sort((a, b) => due(b) - due(a));
  const all = f => tk(list.reduce((t, c) => t + f(c), 0));
  s.add(make('p', `মোট নিয়েছে ${all(c => sum(c, 1))}, মোট জমা ${all(c => sum(c, -1))}, মোট বাকি ${all(c => Math.max(0, due(c)))}। কাস্টমার ${list.length} জন।`),
    ...list.map((c, i) => make('p', `${i + 1}. ${c.name}: নিয়েছে ${tk(sum(c, 1))}, জমা ${tk(sum(c, -1))}, ${due(c) < 0 ? 'অগ্রিম' : 'বাকি'} ${tk(Math.abs(due(c)))}`)));
}
menuItem('দোকান রিপোর্ট', report);

// স্টাফ ভিউ: শুধু দেখা যায়
const css = make('style', 'body.staff header,body.staff header~section:not(.shop),body.staff #smain>:not(#sfind):not(#slist),body.staff #sone input,body.staff #sone button:not(.ok),body.staff #sone li button,body.staff .owner{display:none!important}');
document.head.append(css); shop.classList.add('shop'); send.className = wa.className = myBtn.className = 'owner';
const markBack = () => q('sone').querySelectorAll(':scope>button').forEach(b => b.classList.toggle('ok', b.textContent.startsWith('←')));
new MutationObserver(markBack).observe(q('sone'), { childList: true });
const exit = make('button', 'মালিকের ভিউতে ফিরুন', () => {
  const p = prompt('মালিক PIN দিন');
  if (p === null) return;
  if (p !== get('ownerPin')) return alert('PIN ভুল');
  localStorage.removeItem('staffOn'); staff();
});
shop.before(exit);
function staff() {
  const on = get('staffOn') === '1';
  document.body.classList.toggle('staff', on); exit.hidden = !on;
  if (on) openShop();
}
function askPins() {
  const a = prompt('নতুন মালিক PIN (৪টি ইংরেজি সংখ্যা)'), b = a && prompt('নতুন স্টাফ PIN (৪টি ইংরেজি সংখ্যা)');
  if (!/^\d{4}$/.test(a) || !/^\d{4}$/.test(b) || a === b) { alert('দুটি আলাদা ৪ সংখ্যার PIN দিন'); return false; }
  set('ownerPin', a); set('staffPin', b); alert('PIN সেভ হয়েছে'); return true;
}
menuItem('স্টাফ ভিউ', () => {
  if ((!get('ownerPin') || !get('staffPin')) && !askPins()) return;
  if (prompt('স্টাফ PIN দিন') !== get('staffPin')) return alert('PIN ভুল');
  set('staffOn', '1'); staff();
});
menuItem('PIN বদলান', () => {
  if (get('ownerPin') && prompt('আগের মালিক PIN দিন') !== get('ownerPin')) return alert('PIN ভুল');
  askPins();
});

// সেটিংসে দোকানের তথ্য
const box = make('div');
box.append(make('h2', 'দোকানের তথ্য'));
[['দোকানের নাম', 'shop'], ['মালিকের নাম', 'owner'], ['দোকানের মোবাইল', 'mobile'], ['দোকানের ঠিকানা', 'address']].forEach(([label, key]) => {
  const info = () => JSON.parse(get('shopInfo') || '{}');
  const value = () => key === 'shop' ? get('shopName') : info()[key];
  const b = make('button', '', () => {
    const v = prompt(label, value() || '');
    if (v === null) return;
    if (key === 'shop') { set('shopName', v.trim()); title(); } else set('shopInfo', JSON.stringify({ ...info(), [key]: v.trim() }));
    paint();
  });
  const paint = () => b.textContent = label + (value() ? ': ' + value() : ' বসান');
  paint(); box.append(b);
});
box.append(make('button', 'দোকান রেজিস্ট্রেশন / লগইন', register));
q('theme').parentElement.append(box);
staff();
})();
