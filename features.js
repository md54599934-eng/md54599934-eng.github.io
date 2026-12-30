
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
// ===== থ্রি ডট মেনু: স্টাফ, PIN, রিপোর্ট =====
addMenu("menuStaff", "স্টাফ ভিউ", () => {
  const staff = sessionStorage.getItem("staffMode") === "1";
  if (!localStorage.getItem("ownerPin") || !localStorage.getItem("staffPin")) {
    const o = prompt("মালিক PIN বসান (৪ সংখ্যা)"); if(!o) return;
    const s = prompt("স্টাফ PIN বসান (৪ সংখ্যা)"); if(!s || s===o){alert("দুই PIN আলাদা হতে হবে");return;}
    localStorage.setItem("ownerPin",o); localStorage.setItem("staffPin",s);
    alert("PIN সেভ হয়েছে, আবার স্টাফ ভিউতে চাপ দাও"); return;
  }
  const pin = prompt(staff ? "মালিক PIN দিন" : "স্টাফ PIN দিন");
  if (pin === null) return;
  if (pin === localStorage.getItem(staff ? "ownerPin" : "staffPin")) {
    sessionStorage.setItem("staffMode", staff ? "0" : "1"); location.reload();
  } else alert("PIN ভুল");
}, true);

addMenu("menuPin", "PIN বদলাও", () => {
  if (sessionStorage.getItem("staffMode")==="1"){alert("স্টাফ মোডে PIN বদলানো যাবে না");return;}
  if (prompt("আগের মালিক PIN দিন") !== (localStorage.getItem("ownerPin")||"")){alert("PIN ভুল");return;}
  const o=prompt("নতুন মালিক PIN (৪ সংখ্যা)"), s=prompt("নতুন স্টাফ PIN (৪ সংখ্যা)");
  if(!o||!s||o===s){alert("দুই PIN আলাদা হতে হবে");return;}
  localStorage.setItem("ownerPin",o); localStorage.setItem("staffPin",s); alert("PIN বদলে গেছে");
}, true);

