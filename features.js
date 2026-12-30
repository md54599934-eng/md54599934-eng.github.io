
// ধাপ ১: দোকান রেজিস্ট্রেশন, নাম অটোমেটিক আসবে
(function () {
  const style = document.createElement("style");
  style.textContent = `
    .shop-head{display:flex;align-items:flex-start;gap:10px;margin:6px 0 12px}
    .shop-name{font-size:26px;font-weight:bold;line-height:1.35;flex:1;word-break:break-word}
    .shop-badge{background:#f59e0b;color:#fff;font-weight:bold;border:none;
      border-radius:14px;padding:16px 12px;font-size:17px;flex:2;cursor:pointer;word-break:break-word}
    .shop-link{display:block;text-align:center;color:#5fd3a5;margin:18px 0 10px}
    .shop-sub{text-align:center;color:#5fd3a5;font-weight:bold;font-size:18px;margin:8px 0 6px;word-break:break-word}
    .shop-holiday{text-align:center;color:#b7d8c8;margin:0 0 18px}
    .reg-box{background:#123528;border-radius:14px;padding:14px;margin:10px 0}
    .reg-box label{display:inline-block;margin:6px 10px 6px 0}
    .reg-box input[type=checkbox]{width:auto;padding:0;margin:0 4px 0 0}
  `;
  document.head.appendChild(style);

  const shop = document.getElementById("page-shop");
  if (!shop) return;
  const old = document.getElementById("shopHead");
  if (old) old.remove();

  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  let reg = {};
  try { reg = JSON.parse(localStorage.getItem("shopReg") || "{}"); } catch (e) {}

  const head = document.createElement("div");
  head.id = "shopHead";
  shop.prepend(head);

  function draw() {
    if (!reg.name) {
      head.innerHTML = `
        <div class="reg-box">
          <h2>দোকান রেজিস্ট্রেশন</h2>
          <input id="regShopName" placeholder="আপনার দোকানের নাম লিখুন">
          <input id="regOwner" placeholder="দোকানদারের নাম">
          <input id="regPhone" type="tel" placeholder="মোবাইল নম্বর">
          <div>সাপ্তাহিক ছুটির দিন:</div>
          <label><input type="checkbox" class="regHoliday" value="শুক্রবার">শুক্রবার</label>
          <label><input type="checkbox" class="regHoliday" value="শনিবার">শনিবার</label>
          <label><input type="checkbox" class="regHoliday" value="রবিবার">রবিবার</label>
          <label><input type="checkbox" class="regHoliday" value="সোমবার">সোমবার</label>
          <label><input type="checkbox" class="regHoliday" value="মঙ্গলবার">মঙ্গলবার</label>
          <label><input type="checkbox" class="regHoliday" value="বুধবার">বুধবার</label>
          <label><input type="checkbox" class="regHoliday" value="বৃহস্পতিবার">বৃহস্পতিবার</label>
          <button id="regSave" type="button">রেজিস্ট্রেশন করুন</button>
        </div>`;

      document.getElementById("regSave").onclick = () => {
        const name = document.getElementById("regShopName").value.trim();
        if (!name) return document.getElementById("regShopName").focus();
        reg = {
          name,
          owner: document.getElementById("regOwner").value.trim(),
          phone: document.getElementById("regPhone").value.trim(),
          holidays: [...document.querySelectorAll(".regHoliday:checked")].map(x => x.value)
        };
        localStorage.setItem("shopReg", JSON.stringify(reg));
        draw();
      };
      return;
    }

    const name = esc(reg.name);
    const holiday = reg.holidays && reg.holidays.length
      ? "ছুটি: " + esc(reg.holidays.join(", ")) : "";

    head.innerHTML = `
      <div class="shop-head">
        <div class="shop-name">${name}</div>
        <button class="shop-badge" type="button">🏪 ${name}</button>
      </div>
      <a class="shop-link" href="#" onclick="return false">টাকা বাঁচানোর সহজ উপায় পড়ুন</a>
      <div class="shop-sub">🏪 ${name}</div>
      <div class="shop-holiday">${holiday}</div>
      <button id="regChange" type="button">দোকানের নাম বদলান</button>`;

    document.getElementById("regChange").onclick = () => {
      if (confirm("আবার রেজিস্ট্রেশন করবে?")) {
        reg = {};
        localStorage.removeItem("shopReg");
        draw();
      }
    };
  }

  draw();
})();
// ধাপ ২: মোট বাকি, কাস্টমার অনলাইন, WhatsApp
(function () {
  const style = document.createElement("style");
  style.textContent = `
    .due-card{text-align:center}
    .due-card .big{font-size:34px}
    .online-dot{color:#5fd3a5;font-weight:bold;margin:10px 0}
    .wa-btn{background:#25d366;color:#062015}
  `;
  document.head.appendChild(style);

  const total = document.getElementById("shopTotal");
  if (!total || document.getElementById("step2Box")) return;

  const card = total.closest(".card");
  if (card) card.classList.add("due-card");

  const box = document.createElement("div");
  box.id = "step2Box";
  box.innerHTML = `
    <div class="online-dot">● কাস্টমার অনলাইন</div>
    <button class="wa-btn" id="waShop" type="button">WhatsApp-এ দোকানের লিংক পাঠান</button>
  `;
  card.after(box);

  document.getElementById("waShop").onclick = () => {
    let reg = {};
    try { reg = JSON.parse(localStorage.getItem("shopReg") || "{}"); } catch (e) {}
    const name = reg.name || "আমার দোকান";
    const msg = encodeURIComponent(
      "আসসালামু আলাইকুম, " + name + " এর স্মার্ট টালি খাতা: " + location.href
    );
    window.open("https://wa.me/?text=" + msg, "_blank");
  };
})();
// ধাপ ৪: হোমপেজে শুধু ২টা রেজিস্ট্রেশন বাটন
(function () {
  const shopReg = JSON.parse(localStorage.getItem("shopReg") || "null");
  const custReg = JSON.parse(localStorage.getItem("custReg") || "null");
  if (shopReg && shopReg.name) return;

  const home = document.getElementById("page-home");
  if (!home || document.getElementById("gateBox")) return;

  document.querySelector("header nav").style.display = "none";
  [...home.children].forEach(e => e.style.display = "none");

  const box = document.createElement("div");
  box.id = "gateBox";
  box.innerHTML = `
    <button id="gateShop" type="button" style="font-size:20px;padding:20px">
      🏪 দোকান রেজিস্ট্রেশন করুন
    </button>
    <button id="gateCust" type="button" style="font-size:20px;padding:20px">
      👤 কাস্টমার রেজিস্ট্রেশন করুন
    </button>
    ${custReg ? `<button id="gateMyKhata" type="button">আমার হিসাব দেখুন</button>` : ""}
  `;
  home.appendChild(box);

  document.getElementById("gateShop").onclick = () => {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById("page-shop").classList.add("active");
    window.scrollTo(0, 0);
  };

  document.getElementById("gateCust").onclick = () => {
    const name = prompt("আপনার নাম");
    if (!name) return;
    const phone = prompt("আপনার মোবাইল নম্বর, দোকানে যে নম্বর দেওয়া আছে");
    if (!phone) return;
    const code = prompt("দোকানের কোড, WhatsApp মেসেজে যেটা পেয়েছেন");
    if (!code) return;
    localStorage.setItem("custReg", JSON.stringify({
      name: name.trim(), phone: phone.trim(), code: code.trim()
    }));
    location.href = "khata.html?code=" + encodeURIComponent(code.trim()) +
      "&phone=" + encodeURIComponent(phone.trim());
  };

  const my = document.getElementById("gateMyKhata");
  if (my) my.onclick = () => {
    location.href = "khata.html?code=" + encodeURIComponent(custReg.code) +
      "&phone=" + encodeURIComponent(custReg.phone);
  };
})();
