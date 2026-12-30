
// ===== মূল কাঠামো: হোম বাটন + থ্রি ডট মেনু =====
window.__menuItems = window.__menuItems || [];
window.addMenu = (id, label, action, shopOnly) => {
  if (!window.__menuItems.find(x => x.id === id))
    window.__menuItems.push({id, label, action, shopOnly});
};
window.isRegistered = () => !!localStorage.getItem("shopName");
window.shopName = () => localStorage.getItem("shopName") || "";

// থ্রি ডট মেনুতে আইটেম বসানো
setInterval(() => {
  const settings = [...document.querySelectorAll("div,button,a,li")]
    .find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (!settings) return;
  const menu = settings.parentElement;
  window.__menuItems.forEach(it => {
    let el = document.getElementById(it.id);
    if (it.shopOnly && !window.isRegistered()) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement(settings.tagName);
    el.id = it.id;
    el.className = settings.className;
    el.textContent = it.label;
    el.style.cssText = settings.style.cssText + ";cursor:pointer;display:block";
    el.onclick = it.action;
    menu.appendChild(el);
  });
}, 400);

// হোম পেজ: অ্যাপের নাম + রেজিস্ট্রেশন / দোকানের বাটন
setInterval(() => {
  const h = document.querySelector("h1");
  if (!h) return;
  h.style.cssText = "display:block;width:100%;text-align:center";
  if (h.parentNode) h.parentNode.style.cssText =
    "display:flex;flex-direction:column;align-items:center;width:100%";
  // পরিবার ট্যাব লুকানো
  document.querySelectorAll("button").forEach(b => {
    if (b.textContent.trim() === "পরিবার") b.style.display = "none";
  });
  let btn = document.getElementById("myRegBtn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "myRegBtn";
    btn.style.cssText = "display:block;width:92%;margin:12px auto;padding:16px;font-size:20px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:14px;cursor:pointer";
    btn.onclick = () => {
      if (window.isRegistered()) {
        const t = [...document.querySelectorAll("button")]
          .find(b => b.textContent.trim() === "দোকান");
        if (t) t.click();
      } else if (window.openShopRegister) window.openShopRegister();
    };
    h.parentNode.insertBefore(btn, h.nextSibling);
  }
  const t = window.isRegistered()
    ? "🏪 " + window.shopName() + " - দোকানের খাতা"
    : "🏪 দোকান রেজিস্ট্রেশন করুন";
  if (btn.textContent !== t) btn.textContent = t;
}, 500);
// ===== দোকান রেজিস্ট্রেশন =====
window.openShopRegister = () => {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:10006;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
  const inp = (id, ph, type) =>
    "<input id='" + id + "' type='" + (type || "text") + "' placeholder='" + ph +
    "' style='width:100%;padding:13px;margin:6px 0;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box'>";
  d.innerHTML = "<h2>দোকান রেজিস্ট্রেশন</h2>" +
    inp("rgShop", "দোকানের নাম") +
    inp("rgOwner", "মালিকের নাম") +
    inp("rgMobile", "মোবাইল নম্বর", "tel") +
    inp("rgAddress", "দোকানের ঠিকানা") +
    inp("rgEmail", "ইমেইল", "email") +
    inp("rgPass", "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)", "password") +
    inp("rgPass2", "পাসওয়ার্ড আবার লেখো", "password") +
    "<p id='rgStatus'></p>" +
    "<button id='rgSubmit' style='width:100%;padding:15px;margin-top:10px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>রেজিস্টার করুন</button>" +
    "<button id='rgClose' style='width:100%;padding:14px;margin-top:10px;border:none;border-radius:12px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
  document.body.appendChild(d);
  d.querySelector("#rgClose").onclick = () => d.remove();

  d.querySelector("#rgSubmit").onclick = async () => {
    const v = id => d.querySelector("#" + id).value.trim();
    const status = d.querySelector("#rgStatus");
    if (!v("rgShop") || !v("rgEmail") || v("rgPass").length < 6) {
      alert("দোকানের নাম, ইমেইল আর কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দাও"); return;
    }
    if (v("rgPass") !== v("rgPass2")) { alert("দুই পাসওয়ার্ড মিলেনি"); return; }
    status.textContent = "রেজিস্টার হচ্ছে, অপেক্ষা করো...";
    try {
      const base = "https://www.gstatic.com/firebasejs/13.4.0/";
      const [A, F, S] = await Promise.all([
        import(base + "firebase-app.js"),
        import(base + "firebase-auth.js"),
        import(base + "firebase-firestore.js")
      ]);
      const appFb = A.getApps()[0] || A.initializeApp({
        apiKey: "AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM",
        authDomain: "amar-hisab-91f6c.firebaseapp.com",
        projectId: "amar-hisab-91f6c",
        appId: "1:770808389818:web:445ba196c5354a625ba283"
      });
      const auth = F.getAuth(appFb);
      let user;
      try {
        user = (await F.createUserWithEmailAndPassword(auth, v("rgEmail"), v("rgPass"))).user;
      } catch (e) {
        if (e.code !== "auth/email-already-in-use") throw e;
        user = (await F.signInWithEmailAndPassword(auth, v("rgEmail"), v("rgPass"))).user;
      }
      await S.setDoc(S.doc(S.getFirestore(appFb), "shops", user.uid), {
        shop: v("rgShop"), owner: v("rgOwner"), mobile: v("rgMobile"),
        address: v("rgAddress"), email: v("rgEmail"), createdAt: Date.now()
      }, { merge: true });
      localStorage.setItem("shopRegistered", JSON.stringify({shop: v("rgShop"), email: v("rgEmail"), code: user.uid}));
      localStorage.setItem("shopName", v("rgShop"));
      localStorage.setItem("shopInfo", JSON.stringify({owner: v("rgOwner"), mobile: v("rgMobile"), address: v("rgAddress")}));
      localStorage.setItem("kemail", v("rgEmail"));
      localStorage.setItem("kpass", v("rgPass"));
      d.innerHTML = "<h2>হয়ে গেছে!</h2><p><b>" + v("rgShop") + "</b> দোকানের খাতা তৈরি হয়েছে।</p>" +
        "<p>দোকানের কোড: <b>" + user.uid + "</b></p>" +
        "<button id='rgGo' style='width:100%;padding:15px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>দোকানের খাতায় যান</button>";
      d.querySelector("#rgGo").onclick = () => {
        d.remove();
        const t = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "দোকান");
        if (t) t.click();
      };
    } catch (e) {
      status.textContent = "হয়নি: " + (e.code || e.message) + "। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট দেখো।";
    }
  };
};
