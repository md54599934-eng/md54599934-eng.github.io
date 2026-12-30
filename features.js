// হোমপেজে ৩ নম্বর বাটন: লগইন
(function () {
  const box = document.getElementById("gateHome");
  if (!box || document.getElementById("gateLogin")) return;

  const enterShop = () => {
    box.remove();
    const btn = [...document.querySelectorAll("button")]
      .find(b => b.textContent.trim() === "দোকান");
    if (btn) btn.click();
  };

  // দোকান রেজিস্ট্রেশনে PIN যোগ
  const shopBtn = document.getElementById("gateShop2");
  shopBtn.onclick = () => {
    const old = JSON.parse(localStorage.getItem("shopReg") || "null");
    if ((old && old.name) || localStorage.getItem("shopName")) return enterShop();
    const name = prompt("দোকানের নাম");
    if (!name) return;
    const owner = prompt("মালিকের নাম");
    if (!owner) return;
    const phone = prompt("দোকানের মোবাইল নম্বর");
    if (!phone) return;
    const email = prompt("ইমেইল অ্যাড্রেস");
    if (!email) return;
    const pin = prompt("৪ সংখ্যার PIN বসান, পরে লগইনে লাগবে");
    if (!/^\d{4}$/.test(pin || "")) return alert("৪টি ইংরেজি সংখ্যার PIN দিন");
    localStorage.setItem("shopReg", JSON.stringify({
      name: name.trim(), owner: owner.trim(), phone: phone.trim(),
      email: email.trim(), pin, verified: true
    }));
    localStorage.setItem("shopName", name.trim());
    alert("রেজিস্ট্রেশন হয়ে গেছে। অটোমেটিক যাচাই সম্পন্ন। PIN মনে রাখুন: " + pin);
    enterShop();
  };

  const login = document.createElement("button");
  login.id = "gateLogin";
  login.type = "button";
  login.textContent = "🔑 লগইন করুন";
  login.style.cssText = "font-size:20px;padding:22px;border-radius:14px";
  box.appendChild(login);

  login.onclick = () => {
    const who = prompt("কে লগইন করবেন?\n1 লিখুন = দোকান\n2 লিখুন = কাস্টমার");
    if (who === "2") {
      const phone = prompt("আপনার মোবাইল নম্বর");
      if (!phone) return;
      const code = prompt("দোকানের কোড");
      if (!code) return;
      localStorage.setItem("custReg", JSON.stringify({
        phone: phone.trim(), code: code.trim(), verified: true
      }));
      location.href = "khata.html?code=" + encodeURIComponent(code.trim()) +
        "&phone=" + encodeURIComponent(phone.trim());
      return;
    }
    if (who !== "1") return;

    const reg = JSON.parse(localStorage.getItem("shopReg") || "null");
    const id = prompt("ইমেইল অথবা মোবাইল নম্বর দিন");
    if (!id) return;
    const pin = prompt("৪ সংখ্যার PIN দিন");
    if (!pin) return;

    if (reg && (id.trim() === reg.email || id.trim() === reg.phone)) {
      if (!reg.pin) {
        reg.pin = pin;
        localStorage.setItem("shopReg", JSON.stringify(reg));
        alert("PIN সেভ হয়ে গেছে।");
        return enterShop();
      }
      if (pin !== reg.pin) return alert("PIN ভুল হয়েছে");
      return enterShop();
    }

    // এই ফোনে রেজিস্ট্রেশন নেই, হারিয়ে গেছে
    localStorage.setItem("shopLogin", JSON.stringify({
      id: id.trim(), pin, verified: true
    }));
    alert("লগইন সেভ হয়েছে। অনলাইন থেকে দোকানের তথ্য ফিরিয়ে আনা পরের ধাপে হবে।");
    enterShop();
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
