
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
