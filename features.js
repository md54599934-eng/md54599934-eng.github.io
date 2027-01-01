
/* পুরনো (২ মাসের বেশি) পুরো শোধ হওয়া হিসাব মোছার বাটন */
(function () {
  function clearOld(id) {
    const c = data.customers.find(x => x.id === id);
    if (!c) return;
    const limit = new Date();
    limit.setMonth(limit.getMonth() - 2);
    const list = (c.entries || []).slice().sort((a, b) => a.t - b.t);
    // পুরনো অংশের যেখানে বাকি শূন্য হয়েছে, সে পর্যন্তই মোছা যাবে
    let balance = 0, cut = 0;
    list.forEach((x, i) => {
      balance += Math.round(x.amt * 100) * (x.type === "due" ? 1 : -1);
      if (balance === 0 && x.t < limit.getTime()) cut = i + 1;
    });
    if (!cut) return alert("মোছার মতো ২ মাসের পুরনো, পুরো শোধ হওয়া হিসাব নেই।");
    if (!confirm(c.name + ": " + cut + "টি পুরনো হিসাব মুছবেন? আর ফেরত আনা যাবে না।")) return;
    c.entries = list.slice(cut);
    save();
  }

  function addButtons() {
    document.querySelectorAll('#custList button[onclick^="wa("]').forEach(w => {
      if (w.nextElementSibling && w.nextElementSibling.classList.contains("clearOld")) return;
      const id = w.getAttribute("onclick").split("'")[1];
      const b = document.createElement("button");
      b.className = "danger clearOld";
      b.textContent = "পুরনো হিসাব মুছুন";
      b.onclick = () => clearOld(id);
      w.after(b);
    });
  }
  new MutationObserver(addButtons).observe(document.getElementById("custList"), { childList: true, subtree: true });
  addButtons();
})();

