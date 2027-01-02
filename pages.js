// রিপোর্ট, দোকান, সেটিংস, QR, পেমেন্ট, অ্যাপ সম্পর্কে
const THEMES = [['ডিফল্ট', '#0d1b2a', '#ffffff'], ['সবুজ', '#10251c', '#eafff2'],
  ['বেগুনি', '#211432', '#f5ecff'], ['হালকা', '#f4f6f8', '#14202e']];
function theme(i) {
  document.documentElement.style.setProperty('--bg', THEMES[i][1]);
  document.documentElement.style.setProperty('--fg', THEMES[i][2]);
  localStorage.setItem('theme', i);
}
function report() {
  const all = data.customers.map(c => ({ c, s: sums(c) }));
  const total = all.reduce((t, x) => t + x.s.due, 0);
  const rows = all.sort((a, b) => b.s.due - a.s.due).map(x =>
    '<div class="card"><h3>' + esc(x.c.name) + '</h3><p>' + line(x.s) + '</p></div>').join('');
  page('<h2>রিপোর্ট</h2><div class="card">মোট কাস্টমার: ' + data.customers.length +
    '<br>মোট বাকি: <b>৳' + total + '</b></div>' + rows);
}
function shopInfo() {
  const photo = get('shopPhoto'), hol = reg.holidays || [];
  let h = '<h2>দোকান</h2>';
  if (photo) h += '<img class="shop" src="' + esc(photo) + '">';
  h += inp('sName', 'দোকানের নাম', 'text', reg.name);
  h += inp('sOwner', 'মালিকের নাম', 'text', reg.owner);
  h += inp('sPhone', 'দোকানের মোবাইল নম্বর', 'tel', reg.phone);
  h += '<p>দোকানের ছবি</p><input type="file" accept="image/*" onchange="shopPhoto(this)">';
  h += '<p>ছুটির দিন</p>' + inp('sHol', 'যেমন: শুক্রবার', 'text', hol.join(', '));
  h += btn('সেভ করুন', 'saveShop()');
  page(h);
}
function shopPhoto(input) {
  if (!input.files[0]) return;
  smallImage(input.files[0], 600, url => { localStorage.setItem('shopPhoto', url); shopInfo(); });
}
function saveShop() {
  reg.name = val('sName'); reg.owner = val('sOwner'); reg.phone = val('sPhone');
  reg.holidays = val('sHol').split(',').map(s => s.trim()).filter(Boolean);
  saveReg(); sync(); shopPage();
}
function settings() {
  let h = '<h2>সেটিংস</h2><div class="card"><p>থিম</p>';
  h += THEMES.map((t, i) => btn(t[0], 'theme(' + i + ')', 'ghost')).join('');
  h += '</div>';
  h += btn(fpIds().length ? 'ফিঙ্গারপ্রিন্ট লগইন বন্ধ করুন' : 'ফিঙ্গারপ্রিন্ট লগইন চালু করুন', 'fpToggle()', 'ghost');
  h += btn('পাসওয়ার্ড বদলান', 'changePass()', 'ghost');
  h += btn('🔐 কাস্টমার PIN সেট করুন', 'setCustomerPin()', 'ghost');
  h += btn('কাস্টমার ভিউ, শুধু হিসাব দেখা যাবে', 'customerView()', 'ghost');
  h += btn('🔄 ক্যাশ পরিষ্কার করে আপডেট করুন', 'clearCache()', 'ghost');
  h += btn('লগআউট', 'home()', 'danger');
  page(h);
}
function setCustomerPin() {
  const p = en(prompt('সব কাস্টমারের জন্য একটা PIN দিন, ৪ সংখ্যা') || '');
  if (!p) return;
  if (!/^\d{4}$/.test(p)) return alert('PIN ঠিক ৪ সংখ্যার হতে হবে');
  localStorage.setItem('customerPin', p);
  alert('কাস্টমার PIN সেট হয়েছে: ' + p);
}
function staffEnter() {
  localStorage.setItem('staffOn', '1');
  shopPage();
}
function staffExit() {
  localStorage.removeItem('staffOn');
  shopPage();
}
async function changePass() {
  const p = prompt('নতুন পাসওয়ার্ড, কমপক্ষে ৬ অক্ষর');
  if (!p) return;
  if (p.length < 6) return alert('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
  reg.passHash = await hash(p);
  delete reg.pass;
  saveReg();
  alert('পাসওয়ার্ড বদলানো হয়েছে');
}
async function clearCache() {
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map(r => r.unregister()));
  }
  if (window.caches) {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
  }
  location.replace(location.pathname + '?v=' + Date.now());
}
const qrImg = t => '<div class="card center"><img style="width:240px" src="https://api.qrserver.com/v1/create-qr-code/?size=480x480&data=' +
  encodeURIComponent(t) + '"><p>' + esc(t) + '</p></div>';
