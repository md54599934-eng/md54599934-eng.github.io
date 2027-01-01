/* প্রতি কাস্টমারের গোপন হিসাব-লিংক। index.html-এর <head>-এ বসাতে হবে */
window.addEventListener('load', function () {
  var sent = {};
  var snapshot = function (c) {
    return {
      shop: (reg && reg.name) || localStorage.getItem('shopName') || '',
      name: c.name,
      entries: (c.entries || []).map(function (x) {
        return { type: x.type, amt: x.amt, note: x.note || '', t: x.t };
      })
    };
  };

  /* লগইন করা দোকান ছাড়া অন্য কেউ লিখতে পারবে না */
  async function owner() {
    const f = await fire();
    const u = f.auth.currentUser;
    return u && localStorage.getItem('kcode') === u.uid ? { S: f.S, db: f.db, uid: u.uid } : null;
  }

  async function put(o, c) {
    const d = snapshot(c), text = JSON.stringify(d);
    if (sent[c.key] === text) return;
    await o.S.setDoc(o.S.doc(o.db, 'shops', o.uid, 'view', c.key), d);
    sent[c.key] = text;
  }

  window.wa = async function (id) {
    const c = data.customers.find(function (x) { return x.id === id; });
    if (!c) return;
    try {
      const o = await owner();
      if (!o) return alert('আগে মেইল আর পাসওয়ার্ড দিয়ে লগইন করুন।');
      if (!c.key) {
        c.key = Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        setJ('taliKhata', data);
      }
      await put(o, c);
      let p = (c.phone || '').replace(/[০-৯]/g, function (x) { return '০১২৩৪৫৬৭৮৯'.indexOf(x); }).replace(/\D/g, '');
      if (p.length === 8) p = '230' + p;
      if (p.length === 11 && p[0] === '0') p = '88' + p;
      const link = new URL('khata.html?s=' + o.uid + '&k=' + c.key, location.href).href;
      const text = 'আসসালামু আলাইকুম ' + c.name + ', আপনার হিসাব দেখুন: ' + link +
        '\nলিংকটি অন্য কাউকে দেবেন না।';
      location.href = 'https://wa.me/' + p + '?text=' + encodeURIComponent(text);
    } catch (e) { alert('লিংক বানানো যায়নি। ' + (e.code || e.message)); }
  };

  /* হিসাব বদলালে লিংকের তথ্যও বদলায় */
  setInterval(async function () {
    const list = data.customers.filter(function (c) {
      return c.key && sent[c.key] !== JSON.stringify(snapshot(c));
    });
    if (!list.length) return;
    try {
      const o = await owner();
      if (o) for (const c of list) await put(o, c);
    } catch (e) { console.warn('view', e.code || e); }
  }, 5000);
});