/* রেজিস্ট্রেশন ও লগইন */
(function () {
  var box, fb;
  var el = function (id) { return document.getElementById(id); };
  var norm = function (s) { return s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); };
  var coll = function (t) { return t === 'shop' ? 'shops' : 'customers'; };
  var nameRef = function (p) { return fb.S.doc(fb.db, 'names', 'n_' + encodeURIComponent(norm(p.type + ':' + (p.shop || p.name)))); };
  var b64 = function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))); };
  var rand = function () { return crypto.getRandomValues(new Uint8Array(32)); };
  var errors = {
    'auth/email-already-in-use': 'এই মেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন।',
    'auth/invalid-email': 'সঠিক মেইল দিন।',
    'auth/invalid-credential': 'মেইল বা পাসওয়ার্ড ভুল।',
    'auth/network-request-failed': 'ইন্টারনেট সংযোগ দেখুন।'
  };
  var phoneNo = function (v) {
    var n = String(v || '').replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }).replace(/[\s\-+()]/g, '');
    if (n.length === 13 && n.indexOf('880') === 0) n = n.slice(2);
    if (n.length === 11 && n.indexOf('230') === 0) n = n.slice(3);
    return /^\d{8,15}$/.test(n) ? n : '';
  };
  var phoneRef = function (p) { return fb.S.doc(fb.db, 'names', 'p_' + p.phone); };
  function taken(p) {
    return fb.S.getDoc(nameRef(p)).then(function (n) {
      if (n.exists()) return 'এই নামে আগেই রেজিস্ট্রেশন করা আছে।';
      return fb.S.getDoc(phoneRef(p)).then(function (d) { return d.exists() ? 'এই ফোন নম্বরে আগেই অ্যাকাউন্ট আছে।' : ''; });
    });
  }
  function msg(t) { var m = el('tk-msg'); if (m) m.textContent = t; }
  function fail(e) { msg(errors[e.code] || 'হয়নি: ' + (e.code || e.message)); }
  function close() { if (box) box.remove(); box = null; }
  function screen(title, html) {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:200;background:#06231c;color:#fff;padding:20px;overflow:auto';
    box.innerHTML = '<h2>' + title + '</h2>' + html + '<p id="tk-msg"></p><button class="ghost" id="tk-back">ফিরে যান</button>';
    document.body.appendChild(box);
    el('tk-back').onclick = close;
  }
  function act(id, work) {
    var b = el(id);
    b.onclick = function () {
      b.disabled = true; msg('অপেক্ষা করুন…');
      fire().then(function (x) { fb = x; return work(); }).catch(fail).then(function () { b.disabled = false; });
    };
  }
  var input = function (id, ph, type) { return '<input id="' + id + '" type="' + (type || 'text') + '" placeholder="' + ph + '">'; };
  var val = function (id) { return el(id).value.trim(); };

  /* এই ফোনে অন্য দোকানের হিসাব থাকলে মিশে যাওয়া আটকায় */
  function otherShop(mail) {
    return data.customers.length && reg && reg.email && reg.email.toLowerCase() !== mail.toLowerCase();
  }

  function register(type) {
    var shop = type === 'shop';
    screen(shop ? 'দোকান রেজিস্ট্রেশন' : 'কাস্টমার রেজিস্ট্রেশন',
      input('tk-name', shop ? 'দোকানের নাম' : 'আপনার নাম') + (shop ? input('tk-owner', 'মালিকের নাম') : '') +
      input('tk-phone', 'মোবাইল নম্বর', 'tel') + input('tk-mail', 'মেইল', 'email') +
      input('tk-pass', 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)', 'password') +
      (shop ? input('tk-pin', '৪ সংখ্যার PIN (স্টাফ ভিউ থেকে ফিরতে লাগে)', 'password') : '') +
      '<label>' + (shop ? 'দোকানের ছবি' : 'আপনার ছবি') + ' (ইচ্ছা হলে)<input id="tk-photo" type="file" accept="image/*"></label>' +
      '<img id="tk-view" alt="" style="display:none;width:110px;height:110px;border-radius:50%">' +
      '<button id="tk-go">রেজিস্ট্রেশন করুন</button>');
    var photo = '';
    el('tk-photo').onchange = function () {
      var f = this.files[0];
      if (!f) return;
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'), side = Math.min(img.width, img.height);
        c.width = c.height = 300;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 300, 300);
        photo = c.toDataURL('image/jpeg', 0.7);
        el('tk-view').src = photo;
        el('tk-view').style.display = 'block';
        URL.revokeObjectURL(img.src);
      };
      img.onerror = function () { msg('ছবিটা খোলা যায়নি। অন্য ছবি দিন।'); };
      img.src = URL.createObjectURL(f);
    };
    act('tk-go', function () {
      var p = { type: type, phone: phoneNo(val('tk-phone')) }, mail = val('tk-mail'), pass = el('tk-pass').value;
      p[shop ? 'shop' : 'name'] = val('tk-name');
      if (photo) p.photo = photo;
      if (shop) { p.owner = val('tk-owner'); p.pin = val('tk-pin'); }
      if (!val('tk-name') || !p.phone || !mail || pass.length < 6 || (shop && (!p.owner || !/^\d{4}$/.test(p.pin))))
        return msg(p.phone ? 'সব ঘর ঠিকভাবে পূরণ করুন।' : 'সঠিক ফোন নম্বর দিতেই হবে।');
      if (shop && otherShop(mail)) return msg('এই ফোনে অন্য দোকানের হিসাব আছে। সেই দোকানে লগইন করুন।');
      return taken(p).then(function (why) {
        if (why) return msg(why);
        return fb.F.createUserWithEmailAndPassword(fb.auth, mail, pass).then(function (r) {
          localStorage.setItem('tk_pending_' + r.user.uid, JSON.stringify(p));
          return fb.F.sendEmailVerification(r.user).catch(function () {}).then(finish);
        });
      });
    });
  }

  function finish() {
    var u = fb.auth.currentUser;
    var get = function (t) { return fb.S.getDoc(fb.S.doc(fb.db, coll(t), u.uid)).then(function (d) { return d.exists() && Object.assign({ type: t }, d.data()); }); };
    return get('shop').then(function (a) { return a || get('customer'); }).then(function (found) {
      if (found) return welcome(found);
      var p = JSON.parse(localStorage.getItem('tk_pending_' + u.uid) || 'null');
      if (!p) return welcome({ type: 'shop', shop: (reg && reg.name) || localStorage.getItem('shopName') || 'আমার দোকান',
        owner: reg && reg.owner, phone: reg && reg.phone });
      return u.reload().then(function () {
        if (!u.emailVerified) return waitForMail();
        return u.getIdToken(true).then(function () { return save_(u, p); });
      });
    });
  }

  /* লিঙ্কে চাপ দেওয়া হলে অ্যাপ নিজেই বুঝে খাতা খোলে */
  function waitForMail() {
    screen('মেইল যাচাই হচ্ছে', '<p>মেইলে পাঠানো লিঙ্কে চাপ দিয়ে এখানে ফিরে আসুন (Spam ফোল্ডারও দেখুন)। বাকিটা নিজে থেকেই হবে।</p>' +
      '<button id="tk-again">লিঙ্ক আবার পাঠান</button>');
    var mine = box, u = fb.auth.currentUser;
    act('tk-again', function () { return fb.F.sendEmailVerification(u).then(function () { msg('পাঠানো হয়েছে।'); }); });
    (function check() {
      setTimeout(function () {
        if (box !== mine) return;
        u.reload().then(function () {
          if (box !== mine) return;
          if (!u.emailVerified) return check();
          msg('যাচাই হয়েছে, খাতা খুলছে…');
          return finish().catch(fail);
        }).catch(check);
      }, 3000);
    })();
  }

  function save_(u, p) {
    return taken(p).then(function (why) {
      if (why) return change(u, p, why);
      var ref = nameRef(p);
      var d = Object.assign({ email: u.email, key: ref.id }, p);
      delete d.type; delete d.pin;
      var batch = fb.S.writeBatch(fb.db);
      batch.set(ref, { uid: u.uid });
      batch.set(phoneRef(p), { uid: u.uid });
      batch.set(fb.S.doc(fb.db, coll(p.type), u.uid), d);
      return batch.commit().then(function () { return welcome(Object.assign(d, { type: p.type, pin: p.pin })); });
    });
  }

  /* যাচাইয়ের মাঝে নাম বা নম্বর অন্য কেউ নিলে বদলানোর সুযোগ */
  function change(u, p, why) {
    var key = p.type === 'shop' ? 'shop' : 'name';
    screen('তথ্য বদলান', input('tk-name', 'নাম') + input('tk-phone', 'মোবাইল নম্বর', 'tel') + '<button id="tk-go">সম্পূর্ণ করুন</button>');
    el('tk-name').value = p[key]; el('tk-phone').value = p.phone; msg(why);
    act('tk-go', function () {
      if (!val('tk-name') || !phoneNo(val('tk-phone'))) return msg('নাম ও সঠিক ফোন নম্বর দিন।');
      p[key] = val('tk-name'); p.phone = phoneNo(val('tk-phone'));
      localStorage.setItem('tk_pending_' + u.uid, JSON.stringify(p));
      return save_(u, p);
    });
  }

  function welcome(d) {
    var u = fb.auth.currentUser;
    if (d.type === 'shop') {
      if (otherShop(u.email)) return msg('এই ফোনে অন্য দোকানের হিসাব আছে।');
      var old = reg && reg.email && reg.email.toLowerCase() === u.email ? reg : {};
      reg = Object.assign({ holidays: [] }, old, { name: d.shop, owner: d.owner || '', phone: d.phone || d.mobile || '',
        email: u.email, pass: 'session', pin: d.pin || old.pin, verified: true });
      setJ('shopReg', reg);
      localStorage.setItem('shopName', reg.name);
      if (d.photo) localStorage.setItem('shopPhoto', d.photo);
      localStorage.setItem('kcode', u.uid);
    }
    var go = function () {
      close();
      if (d.type === 'shop') return enter();
      screen('স্বাগতম', '<p>কাস্টমার অ্যাকাউন্টে লগইন হয়েছে। নিজের বাকি দেখার ব্যবস্থা এখনও যোগ হয়নি।</p>');
    };
    if (d.type !== 'shop' || localStorage.getItem('fpId') || !window.PublicKeyCredential) return go();
    screen('ফিঙ্গারপ্রিন্ট চালু করবেন?', '<button id="tk-on">👆 চালু করুন</button><button id="tk-skip">পরে</button>');
    el('tk-skip').onclick = go;
    el('tk-on').onclick = function () {
      navigator.credentials.create({ publicKey: {
        challenge: rand(), rp: { name: 'স্মার্ট টালি খাতা' },
        user: { id: new TextEncoder().encode(u.uid), name: u.email, displayName: d.shop },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }
      } }).then(function (c) { localStorage.setItem('fpId', b64(c.rawId)); go(); })
        .catch(function () { msg('চালু হয়নি। আবার চেষ্টা করুন বা ফিরে যান।'); });
    };
  }

  function login() {
    screen('লগইন', input('tk-id', 'জিমেইল বা ফোন নম্বর', 'email') + input('tk-pass', 'পাসওয়ার্ড', 'password') +
      '<button id="tk-go">প্রবেশ করুন</button><button id="tk-fp">👆 ফিঙ্গারপ্রিন্ট দিন</button>');
    fire().then(function (x) { fb = x; }).catch(fail);
    act('tk-go', function () {
      var id = val('tk-id'), pass = el('tk-pass').value;
      if (id.indexOf('@') < 0) {
        if (!reg || !phoneNo(id) || phoneNo(reg.phone) !== phoneNo(id)) return msg('এই ফোনে নম্বরটি সেভ নেই। মেইল দিয়ে লগইন করুন।');
        id = reg.email;
      }
      if (!pass) return msg('পাসওয়ার্ড দিন।');
      return fb.F.signInWithEmailAndPassword(fb.auth, id, pass).then(finish);
    });
    el('tk-fp').onclick = function () {
      var cred = localStorage.getItem('fpId');
      if (!cred || !reg || !reg.name) return msg('আগে পাসওয়ার্ড দিয়ে লগইন করে সেটিংস থেকে ফিঙ্গারপ্রিন্ট চালু করুন।');
      navigator.credentials.get({ publicKey: {
        challenge: rand(), userVerification: 'required',
        allowCredentials: [{ type: 'public-key', id: Uint8Array.from(atob(cred), function (c) { return c.charCodeAt(0); }) }]
      } }).then(function () { close(); enter(); }, function () { msg('ফিঙ্গারপ্রিন্ট মেলেনি।'); });
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (el('gLogin')) el('gLogin').textContent = '🔑 লগইন';
  });

  /* পুরোনো বাটন-কোডের আগে চলে */
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#gShop,#gCust,#gLogin');
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (b.id === 'gLogin') login(); else register(b.id === 'gShop' ? 'shop' : 'customer');
  }, true);
})();

