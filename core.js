
// সাধারণ জিনিস আর সেভ করা ডাটা
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const getJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const setJ = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const get = k => localStorage.getItem(k) || '';
let data = getJ('taliKhata', {});
data.customers = data.customers || [];
data.removed = data.removed || [];
let reg = getJ('shopReg', null);
let logged = false;
const en = s => String(s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const digits = s => en(s).replace(/\D/g, '');
const val = id => $(id).value.trim();
const staffOn = () => get('staffOn') === '1';
const save = () => { setJ('taliKhata', data); sync(); };
const saveReg = () => { setJ('shopReg', reg); if (reg && reg.name) localStorage.setItem('shopName', reg.name); };
async function hash(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const show = h => { $('app').innerHTML = h; scrollTo(0, 0); };
const btn = (t, f, c) => '<button class="' + (c || '') + '" onclick="' + f + '">' + t + '</button>';
const inp = (id, p, type, v) => type === 'password'
  ? '<div class="pw"><input id="' + id + '" type="password" placeholder="' + p + '"><button type="button" onclick="eye(\'' + id + '\',this)">👁️</button></div>'
  : '<input id="' + id + '" type="' + (type || 'text') + '" placeholder="' + p + '" value="' + esc(v || '') + '">';
function eye(id, b) {
  const i = $(id);
  i.type = i.type === 'password' ? 'text' : 'password';
  b.textContent = i.type === 'password' ? '👁️' : '🙈';
}
function smallImage(file, size, done) {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    const r = Math.min(1, size / Math.max(img.width, img.height));
    c.width = img.width * r; c.height = img.height * r;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    done(c.toDataURL('image/jpeg', 0.75));
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}