addMenu("menuShopReport", "দোকান রিপোর্ট", async () => {
  const bn="০১২৩৪৫৬৭৮৯";
  const toNum=s=>parseFloat(s.replace(/[০-৯]/g,d=>bn.indexOf(d)).replace(/,/g,""))||0;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const leaf=t=>[...document.querySelectorAll("*")].filter(el=>el.children.length===0&&el.textContent.trim()===t);
  const rows=[];
  document.body.innerText.split("\n").forEach(line=>{
    const m=line.match(/^(.+?):\s*পাবেন\s*৳?([\d,০-৯]+)/);
    if(m) rows.push({name:m[1].trim(),due:toNum(m[2]),taken:0,paid:0});
  });
  if(!rows.length){alert("আগে দোকান পেজে যান");return;}
  const prog=document.createElement("div");
  prog.style.cssText="position:fixed;inset:0;z-index:10002;background:#0b2018;color:#fff;padding:30px;font-size:19px;text-align:center";
  document.body.appendChild(prog);
  for(let i=0;i<rows.length;i++){
    prog.textContent="রিপোর্ট তৈরি হচ্ছে... "+(i+1)+"/"+rows.length+" ("+rows[i].name+")";
    const khata=leaf("খাতা")[i]; if(!khata) continue;
    khata.click(); await wait(900);
    document.body.innerText.split("\n").forEach(line=>{
      const m=line.match(/^[০-৯\d]{1,2}\/[০-৯\d]{1,2}\/[০-৯\d]{4}\s+(বাকি|জমা)\s*৳?([\d,০-৯]+)/);
      if(m){ if(m[1]==="বাকি") rows[i].taken+=toNum(m[2]); else rows[i].paid+=toNum(m[2]); }
    });
    const back=[...document.querySelectorAll("*")].find(el=>el.children.length===0&&el.textContent.includes("সব কাস্টমার"));
    if(back) back.click(); await wait(600);
  }
  prog.remove();
  rows.sort((a,b)=>b.due-a.due);
  const fmt=n=>"৳"+n.toLocaleString("en-IN");
  const T=rows.reduce((s,r)=>s+r.taken,0),P=rows.reduce((s,r)=>s+r.paid,0),D=rows.reduce((s,r)=>s+r.due,0);
  const d=document.createElement("div");
  d.style.cssText="position:fixed;inset:0;z-index:10000;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
  d.innerHTML="<h2>"+shopName()+" - দোকান রিপোর্ট</h2><p>মোট নিয়েছে: "+fmt(T)+"<br>মোট জমা: "+fmt(P)+"<br>মোট বাকি: "+fmt(D)+"<br>কাস্টমার: "+rows.length+" জন</p><hr>"+
    rows.map((r,i)=>"<p><b>"+(i+1)+". "+r.name+"</b><br>নিয়েছে: "+fmt(r.taken)+" | জমা: "+fmt(r.paid)+" | বাকি: "+fmt(r.due)+"</p>").join("")+
    "<button id='reportClose' style='width:100%;padding:14px;margin-top:20px;border-radius:10px;border:none;background:#5fd3a5;font-size:17px'>বন্ধ করো</button>";
  document.body.appendChild(d);
  d.querySelector("#reportClose").onclick=()=>d.remove();
}, true);
// ===== দোকান পেজ: একটা WhatsApp বাটন =====
setInterval(() => {
  if (!isRegistered()) return;
  const btns = [...document.querySelectorAll("button,a")]
    .filter(el => /কে পাঠান$/.test(el.textContent.trim()));
  if (!btns.length) return;
  btns.forEach(b => b.style.display = "none");
  if (document.getElementById("waOneBtn")) return;
  const btn = document.createElement("button");
  btn.id = "waOneBtn";
  btn.textContent = "WhatsApp এ হিসাব পাঠান";
  btn.style.cssText = "width:100%;padding:13px;margin:8px 0;border:none;border-radius:10px;background:#25D366;color:#fff;font-size:16px;font-weight:bold;cursor:pointer";
  btn.onclick = () => {
    const list = [...document.querySelectorAll("button,a")]
      .filter(el => /কে পাঠান$/.test(el.textContent.trim()));
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10001;background:#0b2018;color:#fff;padding:20px;overflow:auto";
    d.innerHTML = "<h2>কাকে পাঠাবে?</h2>" +
      "<input id='waSearch' placeholder='নাম খুঁজুন' style='width:100%;padding:13px;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box;margin-bottom:12px'>" +
      "<div id='waList'></div>" +
      "<button id='waClose' style='width:100%;padding:14px;margin-top:16px;border:none;border-radius:10px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
    document.body.appendChild(d);
    const box = d.querySelector("#waList");
    list.forEach(b => {
      const name = b.textContent.trim().replace(/ কে পাঠান$/, "");
      const item = document.createElement("button");
      item.textContent = name; item.dataset.name = name;
      item.style.cssText = "display:block;width:100%;text-align:left;padding:13px;margin:6px 0;border:none;border-radius:10px;background:#17402f;color:#fff;font-size:16px;cursor:pointer";
      item.onclick = () => { d.remove(); b.click(); };
      box.appendChild(item);
    });
    d.querySelector("#waSearch").oninput = e => {
      const q = e.target.value.trim();
      [...box.children].forEach(i => i.style.display = i.dataset.name.includes(q) ? "block" : "none");
    };
    d.querySelector("#waClose").onclick = () => d.remove();
  };
  const wrap = btns[0].parentElement;
  wrap.parentElement.insertBefore(btn, wrap);
}, 400);

// ===== থ্রি ডট: পেমেন্ট QR বসান / দেখুন =====
addMenu("menuQrSet", "পেমেন্ট QR বসান", () => {
  const provider = prompt("কোনটা? যেমন বিকাশ / নগদ / রকেট");
  if (!provider) return;
  const number = prompt("নম্বর লেখো") || "";
  const file = document.createElement("input");
  file.type = "file"; file.accept = "image/*";
  file.onchange = () => {
    const r = new FileReader();
    r.onload = async () => {
      try {
        const base = "https://www.gstatic.com/firebasejs/13.4.0/";
        const [A,F,S] = await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
        const appFb = A.getApps()[0] || A.initializeApp({apiKey:"AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM",authDomain:"amar-hisab-91f6c.firebaseapp.com",projectId:"amar-hisab-91f6c",appId:"1:770808389818:web:445ba196c5354a625ba283"});
        const auth = F.getAuth(appFb);
        if (!auth.currentUser)
          await F.signInWithEmailAndPassword(auth, localStorage.getItem("kemail"), localStorage.getItem("kpass"));
        await S.setDoc(S.doc(S.getFirestore(appFb),"shops",auth.currentUser.uid),
          {shop:shopName(), provider, number, paymentQR:r.result}, {merge:true});
        alert("পেমেন্ট QR বসানো হয়েছে");
      } catch(e){ alert("হয়নি: " + (e.code||e.message)); }
    };
    if (file.files[0]) r.readAsDataURL(file.files[0]);
  };
  file.click();
}, true);