/* ব্যাক বাটন: আগে খোলা জানালা বন্ধ হবে, তারপর আগের পাতা */
document.addEventListener('DOMContentLoaded', function () {
  var gate = document.getElementById('gate');
  if (!gate) return;
  var stack = [], current = view();
  function view() {
    if (gate.style.display !== 'none') return 'gate';
    var p = document.querySelector('.page.on');
    return p ? p.id : 'gate';
  }
  function overlays() {
    return [].filter.call(document.body.children, function (x) {
      return x.tagName === 'DIV' && x.style.position === 'fixed' && +x.style.zIndex >= 100 && x.style.display !== 'none';
    });
  }
  function depth() { return (history.state && history.state.tk) || 0; }
  function sync() {
    var now = view();
    if (now !== current) {
      if (now === 'gate') stack = [];
      else if (stack[stack.length - 1] === now) stack.pop();
      else stack.push(current);
      current = now;
    }
    var need = stack.length + overlays().length;
    for (var i = depth() + 1; i <= need; i++) history.pushState({ tk: i }, '');
  }
  document.addEventListener('click', function () { setTimeout(sync, 0); }, true);
  new MutationObserver(sync).observe(document.body, { childList: true });
  new MutationObserver(sync).observe(gate, { attributes: true });
  document.querySelectorAll('.page').forEach(function (p) { new MutationObserver(sync).observe(p, { attributes: true }); });

  window.addEventListener('popstate', function () {
    var open = overlays(), top = open[open.length - 1];
    if (top) {
      var x = top.querySelector('#tk-back, #sNo, #eCancel, .close');
      if (x) x.click();
      else if (top.querySelector('[data-a]')) top.style.display = 'none';
      else top.remove();
    } else if (stack.length) {
      current = stack.pop();
      gate.style.display = current === 'gate' ? '' : 'none';
      if (current !== 'gate') show(current);
    } else if (depth()) history.back();
  });
});

