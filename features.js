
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