function makeQR() { qr(); }
function myQR() {
  const s = JSON.parse(get('qrSet') || '{}');
  let h = '<h2>আমার QR</h2>';
  if (s.img) {
    h += '<div class="card center"><p>মার্চেন্ট QR</p><img src="' + s.img + '" style="max-width:260px;width:80%"></div>';
  } else if (s.num) {
    h += qrImg((s.provider || '') + ' ' + (s.type || '') + '\n' + (s.name || '') + '\n' + s.num);
  } else {
    h += '<div class="card">এখনো QR বানানো হয় নাই।</div>';
    h += btn('QR কোড বানান', 'qr()');
  }
  page(h);
}
function payPage() {
  const p = getJ('custReg', {});
  let h = '<h2>কাস্টমার পেমেন্ট</h2>';
  h += btn('🔍 দোকান খুঁজুন', 'searchPage()', 'ghost');
  h += inp('pName', 'আপনার নাম', 'text', p.name);
  h += inp('pPhone', 'আপনার মোবাইল নম্বর', 'tel', p.phone);
  h += inp('pAmt', 'কত টাকা?', 'number');
  h += btn('পেমেন্ট করুন', 'doPay()');
  h += '<div class="card"><p>এখনো আসল পেমেন্ট চালু হয়নি। এখানে তথ্য দিলে দোকানদারকে জানানো যাবে, টাকা কাটা যাবে না।</p></div>';
  if (logged) page(h); else show(h + btn('ফিরে যান', 'home()', 'ghost'));
}
function copyNum(num) {
  if (navigator.clipboard) navigator.clipboard.writeText(num).then(() => alert('নাম্বার কপি হয়েছে: ' + num));
  else alert('নাম্বার: ' + num);
}
function doPay() {
  const name = val('pName'), phone = val('pPhone'), amt = parseFloat(en(val('pAmt')));
  if (!name || !phone || !(amt > 0)) return alert('নাম, নম্বর আর টাকার পরিমাণ দিন');
  setJ('custReg', { name, phone, verified: true });
  alert('ধন্যবাদ ' + name + '। পেমেন্ট এখনো চালু হয়নি, তাই টাকা কাটা যায়নি। দোকানদারকে ৳' + amt + ' দেওয়ার কথা জানিয়ে দিন।');
}
function about() {
  let h = '<h2>অ্যাপ সম্পর্কে</h2>';
  h += '<div class="card"><p><b>স্মার্ট টালি খাতা</b><br>বাংলা ভাষায় দোকানের বাকির হিসাব রাখার অ্যাপ।</p>';
  h += '<p>বানিয়েছেন: ' + esc(reg && reg.owner ? reg.owner : 'দোকানদার') + '</p></div>';
  if (logged) page(h); else show(h + btn('ফিরে যান', 'home()', 'ghost'));
}
function shareApp() {
  const text = 'স্মার্ট টালি খাতা, দোকানের বাকির হিসাব রাখার বাংলা অ্যাপ: ' + location.href;
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
}
// QR পেজ
let qrProvider = 'বিকাশ', qrType = 'পার্সোনাল';
function qr() {
  const s = JSON.parse(get('qrSet') || '{}');
  qrProvider = s.provider || 'বিকাশ'; qrType = s.type || 'পার্সোনাল';
  page(`<h2>📷 QR কোড</h2>
  <div style="display:flex;gap:6px;flex-wrap:wrap">
    ${['বিকাশ','নগদ','রকেট'].map(p=>`<button onclick="qrProvider='${p}';qrType='পার্সোনাল';qrDraw()" id="qp-${p}">${p} পার্সোনাল</button>`).join('')}
    <button onclick="qrType='মার্চেন্ট';qrDraw()" id="qp-merchant">মার্চেন্ট</button>
  </div>
  <div id="qrBox" style="margin-top:12px"></div>
  <label>নাম</label><input id="qrName" value="${esc(s.name||'')}" placeholder="দোকানের নাম">
  <label>মোবাইল নম্বর</label><input id="qrNum" inputmode="tel" value="${esc(s.num||'')}" placeholder="01XXXXXXXXX">
  <label>টাকার পরিমাণ (না দিলেও চলবে)</label><input id="qrAmt" inputmode="numeric" placeholder="যেমন ৫০০">
  <button onclick="qrMake()" style="width:100%">QR কোড বানান</button>
  <label style="margin-top:14px">মার্চেন্ট QR-এর ছবি বসান</label>
  <input type="file" accept="image/*" onchange="qrPick(this)">
  <div id="qrSaved" style="text-align:center;margin-top:12px"></div>
  <button onclick="qrShare()" style="width:100%">📤 অনলাইনে পাঠান</button>`);
  qrDraw();
  if (s.img) document.getElementById('qrSaved').innerHTML = `<p>সেভ করা মার্চেন্ট QR</p><img src="${s.img}" style="max-width:260px;width:80%;border-radius:12px">`;
  else if (s.num) qrMake();
}
function qrDraw() {
  ['বিকাশ','নগদ','রকেট'].forEach(p=>{ const b=document.getElementById('qp-'+p); if(b) b.style.outline = (qrType==='পার্সোনাল'&&qrProvider===p)?'3px solid #fff':'none'; });
  const m=document.getElementById('qp-merchant'); if(m) m.style.outline = qrType==='মার্চেন্ট'?'3px solid #fff':'none';
  document.getElementById('qrBox').innerHTML = `<p style="text-align:center;font-size:18px">${qrType==='মার্চেন্ট'?'মার্চেন্ট':qrProvider+' পার্সোনাল'}</p>`;
}
function qrMake() {
  const name=document.getElementById('qrName').value.trim();
  const num=en(document.getElementById('qrNum').value.trim());
  const amt=en(document.getElementById('qrAmt').value.trim());
  if (!num) { alert('মোবাইল নম্বর দাও'); return; }
  const s=JSON.parse(get('qrSet')||'{}');
  Object.assign(s,{provider:qrProvider,type:qrType,name,num});
  delete s.img;
  localStorage.setItem('qrSet',JSON.stringify(s));
  const text = `${qrProvider} ${qrType}\n${name}\n${num}` + (amt?`\nটাকা: ${amt}`:'');
  document.getElementById('qrSaved').innerHTML =
    `<p>${esc(name)} • ${esc(num)}</p><img style="background:#fff;padding:10px;border-radius:12px;max-width:260px;width:80%" src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}">`;
}
function qrPick(inp) {
  const f=inp.files[0]; if(!f) return;
  smallImage(f, 800, url => {
    const s=JSON.parse(get('qrSet')||'{}');
    s.img=url; s.type='মার্চেন্ট';
    localStorage.setItem('qrSet',JSON.stringify(s));
    qr();
  });
}
async function qrShare() {
  const s = JSON.parse(get('qrSet') || '{}');
  if (!s.num && !s.img) { alert('আগে নম্বর দিয়া QR বানাও'); return; }
  alert('অনলাইনে পাঠানো হচ্ছে…');
  const ok = await sync();
  alert(ok ? 'অনলাইনে চলে গেছে ✓ এখন কাস্টমার সার্চ করলেই তোমার দোকান আর QR দেখতে পারবে।'
           : 'অনলাইনে পাঠানো যায়নি। লগইন করা আছে কিনা আর ইন্টারনেট দেখো।');
}
function searchPage() {
  let h = '<h2>দোকান খুঁজুন</h2>';
  h += inp('qSearch', 'দোকানের নাম বা মোবাইল নম্বর');
  h += btn('সার্চ করুন', 'doSearch()');
  h += '<div id="searchOut"></div>';
  if (logged) page(h); else show(h + btn('ফিরে যান', 'home()', 'ghost'));
}
async function doSearch() {
  const out = $('searchOut');
  out.innerHTML = '<div class="card">খোঁজা হচ্ছে…</div>';
  try {
    const list = await searchShops(val('qSearch'));
    if (!list.length) { out.innerHTML = '<div class="card">কোনো দোকান পাওয়া যায়নি।</div>'; return; }
    out.innerHTML = list.map(s => {
      let h = '<div class="card center"><h3>' + esc(s.shop || '') + '</h3>';
      h += '<p>' + esc(s.owner || '') + '<br>' + esc(s.phone || '') + '</p>';
      if (s.qrImg) h += '<img src="' + s.qrImg + '" style="max-width:240px;width:80%">';
      else if (s.qrNum) h += qrImg((s.qrProvider || '') + ' ' + (s.qrType || '') + '\n' + (s.qrName || '') + '\n' + s.qrNum);
      else h += '<p>এই দোকান এখনো QR দেয়নি।</p>';
      return h + '</div>';
    }).join('');
  } catch (e) {
    out.innerHTML = '<div class="card">সার্চ করা যায়নি। ' + esc(e.code || '') + '</div>';
  }
}
function about() {
  const sec = (t, body) => '<div class="card"><h3>' + t + '</h3>' + body + '</div>';
  const li = items => items.map(x => '<div class="row"><span>' + x + '</span></div>').join('');
  let h = '<h2 class="center">স্মার্ট টালি খাতা</h2>';
  h += '<p class="center">কাগজের খাতার বদলে মোবাইলেই দোকানের বাকি-জমার হিসাব।<br>' +
    'কে কত নিলো, কে কত দিলো, কার কত বাকি, সব এক জায়গায়।</p>';
  h += sec('🏪 দোকান রেজিস্ট্রেশন', li([
    'হোম পেজ থেকে <b>দোকান রেজিস্ট্রেশন করুন</b> বাটনে যান',
    'দোকানের নাম, মালিকের নাম, মোবাইল নম্বর, ইমেইল, পাসওয়ার্ড আর ৪ সংখ্যার PIN দিন',
    'যত দোকানদার চান, সবাই আলাদা অ্যাকাউন্ট খুলতে পারবেন',
    'একই ইমেইল বা একই ফোন নম্বরে দুইটা দোকান হবে না',
    'প্রত্যেক দোকানের হিসাব সম্পূর্ণ আলাদা, একজন অন্য জনেরটা দেখতে পারবেন না'
  ]));
  h += sec('🔑 লগইন', li([
    'ফোন নম্বর অথবা ইমেইল দিয়ে লগইন করা যায়',
    'পাসওয়ার্ডের বদলে ৪ সংখ্যার PIN দিয়েও ঢোকা যায়',
    'সেটিংস থেকে ফিঙ্গারপ্রিন্ট সেট করলে আঙুল ছুঁয়েই লগইন হবে',
    'অন্য মোবাইলে লগইন করলে অনলাইন থেকে হিসাব ফিরে আসবে'
  ]));
  h += sec('👥 কাস্টমার ও হিসাব', li([
    'লগইনের পর দোকানের পেজে সব কাস্টমারের তালিকা দেখা যায়',
    'প্রত্যেক কাস্টমারের পাশে মোট বাকি কত, তা লেখা থাকে',
    'কাস্টমারে চাপ দিলে তার পুরা হিসাব খুলবে, তারিখসহ',
    '<b>বাকি দিলাম</b>: কাস্টমার বাকিতে নিলে টাকার পরিমাণ আর বিবরণ লিখে সেভ করুন',
    '<b>জমা দিল</b>: কাস্টমার টাকা ফেরত দিলে পরিমাণ লিখে সেভ করুন',
    'নিয়েছে, জমা আর বাকি, তিনটাই নিজে নিজে হিসাব হয়ে যায়',
    'ভুল হলে হিসাবের লাইন ধরে ঠিক করা বা মুছে ফেলা যায়'
  ]));
  h += sec('📊 রিপোর্ট', li([
    'মোট কাস্টমার কয়জন আর সব মিলিয়ে মোট বাকি কত, এক নজরে দেখা যায়',
    'প্রত্যেক কাস্টমারের নিয়েছে, জমা, বাকি আলাদা করে সাজানো থাকে'
  ]));
  h += sec('🔔 তাগাদা', li([
    'কাস্টমারের পেজ থেকে সরাসরি ফোন করা যায়',
    'SMS আর WhatsApp-এ বাকির হিসাব পাঠিয়ে তাগাদা দেওয়া যায়',
    'মেসেজে দোকানের নাম, বাকির পরিমাণ আর পেমেন্টের তথ্য থাকে'
  ]));
  h += sec('💳 পেমেন্ট QR', li([
    'সেটিংসে বিকাশ, নগদ বা রকেটের নম্বর বসালে QR কোড তৈরি হয়ে যায়',
    'পার্সোনাল বা মার্চেন্ট, দুই ধরনেরই বসানো যায়',
    'মার্চেন্ট QR-এর ছবি থাকলে সরাসরি ছবিটাই আপলোড করা যায়',
    'কাস্টমার QR স্ক্যান করে বা নম্বর কপি করে টাকা পাঠাতে পারবে',
    'হোম পেজের <b>কাস্টমার পেমেন্ট</b> বাটনেও এই QR দেখা যায়'
  ]));
  h += sec('👁 কাস্টমার ভিউ', li([
    'কাস্টমার নিজের মোবাইল থেকেই নিজের হিসাব দেখতে পারবে',
    'হোম পেজ থেকে <b>কাস্টমার ভিউ</b>-তে গিয়ে নিজের ফোন নম্বর আর দোকানের PIN দিতে হবে',
    'ফোন নম্বরটা দোকানে যেটা দেওয়া আছে, ঠিক সেইটা, পুরা ১১ সংখ্যা',
    'হিসাবের নিচে পেমেন্ট QR-ও দেখা যাবে, ওইখান থেকেই টাকা পাঠানো যাবে',
    'PIN ছাড়া কেউ অন্যের হিসাব দেখতে পারবে না',
    'কাস্টমার PIN সেটিংস থেকে বদলানো যায়'
  ]));
  h += sec('⚙️ সেটিংস', li([
    'দোকানের নাম, মালিকের নাম, ফোন নম্বর বদলানো যায়',
    'পেমেন্ট QR বসানো বা বদলানো যায়',
    'কাস্টমার PIN সেট করা যায়',
    'ফিঙ্গারপ্রিন্ট চালু বা বন্ধ করা যায়',
    'দোকান বন্ধের দিন ঠিক করে রাখা যায়',
    'এই অ্যাপ সম্পর্কে পেজটাও সেটিংস থেকে খোলা যায়'
  ]));
  h += sec('☁️ হিসাব সেভ থাকে কোথায়', li([
    'হিসাব মোবাইলে সেভ থাকে, ইন্টারনেট থাকলে অনলাইনেও উঠে যায়',
    'মোবাইল হারালে বা বদলালে, নতুন মোবাইলে লগইন করলেই হিসাব ফিরে আসবে',
    'ইন্টারনেট না থাকলেও হিসাব লেখা যাবে, নেট এলে নিজে নিজে সেভ হয়ে যাবে'
  ]));
  h += sec('❓ সমস্যা হলে', li([
    'রেজিস্ট্রেশনে আটকালে ইমেইলটা আগে ব্যবহার হয়েছে কিনা দেখুন',
    'কাস্টমার ভিউতে হিসাব না এলে ফোন নম্বর পুরা ১১ সংখ্যা দিয়েছেন কিনা দেখুন',
    'PIN ভুল দেখালে দোকানদারের কাছ থেকে ঠিক PIN-টা জেনে নিন',
    'কিছু না বুঝলে দোকানদারকে জিজ্ঞেস করুন'
  ]));
  h += btn('← ফিরে যান', logged ? 'settings()' : 'home()', 'ghost');
  show(h);
}
function contact() {
  const num = '01751362806';
  let h = '<h2 class="center">সমস্যা হলে যোগাযোগ করুন</h2>';
  h += '<div class="card center"><p>অ্যাপে কোনো সমস্যা হলে, কিছু না বুঝলে,<br>' +
    'অথবা নতুন কিছু যোগ করতে চাইলে যোগাযোগ করুন।</p>' +
    '<h3>নুর ইসলাম</h3><p>' + num + '</p></div>';
  h += btn('📞 ফোন করুন', "location.href='tel:+88" + num + "'");
  h += btn('💬 WhatsApp-এ মেসেজ করুন',
    "location.href='https://wa.me/88" + num +
    "?text=" + encodeURIComponent('আসসালামু আলাইকুম, স্মার্ট টালি খাতা অ্যাপে একটা সমস্যা হচ্ছে।') + "'");
  h += btn('📋 নাম্বার কপি করুন', "copyNum('" + num + "')", 'ghost');
  h += btn('← ফিরে যান', logged ? 'shopPage()' : 'home()', 'ghost');
  show(h);
}
// তিন ডট মেনুতে যোগাযোগের অপশন যোগ করা
new MutationObserver(() => {
  if (document.getElementById('contactItem')) return;
  const share = [...document.querySelectorAll('button')]
    .find(b => b.textContent.includes('বন্ধুকে শেয়ার করুন'));
  if (!share) return;
  const item = share.cloneNode(true);
  item.id = 'contactItem';
  item.textContent = '📞 সমস্যা হলে যোগাযোগ করুন';
  item.removeAttribute('onclick');
  item.onclick = contact;
  share.parentNode.insertBefore(item, share);
}).observe(document.body, { childList: true, subtree: true });
// Back button fix
let pageStack = [];
const _page = window.page;

window.page = function (h) {
  if (pageStack[pageStack.length - 1] !== h) {
    pageStack.push(h);
    history.pushState({ i: pageStack.length }, '');
  }
  _page(h);
};

window.addEventListener('popstate', function () {
  if (pageStack.length > 1) {
    pageStack.pop();
    _page(pageStack[pageStack.length - 1]);
  } else {
    history.back();
  }
});