/* লোগো */
(function () {
  const logoSVG = `
  <svg width="52" height="52" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f6e27a"/>
        <stop offset="55%" stop-color="#d4af37"/>
        <stop offset="100%" stop-color="#aa771c"/>
      </linearGradient>
      <linearGradient id="red" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e53935"/>
        <stop offset="100%" stop-color="#8e0e0e"/>
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="92" height="92" rx="22" fill="#111111" stroke="url(#gold)" stroke-width="3"/>
    <path d="M28 18 h42 a6 6 0 0 1 6 6 v52 a6 6 0 0 1 -6 6 H28 z" fill="url(#red)"/>
    <path d="M28 18 v64" stroke="url(#gold)" stroke-width="5"/>
    <path d="M76 24 v52" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
    <text x="52" y="62" text-anchor="middle" font-size="34" font-weight="bold" fill="url(#gold)" font-family="Georgia, serif">ট</text>
  </svg>`;
  function setLogo() {
    if (document.getElementById("luxury-logo")) return;
    const div = document.createElement("div");
    div.id = "luxury-logo";
    div.innerHTML = logoSVG;
    div.style.cssText = "display:inline-flex;align-items:center;margin:8px;filter:drop-shadow(0 8px 18px rgba(212,175,55,.45));";
    (document.querySelector("header") || document.body).prepend(div);
  }
  setLogo();
})();

