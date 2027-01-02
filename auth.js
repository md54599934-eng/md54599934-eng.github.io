// হোম পেজ, রেজিস্ট্রেশন, লগইন, ফিঙ্গারপ্রিন্ট
function home() {
  logged = false;
  let h = '<div class="home"><h1>স্মার্ট টালি খাতা</h1>';
  h += btn('🏪 দোকান রেজিস্ট্রেশন করুন', 'registerPage()');
  h += btn('🔑 লগইন', 'loginPage()');
  h += btn('💳 কাস্টমার পেমেন্ট', 'payPage()');
  h += btn('👁 কাস্টমার ভিউ', 'customerView()');
  h += btn('ℹ️ অ্যাপ সম্পর্কে', 'about()') + '</div>';
  show(h);
}
function enter() { logged = true; shopPage(); sync(); }
function registerPage() {
  if (reg && reg.verified) { alert('এই ফোনে দোকান আগেই রেজিস্টার করা আছে। লগইন করুন।'); return loginPage(); }
  let h = '<h2>দোকান রেজিস্ট্রেশন</h2>';
  h += inp('rName', 'দোকানের নাম', 'text', get('shopName'));
  h += inp('rOwner', 'মালিকের নাম') + inp('rPhone', 'দোকানের মোবাইল নম্বর', 'tel');
  h += inp('rMail', 'ইমেইল', 'email');
  h += inp('rPass', 'পাসওয়ার্ড, কমপক্ষে ৬ অক্ষর', 'password');
  h += inp('rPin', '৪ সংখ্যার PIN', 'password');
  h += btn('রেজিস্ট্রেশন করুন', 'doRegister(this)') + btn('ফিরে যান', 'home()', 'ghost');
  show(h);
}
async function doRegister(b) {
  const name = val('rName'), owner = val('rOwner'), phone = digits(val('rPhone')), email = val('rMail');
  const pass = $('rPass').value, pin = en(val('rPin'));
  if (!name || !owner || !phone || !email) return alert('সব ঘর পূরণ করুন');
  if (pass.length < 6) return alert('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
  if (!/^\d{4}$/.test(pin)) return alert('৪ সংখ্যার PIN দিন');
  b.disabled = true;
  try {
    const { F, S, auth, db } = await fire();
    let user;
    try { user = (await F.createUserWithEmailAndPassword(auth, email, pass)).user; }
    catch (e) {
      if (e.code !== 'auth/email-already-in-use') throw e;
      return alert('এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন।');
    }
    try {
      const ref = S.doc(db, 'names', 'p_' + phone);
      const used = await S.getDoc(ref);
      if (used.exists() && used.data().uid !== user.uid) {
        await F.deleteUser(user).catch(() => {});
        return alert('এই নম্বরে আগেই একটা দোকান আছে। অন্য নম্বর দিন।');
      }
      if (!used.exists()) await S.setDoc(ref, { uid: user.uid });
    } catch (e) {
      // মাঝপথে আটকালে অ্যাকাউন্ট মুছে দেয়, যাতে আবার চেষ্টা করা যায়
      await F.deleteUser(user).catch(() => {});
      throw e;
    }
    reg = { name, owner, phone, email, pin, holidays: [], verified: true, passHash: await hash(pass) };
    saveReg();
    localStorage.setItem('kcode', user.uid);
    alert('রেজিস্ট্রেশন সম্পন্ন।');
    enter();
  } catch (e) {
    alert('রেজিস্টার হয়নি। ইমেইল, পাসওয়ার্ড আর ইন্টারনেট দেখুন। ' + (e.code || ''));
  } finally { b.disabled = false; }
}
function loginPage() {
  let h = '<h2 class="center">লগইন করুন</h2>';
  h += inp('lId', 'ফোন নম্বর অথবা ইমেইল');
  h += inp('lPass', 'পাসওয়ার্ড অথবা PIN', 'password');
  h += btn('লগইন', 'doLogin(this)');
  h += btn('👆 ফিঙ্গারপ্রিন্ট দিয়ে লগইন', 'fpLogin()', 'ghost');
  h += btn('← ফিরে যান', 'home()', 'ghost');
  show(h);
}
const isMine = id => reg && (id.toLowerCase() === (reg.email || '').toLowerCase() || digits(id) === digits(reg.phone));
async function doLogin(b) {
  const id = val('lId'), pass = $('lPass').value;
  if (!id || !pass) return alert('ফোন বা ইমেইল আর পাসওয়ার্ড দিন');
  b.disabled = true;
  try {
    if (isMine(id) && ((reg.pin && en(pass) === reg.pin) || pass === reg.pass ||
        (reg.passHash && await hash(pass) === reg.passHash))) return enter();
    const { F, S, auth, db } = await fire();
    let email = isMine(id) ? reg.email : id;
    if (!email.includes('@')) {
      const f = await S.getDocs(S.query(S.collection(db, 'shops'), S.where('phone', '==', digits(id))));
      if (f.empty) return alert('এই নম্বরে দোকান পাওয়া যায়নি');
      email = f.docs[0].data().email;
    }
    const other = reg && reg.email && reg.email.toLowerCase() !== email.toLowerCase();
    if (other && data.customers.length) return alert('এই ফোনে অন্য দোকানের হিসাব আছে, তাই লগইন বন্ধ রাখা হলো।');
    const user = (await F.signInWithEmailAndPassword(auth, email, pass)).user;
    const old = other ? {} : (reg || {});
    let s = {};
    if (!data.customers.length) {
      const r = await restore(user.uid);
      s = r.shop; data.customers = r.list; setJ('taliKhata', data);
    }
    reg = Object.assign({}, old, {
      name: old.name || s.shop || s.name || get('shopName') || 'আমার দোকান',
      owner: old.owner || s.owner || '', phone: old.phone || s.phone || '', email,
      holidays: old.holidays || s.holidays || [], verified: true, passHash: await hash(pass)
    });
    delete reg.pass;
    saveReg();
    enter();
  } catch (e) {
    alert('লগইন হয়নি। তথ্য আর ইন্টারনেট দেখুন। ' + (e.code || ''));
  } finally { b.disabled = false; }
}
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const fpIds = () => [get('fpId')].concat(getJ('fpUsers', []).map(u => u.cred)).filter(Boolean);
const random = () => crypto.getRandomValues(new Uint8Array(32));
async function fpLogin() {
  if (!reg || !fpIds().length) return alert('আগে লগইন করে সেটিংস থেকে ফিঙ্গারপ্রিন্ট সেট করুন');
  try {
    await navigator.credentials.get({ publicKey: { challenge: random(), userVerification: 'required',
      allowCredentials: fpIds().map(id => ({ type: 'public-key', id: unb64(id) })) } });
    enter();
  } catch (e) { alert('ফিঙ্গারপ্রিন্ট মেলেনি'); }
}
async function fpToggle() {
  if (fpIds().length) {
    localStorage.removeItem('fpId'); localStorage.removeItem('fpUsers');
    return settings();
  }
  try {
    const c = await navigator.credentials.create({ publicKey: {
      challenge: random(), rp: { name: 'Smart Tali Khata' },
      user: { id: random(), name: reg.name, displayName: reg.name },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' } } });
    localStorage.setItem('fpId', b64(c.rawId));
    alert('ফিঙ্গারপ্রিন্ট সেট হয়েছে');
    settings();
  } catch (e) { alert('ফিঙ্গারপ্রিন্ট সেট হয়নি'); }
}
function customerView() {
  const o = getJ('custReg', {});
  let h = '<h2>কাস্টমার ভিউ</h2>';
  h += inp('vPhone', 'আপনার মোবাইল নম্বর', 'tel', o.phone);
  h += inp('vPin', 'দোকানের PIN দিন', 'password');
  h += btn('হিসাব দেখুন', 'goKhata()') + '<div id="vOut"></div>';
  h += btn('ফিরে যান', 'home()', 'ghost');
  show(h);
}
function payQR() {
  const s = JSON.parse(get('qrSet') || '{}');
  if (s.img) return '<div class="card center"><p>পেমেন্ট করতে মার্চেন্ট QR স্ক্যান করুন</p>' +
    '<img src="' + s.img + '" style="max-width:260px;width:80%"></div>';
  if (s.num) return '<div class="card center"><p>পেমেন্ট করুন: ' + esc(s.provider || '') + ' ' +
    esc(s.type || '') + (s.name ? '<br>' + esc(s.name) : '') + '</p></div>' +
    qrImg((s.provider || '') + ' ' + (s.type || '') + '\n' + (s.name || '') + '\n' + s.num) +
    btn('📋 নাম্বার কপি করুন: ' + s.num, "copyNum('" + s.num + "')", 'ghost');
  return '';
}
async function goKhata() {
  const phone = val('vPhone'), pin = en(val('vPin'));
  if (!phone) return alert('আপনার মোবাইল নম্বর দিন');
  const savedPin = localStorage.getItem('customerPin');
  if (!savedPin) return alert('আগে সেটিংস থেকে কাস্টমার PIN সেট করুন');
  if (pin !== savedPin) return alert('PIN ভুল হয়েছে');
  setJ('custReg', { phone, verified: true });
  const out = $('vOut');
  const d = digits(phone);
  const local = (data.customers || []).find(c => {
    const cp = digits(c.phone || '');
    return cp && (cp === d || cp.endsWith(d) || d.endsWith(cp));
  });
  if (local) {
    let html = '<div class="card"><h3>' + esc((reg && reg.name) || 'দোকান') + '</h3>';
    html += '<p>' + esc(local.name || '') + '</p>';
    html += '<p>' + line(sums(local)) + '</p>';
    html += (local.entries || []).slice().reverse().map(x => {
      const amt = +(x.amt != null ? x.amt : x.amount) || 0;
      const isDue = x.type === 'due' || x.type === 'baki';
      return '<div class="row"><span>' + esc(x.note || '') + '<br><small>' +
        esc(x.d || x.date || '') + '</small></span><b>' +
        (isDue ? 'বাকি' : 'জমা') + ' ৳' + amt + '</b></div>';
    }).join('');
    out.innerHTML = html + '</div>' + payQR();
    return;
  }
  out.innerHTML = '<p>খোঁজা হচ্ছে…</p>';
  try {
    const { S, db } = await fire();
    const variants = [...new Set([phone, d, '+' + d,
      d.startsWith('0') ? '88' + d : d,
      d.startsWith('880') ? d.slice(2) : d])];
    const found = new Map();
    for (const v of variants) {
      try {
        const snap = await S.getDocs(S.query(S.collectionGroup(db, 'khata'),
          S.where('phone', '==', v)));
        snap.forEach(doc => found.set(doc.ref.path, doc));
      } catch (e) {}
    }
    if (!found.size) return out.innerHTML = '<p>এই নম্বরে হিসাব পাওয়া যায়নি। দোকানে যে নম্বর দেওয়া আছে ঠিক সেইটা দিন।</p>';
    let html = '';
    for (const doc of found.values()) {
      const c = doc.data();
      const shopDoc = await S.getDoc(doc.ref.parent.parent);
      const shop = shopDoc.exists() ? (shopDoc.data().shop || shopDoc.data().name || 'দোকান') : 'দোকান';
      const entries = (c.entries || []).map(x => ({
        type: x.type === 'baki' ? 'due' : 'pay', amt: +x.amount, note: x.note, d: x.date }));
      html += '<div class="card"><h3>' + esc(shop) + '</h3><p>' + esc(c.name || '') + '</p>';
      html += '<p>' + line(sums({ entries })) + '</p>';
      html += entries.slice().reverse().map(x =>
        '<div class="row"><span>' + esc(x.note || '') + '<br><small>' + esc(x.d || '') +
        '</small></span><b>' + (x.type === 'due' ? 'বাকি' : 'জমা') + ' ৳' + x.amt + '</b></div>').join('');
      html += '</div>';
    }
    out.innerHTML = html + payQR();
  } catch (e) {
    out.innerHTML = '<p>খোঁজা যায়নি। ইন্টারনেট দেখুন। ' + esc(e.code || '') + '</p>';
  }
}

