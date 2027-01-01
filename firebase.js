// Firebase: অনলাইনে পাঠানো, আনা, দোকান খোঁজা
let fbp, syncing = false, again = false, onlineText = '';

function fire() {
  return fbp || (fbp = (async () => {
    const base = 'https://www.gstatic.com/firebasejs/13.4.0/';
    const [A, F, S] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(base + 'firebase-' + n + '.js')));
    const app = A.getApps()[0] || A.initializeApp({
      apiKey: 'AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM',
      authDomain: 'amar-hisab-91f6c.firebaseapp.com',
      projectId: 'amar-hisab-91f6c',
      appId: '1:770808389818:web:445ba196c5354a625ba283'
    });
    const auth = F.getAuth(app);
    await auth.authStateReady();
    return { F, S, auth, db: S.getFirestore(app) };
  })().catch(e => { fbp = null; throw e; }));
}

function online(t) { onlineText = t; if ($('onlineMsg')) $('onlineMsg').textContent = t; }

async function sync() {
  if (!reg || !reg.email) return;
  if (syncing) { again = true; return; }
  syncing = true;
  try {
    const { F, S, auth, db } = await fire();
    let user = auth.currentUser;
    if (!user || (user.email || '').toLowerCase() !== reg.email.toLowerCase()) {
      if (!reg.pass) return online('অনলাইনে পাঠাতে একবার পাসওয়ার্ড দিয়ে লগইন করুন।');
      user = (await F.signInWithEmailAndPassword(auth, reg.email, reg.pass)).user;
    }
    if (reg.pass) { reg.passHash = await hash(reg.pass); delete reg.pass; saveReg(); }
    online('অনলাইনে পাঠানো হচ্ছে…');
    const q = getJ('shopQR', null);
    await S.setDoc(S.doc(db, 'shops', user.uid), {
      shop: reg.name || '', name: reg.name || '',
      nameLower: (reg.name || '').toLowerCase(),
      owner: reg.owner || '', phone: digits(reg.phone),
      email: reg.email, holidays: reg.holidays || [], photo: get('shopPhoto'),
      qr: q, payType: q ? q.type : '', payNumber: q ? digits(q.number) : '',
      customers: S.deleteField(), updatedAt: Date.now()
    }, { merge: true });
    for (const phone of [...data.removed]) {
      await S.deleteDoc(S.doc(db, 'shops', user.uid, 'khata', phone));
      data.removed = data.removed.filter(x => x !== phone);
    }
    setJ('taliKhata', data);
    let n = 0;
    for (const c of data.customers) {
      if (!c.phone) continue;
      await S.setDoc(S.doc(db, 'shops', user.uid, 'khata', c.phone.trim()), {
        name: c.name,
        entries: (c.entries || []).map(x => ({
          type: x.type === 'due' ? 'baki' : 'joma', amount: x.amt, note: x.note || '',
          date: x.d || new Date(x.t).toLocaleDateString('bn-BD'), t: x.t || 0
        }))
      });
      n++;
    }
    localStorage.setItem('kcode', user.uid);
    online(n + ' জনের হিসাব অনলাইনে গেছে।');
  } catch (e) {
    online('অনলাইনে পাঠানো যায়নি। ইন্টারনেট দেখুন। ' + (e.code || ''));
  } finally {
    syncing = false;
    if (again) { again = false; sync(); }
  }
}

async function restore(uid) {
  const { S, db } = await fire();
  const s = (await S.getDoc(S.doc(db, 'shops', uid))).data() || {};
  const list = [];
  (await S.getDocs(S.collection(db, 'shops', uid, 'khata'))).forEach(d => {
    const c = d.data();
    list.push({ id: d.id, phone: d.id, name: c.name || '', entries: (c.entries || []).map(x => ({
      type: x.type === 'baki' ? 'due' : 'pay', amt: +x.amount, note: x.note, t: x.t || 0, d: x.date })) });
  });
  if (s.photo) localStorage.setItem('shopPhoto', s.photo);
  if (s.qr) setJ('shopQR', s.qr);
  localStorage.setItem('kcode', uid);
  return { shop: s, list };
}

async function findShops(q) {
  const { S, db } = await fire();
  const col = S.collection(db, 'shops'), num = digits(q), low = q.toLowerCase();
  const queries = num.length >= 7 && num.length >= q.replace(/\s/g, '').length - 1
    ? ['phone', 'payNumber'].map(f => S.query(col, S.where(f, '==', num), S.limit(10)))
    : [S.query(col, S.orderBy('nameLower'), S.startAt(low), S.endAt(low + '\uf8ff'), S.limit(10)),
       S.query(col, S.where('shop', '==', q), S.limit(10))];
  const found = new Map();
  for (const x of queries) (await S.getDocs(x)).forEach(d => found.set(d.id, d.data()));
  return [...found.values()];
}
