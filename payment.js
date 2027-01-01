/* কাস্টমার পেমেন্ট: শুধু paymentInfo থেকে দোকান খোঁজে।
   index.html-এর <head>-এ বসাতে হবে, যাতে পুরনো "খুঁজুন" কোডের আগে চলে। */
(function () {
  var digits = function (s) {
    return String(s || '')
      .replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); })
      .replace(/\D/g, '').slice(-11);
  };

  /* লগইন করা দোকানদারের পেমেন্ট তথ্য অনলাইনে রাখে */
  async function publish() {
    try {
      const { S, db, auth } = await fire();
      const u = auth.currentUser;
      const num = localStorage.getItem('payNumber');
      if (!u || !num || localStorage.getItem('kcode') !== u.uid) return;
      await S.setDoc(S.doc(db, 'paymentInfo', u.uid), {
        name: localStorage.getItem('shopName') || '',
        nameLower: (localStorage.getItem('shopName') || '').toLowerCase(),
        phone: digits(reg && reg.phone),
        payType: localStorage.getItem('payType') || 'bKash',
        payNumber: digits(num)
      });
    } catch (e) { console.warn('paymentInfo', e.code || e); }
  }

  /* QR মুছলে অনলাইন থেকেও মোছে */
  async function unpublish() {
    try {
      const { S, db, auth } = await fire();
      if (auth.currentUser && !localStorage.getItem('payNumber'))
        await S.deleteDoc(S.doc(db, 'paymentInfo', auth.currentUser.uid));
    } catch (e) { console.warn('paymentInfo', e.code || e); }
  }

  function panel(html) {
    const old = document.getElementById('payResult');
    if (old) old.remove();
    const o = document.createElement('div');
    o.id = 'payResult';
    o.style.cssText = 'position:fixed;inset:0;z-index:180;background:#06231c;color:#fff;padding:20px;overflow:auto;text-align:center';
    o.innerHTML = html + '<button class="ghost close">বন্ধ করুন</button>';
    o.querySelector('.close').onclick = function () { o.remove(); };
    document.body.appendChild(o);
  }

  async function search(q) {
    panel('<p>খোঁজা হচ্ছে…</p>');
    try {
      await publish();
      const { S, db } = await fire();
      const col = S.collection(db, 'paymentInfo');
      const qd = digits(q), low = q.toLowerCase();
      /* শুধু মিলে যাওয়া দোকান পড়ে, সর্বোচ্চ ১০টি করে */
      const queries = qd.length === 11
        ? ['phone', 'payNumber'].map(function (f) { return S.query(col, S.where(f, '==', qd), S.limit(10)); })
        : [S.query(col, S.orderBy('nameLower'), S.startAt(low), S.endAt(low + '\uf8ff'), S.limit(10))];
      const found = new Map();
      for (const x of queries) (await S.getDocs(x)).forEach(function (d) { found.set(d.id, d.data()); });
      const list = Array.from(found.values());
      panel('<h2>দোকান খোঁজা</h2>' + (list.length ? list.map(function (s) {
        const qr = 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=' +
          encodeURIComponent(s.payType + ': ' + s.payNumber);
        return '<div style="background:#fff;color:#06231c;border-radius:16px;padding:20px;max-width:360px;margin:16px auto">' +
          '<h2>' + esc(s.name || 'দোকান') + '</h2><p><b>' + esc(s.payType) + '</b></p>' +
          '<img src="' + qr + '" style="width:240px;height:240px">' +
          '<h3>' + esc(s.payNumber) + '</h3><p>টাকা পাঠানোর আগে নাম ও নম্বর মিলিয়ে নিন</p></div>';
      }).join('') : '<p>এই নম্বর বা নামে দোকান পাওয়া যায়নি।</p>'));
    } catch (e) {
      panel('<p>খুঁজতে সমস্যা: ' + esc(e.code || e.message) + '</p>');
    }
  }

  window.addEventListener('click', function (e) {
    const t = (e.target.textContent || '').trim();
    if (t === 'QR কোড বানান' || t === 'অনলাইনে পাঠান') setTimeout(publish, 3000);
    if (t === 'QR কোড ডিলিট করুন') setTimeout(unpublish, 500);
    if (t !== 'খুঁজুন') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const input = [...document.querySelectorAll('input')]
      .find(function (i) { return i.offsetParent !== null && i.value.trim(); });
    if (input) search(input.value.trim());
  }, true);
})();
