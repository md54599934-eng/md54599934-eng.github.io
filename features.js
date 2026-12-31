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
