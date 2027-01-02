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
  h += btn('কাস্টমার ভিউ, শুধু হিসাব দেখা যাবে', 'staffEnter()', 'ghost');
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
  const s = JSON.parse(get('qrSet') || '{}');
  let h = '<h2>কাস্টমার পেমেন্ট</h2>';
  if (s.img) {
    h += '<div class="card center"><p>মার্চেন্ট QR স্ক্যান করে পেমেন্ট করুন</p>' +
      '<img src="' + s.img + '" style="max-width:260px;width:80%"></div>';
  } else if (s.num) {
    h += '<div class="card center"><p>' + esc(s.provider || '') + ' ' + esc(s.type || '') +
      (s.name ? '<br>' + esc(s.name) : '') + '</p></div>';
    h += qrImg((s.provider || '') + ' ' + (s.type || '') + '\n' + (s.name || '') + '\n' + s.num);
    h += btn('📋 নাম্বার কপি করুন: ' + s.num, "copyNum('" + s.num + "')", 'ghost');
  } else {
    h += '<div class="card">এই দোকান এখনো পেমেন্ট QR বসায়নি।</div>';
    if (logged) h += btn('QR কোড বানান', 'qr()');
  }
  h += btn('🔍 দোকান খুঁজুন', 'searchPage()', 'ghost');
  h += inp('pName', 'আপনার নাম', 'text', p.name);
  h += inp('pPhone', 'আপনার মোবাইল নম্বর', 'tel', p.phone);
  h += inp('pAmt', 'কত টাকা?', 'number');
  h += btn('পেমেন্ট করুন', 'doPay()');
  h += '<div class="card"><p>উপরের QR স্ক্যান করে অথবা নাম্বারে পেমেন্ট করুন। পেমেন্ট শেষে দোকানদারকে জানিয়ে দিন, দোকানদার খাতায় জমা তুলবেন।</p></div>';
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
  alert('ধন্যবাদ ' + name + '। উপরের QR স্ক্যান করে অথবা নাম্বারে ৳' + amt + ' পেমেন্ট করে দোকানদারকে জানিয়ে দিন।');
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
