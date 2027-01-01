// হোম পেজ, রেজিস্ট্রেশন, লগইন, ফিঙ্গারপ্রিন্ট
function home() {
  logged = false;
  show(`<div class="home"><h1>স্মার্ট টালি খাতা</h1>
  ${btn('🏪 দোকান রেজিস্ট্রেশন করুন', 'registerPage()')}
  ${btn('🔑 লগইন', 'loginPage()')}
  ${btn('💳 কাস্টমার পেমেন্ট', 'payPage()')}
  ${btn('👁 কাস্টমার ভিউ', 'customerView()')}
  ${btn('ℹ️ অ্যাপ সম্পর্কে', 'about()')}</div>`);
}
function enter() { logged = true; shopPage(); sync(); }

function registerPage() {
  if (reg && reg.verified) { alert('এই ফোনে দোকান আগেই রেজিস্টার করা আছে। লগইন করুন।'); return loginPage(); }
  show(`<h2>দোকান রেজিস্ট্রেশন</h2>${inp('rName', 'দোকানের নাম', 'text', get('shopName'))}
  ${inp('rOwner', 'মালিকের নাম')}${inp('rPhone', 'দোকানের মোবাইল নম্বর', 'tel')}${inp('rMail', 'ইমেইল', 'email')}
  ${inp('rPass', 'পাসওয়ার্ড, কমপক্ষে ৬ অক্ষর', 'password')}${inp('rPin', '৪ সংখ্যার PIN', 'password')}
  ${btn('রেজিস্ট্রেশন করুন', 'doRegister(this)')}${btn('ফিরে যান', 'home()', 'ghost')}`);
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
    const found = await S.getDocs(S.query(S.collection(db, 'shops'), S.where('phone', '==', phone)));
    if (found.docs.some(d => (d.data().email || '').toLowerCase() !== email.toLowerCase()))
      return alert('এই নম্বরে আগেই একটা দোকান আছে।');
    let user;
    try { user = (await F.createUserWithEmailAndPassword(auth, email, pass)).user; }
    catch (e) {
      if (e.code !== 'auth/email-already-in-use') throw e;
      return alert('এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন।');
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
  show(`<h2 class="center">লগইন করুন</h2>${inp('lId', 'ফোন নম্বর অথবা ইমেইল')}
  ${inp('lPass', 'পাসওয়ার্ড অথবা PIN', 'password')}${btn('লগইন', 'doLogin(this)')}
  ${btn('
