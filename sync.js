// Firebase: অনলাইনে পাঠানো আর ফিরিয়ে আনা
let onlineText = 'অনলাইন হিসাব';
let FB = null;
async function fire() {
  if (!FB) {
    const app = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const F = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    const S = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const a = app.initializeApp({
      apiKey: 'AIzaSyB8j9u9q5c0w_0Qv1example',
      authDomain: 'tali-khata.firebaseapp.com',
      projectId: 'tali-khata'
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
  if (!reg || !logged) return;
  setOnline('অনলাইনে পাঠানো হচ্ছে…');
  try {
    const { F, S, auth, db } = await fire();
    if (!auth.currentUser) {
      setOnline('অনলাইনে পাঠানো যায়নি, আবার লগইন করুন');
      return;
    }
    const uid = auth.currentUser.uid;
    localStorage.setItem('kcode', uid);
    const shop = S.doc(db, 'shops', uid);
    await S.setDoc(shop, {
      shop: reg.name, owner: reg.owner || '', phone: digits(reg.phone),
      email: reg.email || '', holidays: reg.holidays || [], updated: Date.now()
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
  } catch (e) {
    setOnline('অনলাইনে পাঠানো যায়নি, ইন্টারনেট দেখুন। ' + (e.code || ''));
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