/* অ্যাপ সম্পর্কে */
(function () {
  function showAbout() {
    const o = document.createElement("div");
    o.style.cssText = "position:fixed;inset:0;z-index:400;background:#000c;overflow:auto;padding:16px";
    o.innerHTML = `<div style="background:#fff;color:#111;border-radius:16px;padding:18px;max-width:540px;margin:auto;line-height:1.7">
<h2>ℹ️ অ্যাপ সম্পর্কে</h2>
<p><b>স্মার্ট টালি খাতা</b> দিয়ে দোকানের কাস্টমারের বাকি আর জমার হিসাব রাখা যায়। হিসাব অনলাইনে পাঠানো যায়, কাস্টমারকে WhatsApp-এ হিসাব আর SMS-এ তাগাদাও পাঠানো যায়।</p>
<h3>🏠 প্রথম পেজ</h3>
<p>🏪 <b>দোকান রেজিস্ট্রেশন:</b> দোকানদার প্রথমবার অ্যাকাউন্ট খুলবেন।</p>
<p>👤 <b>কাস্টমার রেজিস্ট্রেশন:</b> কাস্টমার নিজে অ্যাকাউন্ট খুলতে পারবেন।</p>
<p>🔐 <b>লগইন:</b> অ্যাকাউন্ট থাকলে এখান দিয়ে ঢুকবেন।</p>
<h3>🏪 দোকান রেজিস্ট্রেশন</h3>
<p>দোকানের নাম, মালিকের নাম, মোবাইল নম্বর, মেইল আর কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন। ৪ সংখ্যার PIN মনে রাখুন, স্টাফ ভিউ থেকে ফিরতে লাগে। দোকানের ছবি ইচ্ছা হলে দিতে পারেন।</p>
<h3>👆 লগইন</h3>
<p>জিমেইল বা ফোন নম্বর আর পাসওয়ার্ড দিয়ে প্রবেশ করুন। ফিঙ্গারপ্রিন্ট সেট করা থাকলে <b>ফিঙ্গারপ্রিন্ট দিন</b> বাটনেও ঢোকা যায়।</p>
<h3>⋮ উপরের মেনু</h3>
<p>হিসাব, দোকান, রিপোর্ট, সেটিংস, QR কোড বানান, আমার QR দেখুন, কাস্টমার পেমেন্ট আর অ্যাপ সম্পর্কে।</p>
<h3>📝 হিসাব (মূল পেজ)</h3>
<p>উপরে দোকানের নাম, ছুটির দিন আর দোকানের কোড। <b>অনলাইনে পাঠান</b> চাপ দিলে হিসাব অনলাইনে চলে যায়।</p>
<p><b>কাস্টমার যোগ করুন:</b> নাম আর মোবাইল নম্বর লিখে বাটনে চাপ দিন।</p>
<p><b>নাম খুঁজুন:</b> নাম লিখলেই ওই কাস্টমার চলে আসবে।</p>
<h3>👤 কাস্টমারের কার্ড</h3>
<p>🛒 <b>বাকি নিল:</b> বাজারের নাম আর টাকা লিখুন।</p>
<p>💵 <b>জমা দিল:</b> টাকার পরিমাণ লিখুন, বাকি থেকে কমবে।</p>
<p>📋 <b>হিসাব দেখুন:</b> কবে কী নিয়েছে আর কবে জমা দিয়েছে দেখা যাবে।</p>
<p>⋮ <b>আরও:</b> WhatsApp-এ হিসাব পাঠানো, SMS তাগাদা, পুরনো হিসাব মোছা (ফেরত আসবে না) আর কাস্টমার মোছা।</p>
<h3>📊 রিপোর্ট</h3>
<p>সব কাস্টমারের লিস্ট: কে কত নিয়েছে, কত জমা দিয়েছে, কার কত বাকি।</p>
<h3>⚙️ সেটিংস</h3>
<p>অ্যাপ আর দোকানের সেটিং বদলানো যায়।</p>
<h3>▦ QR কোড</h3>
<p>বিকাশ, নগদ, রকেট বা মার্চেন্ট বেছে QR বানান। <b>আমার QR দেখুন</b> থেকে দেখা বা ডিলিট করা যায়।</p>
<h3>💳 কাস্টমার পেমেন্ট</h3>
<p>দোকানের নাম অথবা ফোন নম্বর লিখে <b>খুঁজুন</b> চাপ দিন।</p>
<button class="close">বন্ধ করুন</button></div>`;
    document.body.appendChild(o);
    o.querySelector(".close").onclick = () => o.remove();
  }
  document.addEventListener("click", function (e) {
    const t = e.target.closest("button");
    if (!t || !t.textContent.includes("অ্যাপ সম্পর্কে") || t.textContent.length > 30) return;
    e.preventDefault();
    e.stopPropagation();
    showAbout();
  }, true);
})();

