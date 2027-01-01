
// দোকান পেজ, কাস্টমার, বাকি/জমা, মেসেজ
const sums = c => {
  let b = 0, j = 0;
  (c.entries || []).forEach(x => x.type === 'due' ? b += x.amt : j += x.amt);
  return { b, j, due: b - j };
};
const line = s => 'নিয়েছে ৳' + s.b + ', জমা ৳' + s.j + ', <b>বাকি ৳' + s.due + '</b>';
const cust = id => data.customers.find(c => c.id === id);
function MENU() {
  let h = '<button id="dots" onclick="$(\'menu\').classList.toggle(\'hide\')">⋮</button>';
  h += '<div id="menu" class="card hide">';
  h += btn('🧾 হিসাব', 'shopPage()') + btn('📊 রিপোর্ট', 'report()');
  if (!staffOn()) h += btn('🏪 দোকান', 'shopInfo()') + btn('⚙️ সেটিংস', 'settings()') + btn('▦ QR কোড বানান', 'makeQR()');
  h += btn('▦ আমার QR দেখুন', 'myQR()') + btn('💳 কাস্টমার পেমেন্ট', 'payPage()') + btn('ℹ️ অ্যাপ সম্পর্কে', 'about()');
  h += btn('👥 বন্ধুকে শেয়ার করুন', 'shareApp()') + '</div>';
  return h;
}
const page = h => show(MENU() + h);
function shopPage() {
  const photo = get('shopPhoto'), code = get('kcode'), hol = reg.holidays || [];
  let h = staffOn() ? btn('মালিকের ভিউতে ফিরুন', 'staffExit()', 'danger') : '';
  h += '<div class="card center">';
  if (photo) h += '<img class="shop" src="' + esc(photo) + '">';
  h += '<h2>' + esc(reg.name) + '</h2><p>' + esc([reg.owner, reg.phone].filter(Boolean).join(' • ')) + '</p>';
  if (hol.length) h += '<p>ছুটির দিন: ' + esc(hol.join(', ')) + '</p>';
  h += '<p id="onlineMsg">' + esc(onlineText) + '</p>';
  if (code) h += '<p>দোকানের কোড:<br><b>' + esc(code) + '</b></p>';
  if (!staffOn()) h += btn('অনলাইনে পাঠান', 'sync()', 'ghost');
  h += '</div>';
  if (!staffOn()) {
    h += '<div class="card"><h2>কাস্টমার যোগ করুন</h2>';
    h += inp('cName', 'কাস্টমারের নাম') + inp('cPhone', 'মোবাইল নম্বর', 'tel');
    h += btn('কাস্টমার যোগ করুন', 'addCustomer()') + '</div>';
  }
  h += '<div class="card"><input placeholder="নাম খুঁজুন" oninput="list(this.value)"></div><div id="list"></div>';
  page(h);
  list('');
}
function list(q) {
  const rows = data.customers.filter(c => c.name.toLowerCase().includes(q.toLowerCase())).map(c => {
    let h = '<div class="card"><h3>' + esc(c.name) + '</h3><p>' + esc(c.phone) + '</p><p>' + line(sums(c)) + '</p>';
    if (!staffOn()) {
      h += btn('বাকি নিল', "entryForm('" + c.id + "','due')");
      h += btn('জমা দিল', "entryForm('" + c.id + "','pay')", 'ghost');
      h += btn('⋮ আরও', "more('" + c.id + "')", 'ghost');
    }
    h += btn('📋 হিসাব দেখুন', "ledger('" + c.id + "')", 'ghost') + '</div>';
    return h;
  });
  $('list').innerHTML = rows.join('') || '<div class="card">কাস্টমার নেই।</div>';
}
function addCustomer() {
  const name = val('cName'), phone = en(val('cPhone')).replace(/[^\d+]/g, '');
  if (!name || digits(phone).length < 7) return alert('নাম আর সঠিক মোবাইল নম্বর দিন');
  if (data.customers.some(c => digits(c.phone) === digits(phone))) return alert('এই নম্বরে কাস্টমার আগেই আছে');
  data.removed = data.removed.filter(x => x !== phone);
  data.customers.push({ id: Date.now() + '', name, phone, entries: [] });
  save(); shopPage();
}
function entryForm(id, type) {
  const due = type === 'due';
  let h = '<h2>' + esc(cust(id).name) + '</h2><p>' + (due ? 'বাকি নিল' : 'জমা দিল') + '</p>';
  if (due) h += inp('eNote', 'কী মাল নিল? যেমন: চাল, তেল');
  h += inp('eAmt', 'কত টাকা?', 'number');
  h += btn('সেভ করুন', "addEntry('" + id + "','" + type + "')");
  h += btn('বাতিল', 'shopPage()', 'ghost');
  page(h);
}
function addEntry(id, type) {
  const amt = parseFloat(en(val('eAmt')));
  if (!(amt > 0)) return alert('কত টাকা, সেটা লিখুন');
  const c = cust(id);
  c.entries = c.entries || [];
  c.entries.push({ type, amt, note: type === 'due' ? val('eNote') || 'বাকি' : 'জমা', t: Date.now() });
  save(); shopPage();
}
function ledger(id) {
  const c = cust(id);
  const rows = (c.entries || []).slice().reverse().map(x =>
    '<div class="row"><span>' + esc(x.note) + '<br><small>' +
    esc(x.d || new Date(x.t).toLocaleDateString('bn-BD')) + '</small></span><b>' +
    (x.type === 'due' ? 'বাকি' : 'জমা') + ' ৳' + x.amt + '</b></div>').join('');
  page('<h2>' + esc(c.name) + '</h2><p>' + line(sums(c)) + '</p><div class="card">' +
    (rows || 'কোনো হিসাব নেই') + '</div>' + btn('ফিরে যান', 'shopPage()', 'ghost'));
}
function more(id) {
  let h = '<h2>' + esc(cust(id).name) + '</h2>';
  h += btn('💬 WhatsApp এ হিসাব পাঠান', "wa('" + id + "')");
  h += btn('🔔 তাগাদা মেসেজ (SMS)', "remind('" + id + "')");
  h += btn('🗑️ পুরনো হিসাব মুছুন', "clearHistory('" + id + "')", 'danger');
  h += btn('কাস্টমার মুছুন', "removeCustomer('" + id + "')", 'danger');
  h += btn('বন্ধ করুন', 'shopPage()', 'ghost');
  page(h);
}
function intl(phone) {
  let p = digits(phone);
  if (p.length === 8) p = '230' + p;
  if (p.length === 11 && p[0] === '0') p = '88' + p;
  return p;
}
function wa(id) {
  const c = cust(id), code = get('kcode');
  if (!code) return alert('আগে অনলাইনে পাঠান, তাহলে দোকানের কোড আসবে।');
  const link = new URL('khata.html', location.href).href;
  const text = 'আসসালামু আলাইকুম ' + c.name + ', আপনার হিসাব দেখতে ' + link +
    ' লিংকে গিয়ে দোকানের কোড ' + code + ' আর আপনার মোবাইল নম্বর ' + c.phone + ' দিন।';
  open('https://wa.me/' + intl(c.phone) + '?text=' + encodeURIComponent(text), '_blank');
}
function remind(id) {
  const c = cust(id);
  const text = 'আসসালামু আলাইকুম ' + c.name + ', আপনার দোকানে বাকি আছে ৳' + sums(c).due +
    '। টাকাটা পরিশোধ করলে ভালো হয়। ধন্যবাদ।';
  location.href = 'sms:+' + intl(c.phone) + '?body=' + encodeURIComponent(text);
}
function clearHistory(id) {
  const c = cust(id);
  if (!confirm(c.name + '-এর সব পুরনো হিসাব মুছে যাবে, ফেরত আনা যাবে না। ঠিক আছে?')) return;
  c.entries = []; save(); shopPage();
}
function removeCustomer(id) {
  const c = cust(id);
  if (!confirm(c.name + ' কাস্টমার আর তার সব হিসাব মুছে যাবে, ফেরত আনা যাবে না। ঠিক আছে?')) return;
  data.removed.push(c.phone.trim());
  data.customers = data.customers.filter(x => x !== c);
  save(); shopPage();
}
