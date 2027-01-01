// রিপোর্ট, দোকানের তথ্য, সেটিংস, থিম, QR, পেমেন্ট, সম্পর্কে
const view = h => logged ? page(h) : show(h);
const backBtn = () => btn('বন্ধ করুন', logged ? 'shopPage()' : 'home()', 'ghost');

function report() {
  const all = sums({ entries: data.customers.flatMap(c => c.entries || []) });
  page(`<h2>রিপোর্ট</h2><div class="card"><p>মোট বাকি দিয়েছে ৳${all.b}</p><p>মোট জমা পেয়েছে ৳${all.j}</p>
  <p><b>এখন মোট বাকি ৳${all.due}</b></p><p>কাস্টমার ${data.customers.length} জন</p></div><div class="card">
  ${data.customers.slice().sort((a, b) => sums(b).due - sums(a).due).map((c, i) =>
    `<div class="row"><span>${i + 1}. ${esc(c.name)}</span><b>বাকি ৳${sums(c).due}</b></div>`).join('') || 'কাস্টমার নেই।'}</div>`);
}
function shopInfo() {
  page(`<h2>দোকানের তথ্য</h2>${inp('sName', 'দোকানের নাম', 'text', reg.name)}${inp('sOwner', 'মালিকের নাম', 'text', reg.owner)}
  ${inp('sPhone', 'দোকানের মোবাইল', 'tel', reg.phone)}${inp('sHol', 'ছুটির দিন, কমা দিয়ে লিখুন', 'text', (reg.holidays || []).join(', '))}
  ${btn('সেভ করুন', 'saveShop()')}`);
}
function saveShop() {
  reg.name = val('sName') || reg.name; reg.owner = val('sOwner'); reg.phone = digits(val('sPhone'));
  reg.holidays = val('sHol').split(',').map(x => x.trim()).filter(Boolean);
  saveReg(); sync(); shopPage();
}

const THEMES = [
  ['💚 এমারল্ড গোল্ড', '#06231c', '#0b3529', '#5ee0b8', '#06231c', '#12493a'],
  ['👑 রয়্যাল পার্পল', '#1a0533', '#2d0a52', '#d4af37', '#1a0533', '#3d1470'],
  ['🖤 মিডনাইট গোল্ড', '#0a0a0a', '#1c1c1c', '#d4af37', '#0a0a0a', '#2a2a2a'],
  ['❤️ রুবি লাক্সারি', '#2b0510', '#470a1e', '#ffb3c1', '#2b0510', '#5c0f28'],
  ['💙 স্যাফায়ার ব্লু', '#041a33', '#0a2d52', '#7cc4ff', '#041a33', '#123d6b'],
  ['🤍 পার্ল হোয়াইট', '#f5f0e6', '#ffffff', '#b8860b', '#ffffff', '#e8dcc3']];
function theme(i) {
  const t = THEMES[i] || THEMES[0];
  ['bg', 'card', 'btn', 'btxt', 'ghost'].forEach((k, n) => document.documentElement.style.setProperty('--' + k, t[n + 1]));
  document.documentElement.style.setProperty('--txt', i === 5 ? '#222' : '#fff');
  localStorage.setItem('appTheme', i);
}
function settings() {
  page(`<h2>সেটিংস</h2><div class="card"><label>দোকানের ছবি বদলান<input type="file" accept="image/*" onchange="setPhoto(this)"></label>
  ${btn('দোকানের তথ্য ও ছুটির দিন', 'shopInfo()', 'ghost')}${btn('PIN বদলান', 'pinForm()', 'ghost')}
  ${btn('স্টাফ ভিউ', 'staffForm()', 'ghost')}
  ${btn(fp
