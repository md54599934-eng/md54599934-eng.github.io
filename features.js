// ===== Part 1: উপরের সারি + থ্রি ডট মেনু =====
window.__menuItems = window.__menuItems || [];
window.addMenu = (id, label, action, shopOnly) => {
  if (!window.__menuItems.find(x => x.id === id))
    window.__menuItems.push({id, label, action, shopOnly});
};
window.isRegistered = () => !!localStorage.getItem("shopName");
window.shopName = () => localStorage.getItem("shopName") || "";

// থ্রি ডট মেনুতে আইটেম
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

// উপরে মাঝখানে কমলা বাটন, ছবির মতো
setInterval(() => {
  const h = document.querySelector("h1");
  if (!h) return;
  const sn = window.shopName();
  if (sn && h.textContent !== sn) h.textContent = sn;
  let btn = document.getElementById("myRegBtn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "myRegBtn";
    btn.onclick = () => {
      if (window.isRegistered()) {
        const t = [...document.querySelectorAll("button")]
          .find(b => b.textContent.trim() === "দোকান");
        if (t) t.click();
      } else if (window.openShopRegister) window.openShopRegister();
    };
    h.after(btn);
  }
  btn.style.cssText =
    "flex:1;margin:0 8px;padding:10px 6px;font-size:16px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:12px;cursor:pointer;line-height:1.3";
  const t = window.isRegistered()
    ? "🏪 " + sn + " - দোকানের খাতা"
    : "🏪 দোকান রেজিস্ট্রেশন করুন";
  if (btn.textContent !== t) btn.textContent = t;
}, 500);
// ===== পরিবারের হিসাব থ্রি ডট মেনুতে =====
addMenu("menuFamily", "👨‍👩‍👧 পরিবারের হিসাব", () => {
  const fam = document.getElementById("famTab") ||
    [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "পরিবার");
  if (fam) { fam.style.display = ""; fam.click(); fam.style.display = "none"; }
});

setInterval(() => {
  document.querySelectorAll("button").forEach(b => {
    if (b.textContent.trim() === "পরিবার")
      b.style.setProperty("display", "none", "important");
  });
}, 400);
