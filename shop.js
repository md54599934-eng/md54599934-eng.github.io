
// ধাপ ৩: রেজিস্ট্রেশন, ছবি, অটো অনলাইন, WhatsApp
(function () {
  const LINK = "https://md54599934-eng.github.io/khata.html";
  const $ = id => document.getElementById(id);
  const esc = s => String(s || "").replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const data = () => JSON.parse(localStorage.getItem("taliKhata") || "{}");
  const reg = () => JSON.parse(localStorage.getItem("shopReg") || "{}");

  const shop = $("page-shop");
  if (!shop || $("onlineBox")) return;

  const box = document.createElement("div");
  box.id = "onlineBox";
  box.className = "card";
  box.innerHTML = `
    <h2>অনলাইন রেজিস্ট্রেশন</h2>
    <div id="shopPhotoView"></div>
    <input id="regPhoto" type="file" accept="image/*">
    <input id="regEmail" type="email" placeholder="ইমেইল অ্যাড্রেস">
    <input id="regPass" type="password" placeholder="পাসওয়ার্ড, কমপক্ষে ৬ অক্ষর">
    <button id="regNew" type="button">নতুন অ্যাকাউন্ট খুলুন</button>
    <button id="regLogin" type="button">লগইন করুন</button>
    <p id="onlineMsg"></p>
    <p id="shopCode"></p>`;
  shop.prepend(box);

  const msg = t => $("onlineMsg").textContent = t;
  const showCode = () => {
    const code = localStorage.getItem("kcode") || "";
    $("shopCode").innerHTML = code ? "দোকানের কোড:<br><b>" + esc(code) + "</b>" : "";
    const photo = localStorage.getItem("shopPhoto") || "";
    $("shopPhotoView").innerHTML = photo
      ? `<img src="${photo}" style="width:110px;height:110px;object-fit:cover;border-radius:50%">` : "";
  };
  showCode();

  $("regPhoto").onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 300;
      c.getContext("2d").drawImage(img, 0, 0, 300, 300);
      localStorage.setItem("shopPhoto", c.toDataURL("image/jpeg", 0.7));
      showCode(); sync(true);
    };
    img.src = URL.createObjectURL(f);
  };

  let fbp;
  const fire = () => fbp || (fbp = (async () => {
    const base = "https://www.gstatic.com/firebasejs/13.4.0/";
    const [A, F, S] = await Promise.all(
      ["app", "auth", "firestore"].map(n => import(base + "firebase-" + n + ".js")));
    const app = A.getApps()[0] || A.initializeApp({
      apiKey: "AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM",
      authDomain: "amar-hisab-91f6c.firebaseapp.com",
      projectId: "amar-hisab-91f6c",
      appId: "1:770808389818:web:445ba196c5354a625ba283"
    });
    const auth = F.getAuth(app);
    await auth.authStateReady();
    return { F, S, auth, db: S.getFirestore(app) };
  })().catch(e => { fbp = null; throw e; }));

  let last = "";
  async function sync(force) {
    try {
      const { S, auth, db } = await fire();
      const u = auth.currentUser;
      if (!u) return;
      if (!u.emailVerified) return msg("ইমেইলে যাচাই লিংক গেছে। Spam দেখুন, লিংকে চাপ দিয়ে আবার লগইন করুন।");
      const d = data(), r = reg();
      const now = JSON.stringify([d.customers || [], r, localStorage.getItem("shopPhoto")]);
      if (!force && now === last) return;
      last = now;
      msg("অনলাইনে পাঠানো হচ্ছে…");
      await S.setDoc(S.doc(db, "shops", u.uid), {
        shop: r.name || "", owner: r.owner || "", phone: r.phone || "",
        email: u.email || "", holidays: r.holidays || [],
        photo: localStorage.getItem("shopPhoto") || ""
      }, { merge: true });
      let n = 0;
      for (const c of d.customers || []) {
        if (!c.phone) continue;
        await S.setDoc(S.doc(db, "shops", u.uid, "khata", c.phone.trim()), {
          name: c.name,
          entries: (c.entries || []).map(x => ({
            type: x.type === "due" ? "baki" : "joma",
            amount: x.amt, note: x.note || "",
            date: new Date(x.t).toLocaleDateString("bn-BD")
          }))
        });
        n++;
      }
      localStorage.setItem("kcode", u.uid);
      showCode();
      msg(n + " জনের হিসাব অটোমেটিক অনলাইনে গেছে।");
    } catch (e) {
      msg("অনলাইনে পাঠানো যায়নি। ইন্টারনেট দেখুন। " + (e.code || ""));
    }
  }

  async function go(isNew) {
    const r = reg();
    if (!r.name) return msg("আগে উপরে দোকান রেজিস্ট্রেশনে দোকানের নাম, মোবাইল নম্বর দিন।");
    const email = $("regEmail").value.trim(), pass = $("regPass").value;
    if (!email || pass.length < 6) return msg("ইমেইল আর কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।");
    msg("অপেক্ষা করুন…");
    try {
      const { F, auth } = await fire();
      const { user } = await (isNew
        ? F.createUserWithEmailAndPassword
        : F.signInWithEmailAndPassword)(auth, email, pass);
      if (!user.emailVerified) {
        if (isNew) await F.sendEmailVerification(user);
        return msg("ইমেইলে যাচাই লিংক যাবে। Spam দেখুন। লিংকে চাপ দিয়ে লগইন করুন।");
      }
      localStorage.setItem("kcode", user.uid);
      showCode();
      sync(true);
    } catch (e) {
      msg("হয়নি। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট দেখুন। " + (e.code || ""));
    }
  }
  $("regNew").onclick = () => go(true);
  $("regLogin").onclick = () => go(false);

  // বাকি নিলে কী মাল, কত টাকা
  window.shopEntry = (id, type) => {
    const note = type === "due" ? (prompt("কী মাল নিল?") || "") : "জমা";
    const amt = parseFloat(prompt(type === "due" ? "কত টাকা বাকি?" : "কত টাকা জমা দিল?"));
    if (!(amt > 0)) return;
    const d = data();
    const c = (d.customers || []).find(x => x.id === id);
    if (!c) return;
    c.entries.push({ type, amt, note, t: Date.now() });
    localStorage.setItem("taliKhata", JSON.stringify(d));
    sync(true).finally(() => location.reload());
  };

  // WhatsApp: কাস্টমার কোড দিয়ে হিসাব দেখবে
  window.waCustomer = id => {
    const code = localStorage.getItem("kcode");
    if (!code) return alert("আগে অনলাইন রেজিস্ট্রেশন / লগইন করুন, তাহলে দোকানের কোড আসবে।");
    const c = (data().customers || []).find(x => x.id === id);
    if (!c) return;
    let p = (c.phone || "").replace(/[০-৯]/g, x => "০১২৩৪৫৬৭৮৯".indexOf(x)).replace(/\D/g, "");
    if (p.length === 8) p = "230" + p;
    if (p.length === 11 && p[0] === "0") p = "88" + p;
    const text = `আসসালামু আলাইকুম ${c.name}, আপনার হিসাব দেখতে ${LINK} লিংকে গিয়ে দোকানের কোড ${code} আর আপনার মোবাইল নম্বর ${c.phone} দিন।`;
    window.open("https://wa.me/" + p + "?text=" + encodeURIComponent(text), "_blank");
  };

  setInterval(() => sync(false), 4000);
  sync(false);
})();