/* বন্ধুকে শেয়ার: ৩ ডট মেনুর ভিতরে */
(function () {
  const APP_LINK = "https://md54599934-eng.github.io/";
  async function shareApp() {
    const data = { title: "স্মার্ট টালি খাতা", text: "স্মার্ট টালি খাতা অ্যাপটা ব্যবহার করে দেখো, দোকানের বাকি-জমার হিসাব রাখা যায়।\n" + APP_LINK, url: APP_LINK };
    if (navigator.share) {
      try { await navigator.share(data); } catch (e) {}
    } else {
      try { await navigator.clipboard.writeText(data.text); alert("লিংক কপি হয়েছে, বন্ধুকে পাঠিয়ে দিন।"); }
      catch (e) { window.open("https://wa.me/?text=" + encodeURIComponent(data.text), "_blank"); }
    }
  }
  function addShare() {
    const about = document.querySelector('button[data-a="about"]');
    if (!about || document.getElementById("shareFriend")) return;
    const btn = document.createElement("button");
    btn.id = "shareFriend";
    btn.textContent = "👥 বন্ধুকে শেয়ার করুন";
    btn.onclick = shareApp;
    about.after(btn);
  }
  new MutationObserver(addShare).observe(document.body, { childList: true, subtree: true });
  addShare();
})();

/* ⋮ আরও মেনুতে "কাস্টমার মুছুন" */
(function () {
  document.addEventListener('click', function (e) {
    var more = e.target.closest && e.target.closest('#custList button');
    if (!more || !more.textContent.includes('আরও')) return;
    var card = more.closest('.card');
    var name = card.querySelector('h3').textContent, phone = card.querySelector('p').textContent;
    var c = data.customers.find(function (x) { return x.name === name && (x.phone || '') === phone; });
    if (!c) return;
    setTimeout(function () {
      var modal = document.getElementById('mClose');
      if (!modal || modal.parentElement.querySelector('.delCustIn')) return;
      var b = document.createElement('button');
      b.className = 'danger delCustIn';
      b.textContent = 'কাস্টমার মুছুন';
      b.onclick = function () {
        if (!confirm(c.name + ' কাস্টমারকে পুরো মুছবেন? তার সব হিসাবও মুছে যাবে, আর ফেরত আনা যাবে না।')) return;
        data.customers = data.customers.filter(function (x) { return x.id !== c.id; });
        save();
        modal.parentElement.parentElement.remove();
      };
      modal.before(b);
    }, 100);
  }, true);
})();