addMenu("menuQrShow", "পেমেন্ট QR দেখুন", async () => {
  const reg = JSON.parse(localStorage.getItem("shopRegistered") || "{}");
  if (!reg.code) { alert("আগে দোকান রেজিস্ট্রেশন করো"); return; }
  const url = "https://firestore.googleapis.com/v1/projects/amar-hisab-91f6c/databases/(default)/documents/shops/" +
    encodeURIComponent(reg.code) + "?key=AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM";
  const r = await fetch(url);
  const f = r.ok ? ((await r.json()).fields || {}) : {};
  if (!f.paymentQR) { alert("এই দোকানের QR পাওয়া যায়নি, আগে পেমেন্ট QR বসান"); return; }
  const amount = prompt("কত টাকা নেবে? (খালি রাখলেও চলবে)", "");
  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:#fff;color:#111;z-index:10005;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center";
  ov.innerHTML = "<h2 style='margin:0'>" + (f.shop?.stringValue || shopName()) + "</h2>" +
    (amount ? "<div style='font-size:34px;font-weight:bold'>৳" + amount + "</div>" : "") +
    "<img src='" + f.paymentQR.stringValue + "' style='max-width:88vw;max-height:60vh'>" +
    "<div style='font-size:20px'>" + (f.provider?.stringValue || "") +
    (f.number?.stringValue ? "<br><b>" + f.number.stringValue + "</b>" : "") +
    "<br>QR স্ক্যান করে পেমেন্ট করুন</div>" +
    "<button style='font-size:18px;padding:12px 34px'>বন্ধ করুন</button>";
  ov.querySelector("button").onclick = () => ov.remove();
  document.body.appendChild(ov);
}, true);

// ===== সেটিংসে দোকানের তথ্য =====
setInterval(() => {
  if (!isRegistered()) return;
  const themeH = [...document.querySelectorAll("h2")]
    .find(el => el.textContent.trim() === "থিম" && el.offsetParent);
  if (!themeH || document.getElementById("shopSet3")) return;
  const box = document.createElement("div");
  box.id = "shopSet3";
  box.innerHTML = "<h2>দোকানের তথ্য</h2>";
  const info = () => JSON.parse(localStorage.getItem("shopInfo") || "{}");
  const add = (label, key, q) => {
    const b = document.createElement("button");
    const paint = () => b.textContent = label + (info()[key] ? ": " + info()[key] : " বসাও");
    paint();
    b.onclick = () => {
      const v = prompt(q, info()[key] || "");
      if (v === null) return;
      const o = info(); o[key] = v.trim();
      localStorage.setItem("shopInfo", JSON.stringify(o)); paint();
    };
    box.appendChild(b);
  };
  add("মালিকের নাম","owner","মালিকের নাম লেখো");
  add("দোকানের মোবাইল","mobile","দোকানের মোবাইল নম্বর লেখো");
  add("দোকানের ঠিকানা","address","দোকানের ঠিকানা লেখো");
  themeH.parentElement.appendChild(box);
}, 500);
// ===== স্টাফ মোডে মালিকের জিনিস লুকানো =====
setInterval(() => {
  const staff = sessionStorage.getItem("staffMode") === "1";
  ["menuPin","menuShopReport","menuQrSet"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = staff ? "none" : "block";
  });
  const s = document.getElementById("menuStaff");
  if (s) s.textContent = staff ? "স্টাফ ভিউ বন্ধ" : "স্টাফ ভিউ";
}, 400);

