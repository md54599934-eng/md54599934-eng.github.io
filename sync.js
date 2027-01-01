// Firebase: অনলাইনে পাঠানো আর ফিরিয়ে আনা
let onlineText = 'অনলাইন হিসাব';
let FB = null;
async function fire() {
  if (!FB) {
    const app = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const F = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    const S = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const a = app.initializeApp({
      apiKey: 'AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM',
      authDomain: 'amar-hisab-91f6c.firebaseapp.com',
      projectId: 'amar-hisab-91f6c',
      storageBucket: 'amar-hisab-91f6c.firebasestorage.app',
      messagingSenderId: '770808389818',
      appId: '1:770808389818:web:445ba196c5354a625ba283'
    });
    FB = { F, S, auth: F.getAuth(a), db: S.getFirestore(a) };
  }
  return FB;
}
function setOnline(t) {
  onlineText = t;
  const el = $('onlineMsg');
  if (el) el.textContent = t;
}
async function sync() {
  if (!reg || !logged) return false;
  setOnline('অনলাইনে পাঠানো হচ্ছে…');
  try {
    const { F, S, auth, db } = await fire();
    if (!auth.currentUser) {
      setOnline('অনলাইনে পাঠানো যায়নি, আবার লগইন করুন');
      return false;
    }
    const uid = auth.currentUser.uid;
    localStorage.setItem('kcode', uid);
    const qr = JSON.parse(get('qrSet') || '{}');
    const shop = S.doc(db, 'shops', uid);
    await S.setDoc(shop, {
      shop: reg.name, owner: reg.owner || '', phone: digits(reg.phone),
      email: reg.email || '', holidays: reg.holidays || [], updated: Date.now(),
      qrProvider: qr.provider || '', qrType: qr.type || '',
      qrName: qr.name || '', qrNum: qr.num || '',
      qrImg: (qr.img && qr.img.length < 900000) ? qr.img : ''
    }, { merge: true });
    for (const c of data.customers) {
      await S.setDoc(S.doc(shop, 'khata', c.phone.trim()), {
        name: c.name, phone: c.phone,
        entries: (c.entries || []).map(x => ({
          type: x.type === 'due' ? 'baki' : 'joma',
          amount: x.amt, note: x.note,
          date: x.d || new Date(x.t).toLocaleDateString('bn-BD')
        }))
      });
    }
    for (const phone of data.removed) {
      await S.deleteDoc(S.doc(shop, 'khata', phone));
    }
    setOnline('অনলাইনে পাঠানো হয়েছে ✓ ' + new Date().toLocaleTimeString('bn-BD'));
    return true;
  } catch (e) {
    setOnline('অনলাইনে পাঠানো যায়নি, ইন্টারনেট দেখুন। ' + (e.code || ''));
    return false;
  }
}
async function restore(uid) {
  const { S, db } = await fire();
  const shop = S.doc(db, 'shops', uid);
  const snap = await S.getDoc(shop);
  const khata = await S.getDocs(S.collection(shop, 'khata'));
  const list = khata.docs.map(d => {
    const c = d.data();
    return {
      id: d.id, name: c.name, phone: c.phone || d.id,
      entries: (c.entries || []).map((x, i) => ({
        type: x.type === 'baki' ? 'due' : 'pay',
        amt: +x.amount, note: x.note, d: x.date, t: i
      }))
    };
  });
  localStorage.setItem('kcode', uid);
  return { shop: snap.exists() ? snap.data() : {}, list };
}
// দোকান সার্চ: নাম, মালিক বা নম্বর দিয়া
async function searchShops(q) {
  const { S, db } = await fire();
  const snap = await S.getDocs(S.collection(db, 'shops'));
  const text = (q || '').trim().toLowerCase();
  const num = digits(q || '');
  return snap.docs.map(d => d.data()).filter(s =>
    !text ||
    (s.shop || '').toLowerCase().includes(text) ||
    (s.owner || '').toLowerCase().includes(text) ||
    (num && (s.phone || '').includes(num)) ||
    (num && (s.qrNum || '').includes(num))
  );
}