// ===== থ্রি ডট: দোকানের QR খুঁজুন (কাস্টমারের জন্য) =====
addMenu("menuQrFind", "দোকানের QR খুঁজুন", async () => {
  const q = prompt("দোকানের নাম বা মোবাইল নম্বর লেখো");
  if (!q) return;
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:10005;background:#0b2018;color:#fff;padding:20px;overflow:auto";
  d.innerHTML = "<h2>দোকানের QR</h2><div id='qrBox'>খোঁজা হচ্ছে...</div>" +
    "<button id='qrClose' style='width:100%;padding:14px;margin-top:16px;border:none;border-radius:10px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
  document.body.appendChild(d);
  d.querySelector("#qrClose").onclick = () => d.remove();
  const box = d.querySelector("#qrBox");
  try {
    const url = "https://firestore.googleapis.com/v1/projects/amar-hisab-91f6c/databases/(default)/documents/shops?pageSize=100&key=AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM";
    const r = await fetch(url);
    const docs = (await r.json()).documents || [];
    const found = docs.map(doc => {
      const f = doc.fields || {};
      return {
        shop: f.shop?.stringValue || "",
        provider: f.provider?.stringValue || "",
        number: f.number?.stringValue || "",
        mobile: f.mobile?.stringValue || "",
        qr: f.paymentQR?.stringValue || ""
      };
    }).filter(s => s.qr && (s.shop.includes(q.trim()) || s.number.includes(q.trim()) || s.mobile.includes(q.trim())));
    if (!found.length) { box.textContent = "এই নামে বা নম্বরে কোনো দোকানের QR পাওয়া যায়নি। দোকানদারকে আগে পেমেন্ট QR বসাতে বলো।"; return; }
    box.innerHTML = found.map(s =>
      "<div style='background:#fff;color:#111;border-radius:14px;padding:16px;margin:12px 0;text-align:center'>" +
      "<h3 style='margin:0 0 8px'>" + s.shop + "</h3>" +
      "<img src='" + s.qr + "' style='max-width:85vw;max-height:55vh'>" +
      "<p style='font-size:18px'>" + s.provider + (s.number ? "<br><b>" + s.number + "</b>" : "") + "</p>" +
      "<p>QR স্ক্যান করে পেমেন্ট করুন</p></div>"
    ).join("");
  } catch(e) { box.textContent = "খোঁজা যায়নি, ইন্টারনেট দেখো।"; }
});

// ===== কীভাবে কাজ করে =====
setInterval(() => {
  const box = document.getElementById("aboutFull");
  if (!box || document.getElementById("how1")) return;
  const d = document.createElement("div");
  d.id = "how1";
  d.innerHTML =
  "<h3>📖 কোনটা কীভাবে কাজ করবে</h3>" +
  "<p><b>হিসাব লেখা:</b> হোমে আয় / খরচ / সঞ্চয় বাছো, টাকা লেখো, খাত বাছো, যোগ করুন চাপো।</p>" +
  "<p><b>দোকান রেজিস্ট্রেশন:</b> হোম পেজে নিচে 🏪 দোকান রেজিস্ট্রেশন করুন বাটনে চাপো, তথ্য দিয়ে রেজিস্টার করো। হয়ে গেলে ওই বাটনেই দোকানের নাম আসবে।</p>" +
  "<p><b>দোকানের খাতা:</b> দোকানের নামের বাটনে চাপলেই খাতায় যাবে। কাস্টমারের নাম ও মোবাইল দিয়ে নতুন কাস্টমার বানাও, নাম লিখে খুঁজতেও পারবে।</p>" +
  "<p><b>বাকি / জমা:</b> কাস্টমারের খাতা বাটনে চাপো, টাকা ও কী নিল লেখো, তারপর বাকি দিলাম বা টাকা পেলাম।</p>" +
  "<p><b>দোকান রিপোর্ট:</b> দোকান পেজে থেকে ⋮ → দোকান রিপোর্ট। কে কত নিয়েছে, জমা, বাকি আর মোট আসবে।</p>" +
  "<p><b>WhatsApp:</b> WhatsApp এ হিসাব পাঠান বাটনে নাম খুঁজে কাস্টমার বাছো।</p>" +
  "<p><b>পেমেন্ট QR:</b> ⋮ → পেমেন্ট QR বসান দিয়ে নিজের QR বসাও, ⋮ → পেমেন্ট QR দেখুন দিয়ে কাস্টমারকে দেখাও। কাস্টমার ⋮ → দোকানের QR খুঁজুন দিয়ে নাম বা নম্বর লিখে খুঁজতে পারবে।</p>" +
  "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, প্রথমবার মালিক ও স্টাফের আলাদা PIN বসাতে হবে।</p>" +
  "<p><b>ধার-দেনা / মাসিক রিপোর্ট / ওষুধ ও কাজ:</b> সব ⋮ থ্রি ডট মেনুর ভিতরে পাবে।</p>";
  box.appendChild(d);
}, 500);
// ===== লেআউট ঠিক করা =====
setInterval(() => {
  const h = document.querySelector("h1");
  if (!h) return;
  if (h.parentNode) h.parentNode.style.cssText = "";
  h.style.cssText = "display:block;width:100%;text-align:center";
  let btn = document.getElementById("myRegBtn");
  if (btn && btn.previousElementSibling !== h) {
    h.after(btn);
  }
  if (btn) btn.style.cssText =
    "display:block;width:92%;max-width:520px;margin:12px auto;padding:16px;font-size:20px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:14px;cursor:pointer";
}, 500);
