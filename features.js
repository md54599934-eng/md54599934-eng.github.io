// ভাসা বাটন প্রথম থেকেই লুকানো, কাটা ছাড়া
(() => {
  const st = document.createElement("style");
  st.textContent =
    "#shopApplyBtn,#shopRegBtn,#shopRegTop,#shopRegForce," +
    "#pinChangeBtn,#debugBtn,#shopSet3," +
    "button[style*='bottom: 90px']," +
    "button[style*='bottom: 80px']," +
    "button[style*='bottom: 16px']" +
    "{display:none!important}";
  document.head.appendChild(st);
})();
// ভাসা বাটন প্রথম থেকেই লুকানো
(() => {
  const st = document.createElement("style");
  st.textContent =
    "#shopApplyBtn,#shopRegBtn,#shopRegTop,#shopRegForce," +
    "#pinChangeBtn,#debugBtn{display:none!important}";
  document.head.appendChild(st);
})();
// সংস্করণ ১.২: নিজের খাত, ধার-দেনা, মাসিক রিপোর্ট, পিন লক
(()=>{
const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
const card=make('div',{id:'total'});card.style.cssText='background:var(--card);border-radius:12px;padding:12px 16px;margin:12px 0';
document.querySelector('h1').after(card);
document.querySelector('#list').previousElementSibling.insertAdjacentHTML('beforebegin',`
<h2>নিজের খাত</h2><input id="newcat" placeholder="খাতের নাম" maxlength="20"><button id="addcat">খাত যোগ করুন</button>
<h2>ধার-দেনা</h2><select id="dtype"><option value="get">আমি পাব</option><option value="give">আমি দেব</option></select>
<input id="dname" placeholder="কার সাথে"><input id="damt" type="number" inputmode="decimal" placeholder="টাকার পরিমাণ"><button id="dadd">ধার লিখুন</button><p id="dsum"></p><ul id="debts"></ul>
<h2>মাসিক রিপোর্ট</h2><input id="month" type="month"><p id="mtext"></p><div id="mchart"></div>`);
document.querySelector('#msg').insertAdjacentHTML('afterend',`<h2>পিন লক</h2><input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="৪ সংখ্যার নতুন পিন">
<button id="setpin">পিন চালু বা বদল করুন</button><button id="nopin">পিন বন্ধ করুন</button><p id="pmsg"></p>`);
const hash=s=>[...'matir'+s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const now=new Date();
$('month').value=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
function render(){
 const all=k=>d.items.filter(x=>x.type==k).reduce((s,x)=>s+x.amt,0);
 const inc=all('in'),out=all('out'),sav=all('save');
 card.replaceChildren(make('h2',{textContent:`হাতে আছে: ${tk(inc-out-sav)}`}),
  ...[['মোট আয়',inc],['মোট খরচ',out],['মোট সঞ্চয়',sav]].map(([n,v])=>make('div',{textContent:`${n}: ${tk(v)}`})));
 card.firstChild.style.margin='0 0 4px';
 d.cats=d.cats||[];d.debts=d.debts||[];
 const sel=$('cat'),old=sel.value;
 sel.replaceChildren(...['খাবার','যাতায়াত','বিল','কেনাকাটা','মায়ের ঔষধ','বাবার ঔষধ','অন্যান্য',...d.cats].map(c=>make('option',{textContent:c,value:c})));
 if(old)sel.value=old;
 $('debts').replaceChildren(...d.debts.map(x=>{const li=make('li');
  li.append(make('span',{textContent:`${x.name}: ${x.type=='get'?'পাব':'দেব'} ${tk(x.amt)}`}),
  make('button',{textContent:'শোধ হয়েছে',onclick:()=>{d.debts=d.debts.filter(y=>y!==x);save();render()}}));return li}));
 const sum=t=>d.debts.filter(x=>x.type==t).reduce((s,x)=>s+x.amt,0);
 $('dsum').textContent=`মোট পাব ${tk(sum('get'))}, মোট দেব ${tk(sum('give'))}`;
 const items=d.items.filter(x=>{const t=new Date(x.t);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')==$('month').value});
 const tot={in:0,out:0,save:0},by={};
 items.forEach(x=>{tot[x.type]+=x.amt;if(x.type=='out')by[x.cat]=(by[x.cat]||0)+x.amt});
 $('mtext').textContent=`আয় ${tk(tot.in)}, খরচ ${tk(tot.out)}, সঞ্চয় ${tk(tot.save)}`;
 const max=Math.max(1,...Object.values(by));
 $('mchart').replaceChildren(...Object.entries(by).sort((a,b)=>b[1]-a[1]).flatMap(([c,v])=>{
  const bar=make('div',{className:'bar'});bar.style.width=v/max*100+'%';return [make('div',{textContent:`${c}: ${tk(v)}`}),bar]}));
}
const base=draw;draw=()=>{base();render()};
$('month').onchange=render;
$('addcat').onclick=()=>{const c=$('newcat').value.trim();if(c&&!d.cats.includes(c)){d.cats.push(c);save();$('newcat').value='';render();$('cat').value=c}};
$('dadd').onclick=()=>{const name=$('dname').value.trim(),amt=+$('damt').value;if(!name||!(amt>0))return $('dname').focus();
 d.debts.push({type:$('dtype').value,name,amt});save();$('dname').value=$('damt').value='';render()};
$('setpin').onclick=()=>{const p=$('pin').value;if(!/^\d{4}$/.test(p))return $('pmsg').textContent='ইংরেজি ৪টি সংখ্যা দিন।';d.pin=hash(p);save();$('pin').value='';$('pmsg').textContent='পিন চালু হয়েছে।'};
$('nopin').onclick=()=>{delete d.pin;save();$('pmsg').textContent='পিন বন্ধ হয়েছে।'};
function lock(){
 if(!d.pin||document.getElementById('lock'))return;
 const box=make('div',{id:'lock'}),input=make('input',{type:'password',inputMode:'numeric',maxLength:4,placeholder:'পিন দিন'});
 box.style.cssText='position:fixed;inset:0;background:var(--bg);z-index:9;padding:30vh 32px 0;text-align:center';
 input.oninput=()=>{if(input.value.length==4){if(hash(input.value)==d.pin){box.remove();document.body.style.overflow=''}else input.value=''}};
 box.append(make('h2',{textContent:'মাটির ব্যাংক লক করা'}),input);document.body.append(box);document.body.style.overflow='hidden';
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)lock()});
render();lock();
})();

// সংস্করণ ১.৩: ⋮ মেনু, সেটিংস ও আলাদা পাতা
(()=>{
const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
const names={home:'হোম',debt:'ধার-দেনা',report:'মাসিক রিপোর্ট',set:'সেটিংস',help:'সাহায্য',about:'অ্যাপ সম্পর্কে'};
const where={'হিসাব লিখুন':'home','সাম্প্রতিক হিসাব':'home','ধার-দেনা':'debt','এ মাসে কোথায় খরচ':'report','মাসিক রিপোর্ট':'report','লক্ষ্য ও বাজেট':'set','নিজের খাত':'set','ব্যাকআপ':'set','পিন লক':'set'};
const views={};for(const k in names)views[k]=make('section',{hidden:k!='home'});
const title=document.querySelector('h1');let cur='home';
[...document.body.children].forEach(el=>{if(el===title||el.tagName=='SCRIPT'||el.id=='lock')return;if(el.tagName=='H2')cur=where[el.textContent]||cur;views[cur].append(el)});
views.set.insertAdjacentHTML('afterbegin','<h2>থিম</h2><select id="theme"><option value="">ফোনের মতো</option><option value="light">হালকা</option><option value="dark">গাঢ়</option></select>');
views.set.insertAdjacentHTML('beforeend','<h2>সব হিসাব মুছুন</h2><button id="wipe">সব মুছে ফেলুন</button>');
views.help.innerHTML='<h2>সাহায্য</h2><p><b>হিসাব লেখা:</b> আয়, খরচ বা সঞ্চয় বাছুন, টাকার পরিমাণ লিখে যোগ করুন চাপুন।</p><p><b>বাজেট ও লক্ষ্য:</b> সেটিংসে লিখুন।</p><p><b>ব্যাকআপ:</b> সেটিংস থেকে লেখাটা কপি করে রাখুন। ফোন বদলালে সেটা পেস্ট করে ফিরিয়ে আনুন।</p>';
views.about.innerHTML='<h2>অ্যাপ সম্পর্কে</h2><p>মাটির ব্যাংক, সংস্করণ ১.৩</p><p>প্রতিদিনের আয়, খরচ ও সঞ্চয়ের হিসাব। আপনার তথ্য আপনার ফোনেই থাকে।</p>';
const head=make('header');head.style.cssText='display:flex;justify-content:space-between;align-items:center;position:relative';
const dots=make('button',{textContent:'⋮',ariaLabel:'মেনু'}),menu=make('nav',{hidden:true});
dots.style.cssText='width:44px;margin:0;font-size:1.6rem;background:none;color:var(--ink)';
menu.style.cssText='position:absolute;right:0;top:48px;width:220px;background:var(--card);border:1px solid var(--leaf);border-radius:10px;padding:6px;z-index:5';
const item=(text,fn)=>{const b=make('button',{textContent:text,onclick:()=>{menu.hidden=true;fn()}});b.style.cssText='background:none;color:var(--ink);text-align:left;font-weight:normal;margin:0';menu.append(b)};
const show=k=>{for(const n in views)views[n].hidden=n!=k;scrollTo(0,0)};
for(const k in names)item(names[k],()=>show(k));
item('বন্ধুকে শেয়ার করুন',()=>{const url=location.origin+location.pathname;if(navigator.share)navigator.share({title:'মাটির ব্যাংক',url}).catch(()=>{});else prompt('লিংকটা কপি করুন',url)});
item('প্রাইভেসি পলিসি',()=>location.href='privacy.html');
dots.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden};
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.hidden=true});
title.before(head);head.append(title,dots,menu);head.after(...Object.values(views));
const theme=()=>{const c={light:['#eef3ee','#fff','#14332b','#a9482f','#1f6b4f'],dark:['#0f221d','#19332b','#e8f1ea','#d9775a','#69c29b']}[d.theme];
 ['bg','card','ink','clay','leaf'].forEach((n,i)=>c?document.documentElement.style.setProperty('--'+n,c[i]):document.documentElement.style.removeProperty('--'+n));
 document.documentElement.style.colorScheme=d.theme||'';$('theme').value=d.theme||''};
$('theme').onchange=()=>{d.theme=$('theme').value;save();theme()};
$('wipe').onclick=()=>{if(!confirm('সব হিসাব চিরতরে মুছে যাবে। আপনি কি নিশ্চিত?'))return;d.items=[];d.debts=[];d.goal=d.budget=0;save();$('goal').value=$('budget').value='';draw()};
theme();
})();
// সংস্করণ ১.৪: ওষুধ ও কাজের রিমাইন্ডার
(()=>{
const nav=document.querySelector('header nav');
const box=document.createElement('section');box.hidden=true;
box.innerHTML='<h2>ওষুধ ও কাজ</h2><input id="tname" placeholder="যেমন: মায়ের প্রেসারের ওষুধ"><input id="ttime" type="time"><button id="tadd">যোগ করুন</button><ul id="tlist"></ul>';
document.querySelector('header').after(box);
const day=()=>new Date().toDateString();
const cal=x=>{const n=new Date(),p=v=>String(v).padStart(2,'0'),s=n.getFullYear()+p(n.getMonth()+1)+p(n.getDate())+'T'+x.time.replace(':','')+'00';
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(x.name)+'&dates='+s+'/'+s+'&recur=RRULE:FREQ%3DDAILY'};
function list(){
 d.tasks=d.tasks||[];$('tlist').replaceChildren(...d.tasks.sort((a,b)=>a.time.localeCompare(b.time)).map(x=>{
  const li=document.createElement('li'),s=document.createElement('span');li.style.flexWrap='wrap';
  s.textContent=(x.done==day()?'✅ ':'')+x.time+' '+x.name;s.style.width='100%';li.append(s);
  const b=(t,f)=>{const e=document.createElement('button');e.textContent=t;e.onclick=f;li.append(e)};
  b('হয়েছে',()=>{x.done=day();save();list()});
  b('অ্যালার্ম',()=>window.open(cal(x),'_blank'));
  b('মুছুন',()=>{d.tasks=d.tasks.filter(y=>y!==x);save();list()});
  return li}));
}
$('tadd').onclick=()=>{const name=$('tname').value.trim(),time=$('ttime').value;if(!name||!time)return $('tname').focus();d.tasks=d.tasks||[];d.tasks.push({name,time});save();$('tname').value=$('ttime').value='';list()};
const m=document.createElement('button');m.textContent='ওষুধ ও কাজ';m.style.cssText='background:none;color:var(--ink);text-align:left;margin:0';
nav.addEventListener('click',e=>{const mine=e.target===m;box.hidden=!mine;if(mine){document.querySelectorAll('body>section').forEach(v=>v.hidden=v!==box);nav.hidden=true;list()}});
nav.prepend(m);
})();
// সংস্করণ ১.৫: ইমেইল অ্যাকাউন্ট
(()=>{
const nav=document.querySelector('header nav');
const box=document.createElement('section');box.hidden=true;
box.innerHTML='<h2>অ্যাকাউন্ট</h2><p id="astat">লোড হচ্ছে…</p><div id="aout"><input id="amail" type="email" placeholder="ইমেইল"><input id="apass" type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"><button id="alogin">লগইন</button><button id="anew">নতুন অ্যাকাউন্ট খুলুন</button><button id="areset">পাসওয়ার্ড ভুলে গেছি</button></div><div id="ain" hidden><button id="abye">লগআউট</button><button id="adel">অ্যাকাউন্ট মুছুন</button></div><p>হিসাবের তথ্য এই ফোনেই থাকে, অ্যাকাউন্টে জমা হয় না।</p>';
document.querySelector('header').after(box);
const m=document.createElement('button');m.textContent='অ্যাকাউন্ট';m.style.cssText='background:none;color:var(--ink);text-align:left;margin:0';
nav.addEventListener('click',e=>{const mine=e.target===m;box.hidden=!mine;if(mine){document.querySelectorAll('body>section').forEach(v=>v.hidden=v!==box);nav.hidden=true}});
nav.prepend(m);
const base='https://www.gstatic.com/firebasejs/13.4.0/';
Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]).then(([A,F])=>{
 const auth=F.getAuth(A.initializeApp({apiKey:'AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM',authDomain:'amar-hisab-91f6c.firebaseapp.com',projectId:'amar-hisab-91f6c',appId:'1:770808389818:web:445ba196c5354a625ba283'}));
 const say=t=>$('astat').textContent=t;
 const fail=e=>say('হয়নি। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট দেখুন। ('+e.code+')');
 F.onAuthStateChanged(auth,u=>{$('aout').hidden=!!u;$('ain').hidden=!u;say(u?'লগইন আছেন: '+u.email:'লগইন করা নেই')});
 const go=fn=>fn(auth,$('amail').value.trim(),$('apass').value).then(()=>$('apass').value='').catch(fail);
 $('alogin').onclick=()=>go(F.signInWithEmailAndPassword);
 $('anew').onclick=()=>go(F.createUserWithEmailAndPassword);
 $('areset').onclick=()=>F.sendPasswordResetEmail(auth,$('amail').value.trim()).then(()=>say('ইমেইল দেখুন (Spam ফোল্ডারও)।')).catch(fail);
 $('abye').onclick=()=>F.signOut(auth);
 $('adel').onclick=()=>{if(confirm('অ্যাকাউন্টটি চিরতরে মুছবেন?'))F.deleteUser(auth.currentUser).catch(e=>e.code=='auth/requires-recent-login'?say('আগে লগআউট করে আবার লগইন করুন, তারপর মুছুন।'):fail(e))};
}).catch(()=>$('astat').textContent='অ্যাকাউন্টের জন্য ইন্টারনেট লাগবে।');
})();
// সংস্করণ ১.৭: ইমেইল যাচাই ছাড়া ঢোকা যাবে না
(()=>{
const base='https://www.gstatic.com/firebasejs/13.4.0/';
Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]).then(([A,F])=>{
 const auth=F.getAuth(A.getApps()[0]);
 F.onAuthStateChanged(auth,async u=>{
  if(!u||u.emailVerified)return;
  if(d.owner==u.email.toLowerCase()&&!d.items.length){delete d.owner;save()}
  await F.sendEmailVerification(u).catch(()=>{});
  await F.signOut(auth);
  $('gmsg').textContent='ইমেইলের যাচাই লিংকে চাপ দিন (Spam দেখুন), তারপর আবার লগইন করুন।';
 });
});
})();
// যোগাযোগ
(()=>{
const b=document.createElement('button');
b.textContent='যোগাযোগ করুন';
b.style.cssText='background:none;color:var(--ink);text-align:left;font-weight:normal;margin:0';
b.onclick=()=>location.href='mailto:md54599934@gmail.com?subject='+encodeURIComponent('মাটির ব্যাংক');
document.querySelector('header nav').append(b);
})();
// লগইন ঐচ্ছিক, পরামর্শের পাতার লিংক
(()=>{
const g=document.getElementById('gin');
if(g)g.parentElement.style.display='none';
const a=document.createElement('a');
a.href='tips.html';a.textContent='টাকা বাঁচানোর সহজ উপায় পড়ুন';
a.style.cssText='display:block;text-align:center;color:var(--leaf);margin:24px 0';
document.body.append(a);
})();
// পিন ঠিক করা ও ভুলে গেলে রিসেট
(()=>{
function fix(){
 const box=document.getElementById('lock');if(!box||box.dataset.ok)return;box.dataset.ok=1;
 const pin=box.querySelector('input'),old=pin.oninput;
 pin.oninput=()=>{pin.value=pin.value.replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));old()};
 box.insertAdjacentHTML('beforeend','<button id="pf">পিন ভুলে গেছি</button><div id="pr" hidden><input id="pm" type="email" placeholder="অ্যাকাউন্টের ইমেইল"><input id="pw" type="password" placeholder="অ্যাকাউন্টের পাসওয়ার্ড"><button id="pgo">পিন মুছে খুলুন</button></div><p id="pe"></p>');
 $('pf').onclick=()=>$('pr').hidden=false;
 $('pgo').onclick=async()=>{
  const mail=$('pm').value.trim().toLowerCase(),say=t=>$('pe').textContent=t;
  if(!d.owner||mail!=d.owner)return say('এই ফোনের অ্যাকাউন্টের ইমেইল দিন।');
  try{const base='https://www.gstatic.com/firebasejs/13.4.0/';
   const [A,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);
   await F.signInWithEmailAndPassword(F.getAuth(A.getApps()[0]),mail,$('pw').value);
   delete d.pin;save();box.remove();document.body.style.overflow='';
  }catch(e){say('হয়নি। পাসওয়ার্ড ও ইন্টারনেট দেখুন।')}
 };
}
new MutationObserver(fix).observe(document.body,{childList:true});fix();
})();
// সংস্করণ ২.১: সবার জন্য পিন রিসেট
(()=>{
const base='https://www.gstatic.com/firebasejs/13.4.0/';
async function fire(){
 const [A,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);
 const auth=F.getAuth(A.getApps()[0]);await auth.authStateReady();return{F,auth};
}
const setOld=$('setpin').onclick;
$('setpin').onclick=async()=>{
 const say=t=>$('pmsg').textContent=t;
 try{const{auth}=await fire();
  if(!auth.currentUser)return say('আগে ⋮ → অ্যাকাউন্টে লগইন করুন, তাহলে পিন ভুলে গেলে রিসেট করতে পারবেন।');
  d.owner=auth.currentUser.email.toLowerCase();save();setOld();
 }catch(e){say('পিন চালু করতে ইন্টারনেট লাগবে।')}
};
function fix(){
 const b=$('pgo');if(!b||b.dataset.v)return;b.dataset.v=1;
 b.onclick=async()=>{
  const mail=$('pm').value.trim().toLowerCase(),say=t=>$('pe').textContent=t;
  say('অপেক্ষা করুন…');
  try{const{F,auth}=await fire();
   const owner=d.owner||auth.currentUser?.email.toLowerCase();
   if(!owner)return say('এই ফোনে কোনো অ্যাকাউন্ট যুক্ত নেই, তাই রিসেট করা যাচ্ছে না।');
   if(mail!=owner)return say('যে ইমেইল দিয়ে পিন চালু করেছিলেন সেটা দিন।');
   await F.signInWithEmailAndPassword(auth,mail,$('pw').value);
   delete d.pin;d.owner=owner;save();document.getElementById('lock').remove();document.body.style.overflow='';
  }catch(e){say('হয়নি। পাসওয়ার্ড ও ইন্টারনেট দেখুন।')}
 };
}
new MutationObserver(fix).observe(document.body,{childList:true});fix();
})();
// সংস্করণ ২.০: পরিবার ও দোকান (টালি খাতা)
(()=>{
const el=(t,text,fn)=>{const e=document.createElement(t);if(text)e.textContent=text;if(fn)e.onclick=fn;return e};
$('pot').style.display='none';
const nav=document.querySelector('header nav'),head=document.querySelector('header');
const tabs=el('div');tabs.style.cssText='display:flex;gap:8px';
const shop=el('section');shop.hidden=true;
shop.innerHTML='<h2 id="stotal"></h2><div id="smain"><input id="sname" placeholder="কাস্টমারের নাম"><input id="sphone" type="tel" placeholder="মোবাইল নম্বর (ঐচ্ছিক)"><button id="sadd">নতুন কাস্টমার</button><input id="sfind" placeholder="নাম খুঁজুন"><ul id="slist"></ul></div><div id="sone" hidden></div>';
let cur=null;
const bal=c=>c.tx.reduce((s,x)=>s+x.a,0);
const status=n=>n>0?'পাবেন '+tk(n):n<0?'অগ্রিম '+tk(-n):'হিসাব শোধ';
function draws(){
 d.shop=d.shop||[];
 $('stotal').textContent='মোট বাকি: '+tk(d.shop.reduce((s,c)=>s+Math.max(0,bal(c)),0));
 $('smain').hidden=!!cur;$('sone').hidden=!cur;
 if(!cur){const q=$('sfind').value.trim();
  $('slist').replaceChildren(...d.shop.filter(c=>c.name.includes(q)).map(c=>{const li=el('li');li.append(el('span',c.name+': '+status(bal(c))),el('button','খাতা',()=>{cur=c;draws()}));return li}));return}
 const amt=el('input');amt.type='number';amt.inputMode='decimal';amt.placeholder='টাকার পরিমাণ';
 const note=el('input');note.placeholder='কী নিল (ঐচ্ছিক)';
 const add=sign=>()=>{const a=+amt.value;if(!(a>0))return amt.focus();cur.tx.push({a:sign*a,note:note.value.trim(),t:Date.now()});save();draws()};
 const list=el('ul');
 cur.tx.slice().reverse().forEach(x=>{const li=el('li');
  li.append(el('span',new Date(x.t).toLocaleDateString('bn-BD')+' '+(x.a>0?'বাকি ':'জমা ')+tk(Math.abs(x.a))+(x.note?' ('+x.note+')':'')),
  el('button','মুছুন',()=>{if(confirm('এই হিসাবটি মুছবেন?')){cur.tx=cur.tx.filter(y=>y!==x);save();draws()}}));list.append(li)});
 $('sone').replaceChildren(el('button','← সব কাস্টমার',()=>{cur=null;draws()}),el('h2',cur.name+': '+status(bal(cur))),amt,note,
  el('button','বাকি দিলাম',add(1)),el('button','টাকা পেলাম',add(-1)));
 if(cur.phone&&bal(cur)>0)$('sone').append(el('button','তাগাদা SMS পাঠান',()=>location.href='sms:'+cur.phone+'?body='+encodeURIComponent('আসসালামু আলাইকুম। আপনার কাছে বাকি '+tk(bal(cur))+'। সুবিধামতো পরিশোধ করবেন।')));
 $('sone').append(list,el('button','কাস্টমার মুছুন',()=>{if(confirm(cur.name+' এর পুরো খাতা মুছবেন?')){d.shop=d.shop.filter(y=>y!==cur);cur=null;save();draws()}}));
}
const paint=s=>{[...tabs.children].forEach((b,i)=>b.style.opacity=(i==1)==s?1:.5)};
tabs.append(el('button','পরিবার',()=>[...nav.children].find(b=>b.textContent=='হোম').click()),
 el('button','দোকান',()=>{document.querySelectorAll('body>section').forEach(v=>v.hidden=v!==shop);shop.hidden=false;cur=null;draws();paint(true)}));
head.after(tabs,shop);paint(false);
nav.addEventListener('click',()=>{shop.hidden=true;paint(false)});
document.body.append(shop);
$('sadd').onclick=()=>{const name=$('sname').value.trim();if(!name)return $('sname').focus();d.shop.push({name,phone:$('sphone').value.trim(),tx:[]});save();$('sname').value=$('sphone').value='';draws()};
$('sfind').oninput=draws;
const w=$('wipe').onclick;$('wipe').onclick=()=>{const old=d.items;w();if(d.items!==old){d.shop=[];save()}};
})();
// নতুন নাম
document.title='আমার হিসাব টালি খাতা';
document.querySelectorAll('h1').forEach(h=>h.textContent='আমার হিসাব টালি খাতা');
// দোকান খাতা অনলাইন
(function(){
const load=s=>new Promise(r=>{const x=document.createElement('script');x.src=s;x.onload=r;document.head.append(x);});
const box=document.createElement('div');
box.innerHTML='<hr><h3>কাস্টমার অনলাইনে হিসাব দেখবে</h3>'+
'<input id="kemail" placeholder="দোকানদারের ইমেইল" style="width:100%;padding:12px;margin:5px 0;box-sizing:border-box">'+
'<input id="kpass" type="password" placeholder="পাসওয়ার্ড" style="width:100%;padding:12px;margin:5px 0;box-sizing:border-box">'+
'<button id="ksync" style="width:100%;padding:12px">অনলাইনে পাঠান</button>'+
'<p id="kmsg"></p>';
document.getElementById('stotal').after(box);
box.querySelector('#ksync').onclick=async()=>{
const msg=box.querySelector('#kmsg');msg.textContent='পাঠানো হচ্ছে...';
try{
if(!window.firebase){
await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
firebase.initializeApp({apiKey:"AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM",
authDomain:"amar-hisab-91f6c.firebaseapp.com",projectId:"amar-hisab-91f6c"});}
const e=box.querySelector('#kemail').value.trim();
const p=box.querySelector('#kpass').value;
try{await firebase.auth().signInWithEmailAndPassword(e,p);}
catch(x){await firebase.auth().createUserWithEmailAndPassword(e,p);}
const uid=firebase.auth().currentUser.uid;
const db=firebase.firestore();let n=0;
for(const c of d.shop){
if(!c.phone)continue;
await db.collection('shops').doc(uid).collection('khata')
.doc(c.phone.trim()).set({name:c.name,entries:(c.tx||[]).map(x=>({
type:x.a>0?'baki':'joma',amount:Math.abs(x.a),
date:new Date(x.t).toLocaleDateString('bn-BD')}))});
n++;}
msg.innerHTML='হয়ে গেছে। '+n+' জন কাস্টমারের হিসাব গেছে।<br>'+
'দোকানের কোড: <b>'+uid+'</b><br>'+
'কাস্টমারকে এই লিংক আর কোডটা দাও:<br>'+
'https://md54599934-eng.github.io/khata.html';
}catch(err){msg.textContent='হয়নি: '+err.message;}
};
})();
// নিজে নিজে অনলাইনে পাঠানো
(function(){
const em=document.getElementById('kemail');
const pw=document.getElementById('kpass');
const btn=document.getElementById('ksync');
if(!em||!pw||!btn)return;
em.value=localStorage.getItem('kemail')||'';
pw.value=localStorage.getItem('kpass')||'';
const saveLogin=()=>{
localStorage.setItem('kemail',em.value.trim());
localStorage.setItem('kpass',pw.value);};
em.oninput=saveLogin;pw.oninput=saveLogin;
let last=JSON.stringify(d.shop),busy=false;
setInterval(()=>{
const now=JSON.stringify(d.shop);
if(now===last||busy)return;
last=now;
if(!em.value.trim()||!pw.value)return;
busy=true;saveLogin();btn.click();
setTimeout(()=>busy=false,4000);
},2000);
})();
// WhatsApp বাটন
(function(){
const btn=document.getElementById('ksync');
if(!btn)return;
const box=document.createElement('div');
box.style.cssText='margin-top:12px';
btn.parentNode.appendChild(box);
const code=()=>{
const m=document.body.innerText.match(/দোকানের কোড:\s*(\S+)/);
return m?m[1]:'MlyMRXmqIqMIUICNOyYE6ycxjr22';};
const list=()=>{
if(Array.isArray(d.shop))return d.shop;
for(const k in d.shop)if(Array.isArray(d.shop[k]))return d.shop[k];
return[];};
let last='';
const draw=()=>{
const cs=list().map(c=>{
const vs=Object.values(c||{});
const ph=String(c.phone||c.mobile||c.number||vs.find(v=>/^[+\d][\d\s-]{7,}$/.test(String(v)))||'').replace(/\D/g,'');
const nm=c.name||vs.find(v=>typeof v==='string'&&!/^\d+$/.test(v))||'';
return{nm,ph};}).filter(x=>x.ph.length>=8);
const key=JSON.stringify(cs);
if(key===last)return;last=key;
box.innerHTML='<b>WhatsApp এ হিসাব পাঠান:</b><br>'+cs.map(x=>{
let p=x.ph;
if(p.length===8)p='230'+p;
if(p.length===11&&p[0]==='0')p='88'+p;
const t=encodeURIComponent('আসসালামু আলাইকুম '+x.nm+', আপনার বাকির হিসাব দেখতে এই লিংকে যান: https://md54599934-eng.github.io/khata.html তারপর কাস্টমার বাটনে চাপ দিয়ে দোকানের কোড '+code()+' আর আপনার মোবাইল নম্বর '+x.ph+' দিন।');
return '<a href="https://wa.me/'+p+'?text='+t+'" target="_blank" style="display:inline-block;margin:4px;padding:8px 14px;background:#25D366;color:#fff;border-radius:8px;text-decoration:none">'+x.nm+' কে পাঠান</a>';}).join('');};
draw();setInterval(draw,2000);
})();
// যার অ্যাপ তার নিজের দোকানের কোড
(function(){
const oldFetch=window.fetch;
window.fetch=async function(...a){
const r=await oldFetch.apply(this,a);
try{
const url=String(a[0]&&a[0].url||a[0]||'');
const m=url.match(/shops\/([A-Za-z0-9]{20,})/);
if(m)localStorage.setItem('kcode',m[1]);
r.clone().text().then(t=>{
const j=t.match(/"localId"\s*:\s*"([^"]+)"/);
if(j)localStorage.setItem('kcode',j[1]);});
}catch(e){}
return r;};
document.addEventListener('click',e=>{
const a=e.target.closest('a[href*="wa.me"]');
if(!a)return;
const my=localStorage.getItem('kcode');
if(!my){e.preventDefault();
alert('আগে একবার অনলাইনে পাঠান বাটনে ক্লিক করুন, তাহলেই আপনার দোকানের কোড তৈরি হয়ে যাবে।');return;}
a.href=a.href.replace('MlyMRXmqIqMIUICNOyYE6ycxjr22',my);
},true);
})();

// ===== Staff View =====
const STAFF_PIN = "1111";
const OWNER_PIN = "9999";
let staffMode = sessionStorage.getItem("staffMode") === "1";

const staffBtn = document.createElement("button");
staffBtn.textContent = staffMode ? "স্টাফ ভিউ চালু" : "স্টাফ ভিউ";
staffBtn.style.cssText = "position:fixed;bottom:90px;right:12px;z-index:99999;background:#0a7a42;color:#fff;border:0;border-radius:24px;padding:10px 16px;font-size:15px;box-shadow:0 2px 8px rgba(0,0,0,.3)";
document.body.appendChild(staffBtn);

staffBtn.onclick = () => {
  if (!staffMode) {
    if (prompt("স্টাফ PIN দাও") === STAFF_PIN) {
      sessionStorage.setItem("staffMode", "1");
      location.reload();
    } else alert("PIN ভুল");
  } else {
    if (prompt("মালিকের PIN দাও") === OWNER_PIN) {
      sessionStorage.removeItem("staffMode");
      location.reload();
    } else alert("PIN ভুল");
  }
};

function applyStaffMode() {
  if (!staffMode) return;
  const hideWords = ["মুছ", "ডিলিট", "সম্পাদনা", "এডিট", "সেভ", "যোগ কর", "আপডেট", "Delete", "Edit", "Save"];
  document.querySelectorAll("button, a").forEach(el => {
    if (el === staffBtn) return;
    if (hideWords.some(w => el.textContent.includes(w))) el.style.display = "none";
  });
  document.querySelectorAll("input, textarea, select").forEach(el => el.disabled = true);
}
applyStaffMode();
new MutationObserver(applyStaffMode).observe(document.body, { childList: true, subtree: true });
// Staff view fix
setInterval(() => {
  document.querySelectorAll("button").forEach(b => {
    if (b.textContent.includes("স্টাফ ভিউ")) b.style.width = "auto";
  });
  document.querySelectorAll("input").forEach(el => {
    if (el.type === "password" || (el.placeholder || "").includes("পিন")) el.disabled = false;
  });
}, 500);
// Staff view fix 2
setInterval(() => {
  if (sessionStorage.getItem("staffMode") !== "1") return;
  const hideWords = ["পাঠান", "বাকি দিলাম", "টাকা পেলাম", "নতুন কাস্টমার"];
  document.querySelectorAll("button, a").forEach(el => {
    if (hideWords.some(w => el.textContent.includes(w))) el.style.display = "none";
  });
  document.querySelectorAll("input, textarea, select").forEach(el => {
    if ((el.placeholder || "").includes("পিন")) return;
    el.disabled = true;
  });
}, 200);
// প্রত্যেক দোকানদারের নিজের PIN
document.addEventListener("click", function(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.id === "pinChangeBtn") {
    e.preventDefault(); e.stopImmediatePropagation();
    const oldPin = prompt("আগের মালিক PIN দিন");
    if (oldPin !== (localStorage.getItem("ownerPin") || "9999")) { alert("PIN ভুল"); return; }
    const newOwner = prompt("নতুন মালিক PIN দিন (৪ সংখ্যা)");
    const newStaff = prompt("নতুন স্টাফ PIN দিন (৪ সংখ্যা)");
    if (!newOwner || !newStaff || newOwner === newStaff) { alert("দুই PIN আলাদা হতে হবে"); return; }
    localStorage.setItem("ownerPin", newOwner);
    localStorage.setItem("staffPin", newStaff);
    alert("PIN বদলে গেছে");
    return;
  }

  if (!btn.textContent.includes("স্টাফ ভিউ")) return;
  e.preventDefault(); e.stopImmediatePropagation();

  if (!localStorage.getItem("ownerPin") || !localStorage.getItem("staffPin")) {
    alert("প্রথমবার নিজের PIN বসান");
    const owner = prompt("মালিক PIN বসান (৪ সংখ্যা, কাউকে বলবেন না)");
    const staff = prompt("স্টাফ PIN বসান (৪ সংখ্যা)");
    if (!owner || !staff || owner === staff) { alert("দুই PIN আলাদা হতে হবে"); return; }
    localStorage.setItem("ownerPin", owner);
    localStorage.setItem("staffPin", staff);
    alert("PIN সেভ হয়েছে। এবার আবার স্টাফ ভিউতে চাপ দিন");
    return;
  }

  if (sessionStorage.getItem("staffMode") === "1") {
    const pin = prompt("মালিক PIN দিন");
    if (pin === localStorage.getItem("ownerPin")) {
      sessionStorage.setItem("staffMode", "0");
      location.reload();
    } else if (pin !== null) alert("PIN ভুল");
  } else {
    const pin = prompt("স্টাফ PIN দিন");
    if (pin === localStorage.getItem("staffPin")) {
      sessionStorage.setItem("staffMode", "1");
      location.reload();
    } else if (pin !== null) alert("PIN ভুল");
  }
}, true);

setInterval(() => {
  const exists = document.getElementById("pinChangeBtn");
  if (sessionStorage.getItem("staffMode") === "1") { if (exists) exists.remove(); return; }
  if (exists) return;
  const b = document.createElement("button");
  b.id = "pinChangeBtn";
  b.textContent = "PIN বদলাও";
  b.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:9999;padding:8px 12px;border-radius:20px;border:1px solid #999;background:#fff;font-size:13px";
  document.body.appendChild(b);
}, 500);
// PIN বদলাও বাটন ছোট করা
setInterval(() => {
  const b = document.getElementById("pinChangeBtn");
  if (b) { b.style.width = "auto"; b.style.right = "auto"; }
}, 300);
// তথ্য পরীক্ষা (পরে মুছে ফেলবো)
setInterval(() => {
  if (document.getElementById("debugBtn")) return;
  const b = document.createElement("button");
  b.id = "debugBtn";
  b.textContent = "তথ্য দেখো";
  b.style.cssText = "position:fixed;right:10px;bottom:60px;z-index:9999;width:auto;padding:8px 12px;border-radius:20px;background:#ffe082;border:1px solid #999;font-size:13px";
  b.onclick = () => {
    let txt = "";
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || "";
      txt += k + " (" + v.length + ")\n" + v.slice(0, 400) + "\n\n";
    }
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:10px;z-index:10000;background:#fff;border:2px solid #333;padding:10px;overflow:auto;white-space:pre-wrap;font-size:11px;word-break:break-all";
    d.textContent = txt || "কিছু পাওয়া যায়নি";
    d.onclick = () => d.remove();
    document.body.appendChild(d);
  };
  document.body.appendChild(b);
}, 500);
// বাটন তিন ডট মেনুর ভিতরে
setInterval(() => {
  const staffBtn = [...document.querySelectorAll("button")].find(b => b.textContent.includes("স্টাফ ভিউ"));
  if (staffBtn) staffBtn.style.display = "none";
  const pinBtn = document.getElementById("pinChangeBtn");
  if (pinBtn) pinBtn.style.display = "none";
  const dbgBtn = document.getElementById("debugBtn");
  if (dbgBtn) dbgBtn.style.display = "none";

  const settings = [...document.querySelectorAll("div, button, a, li")].find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (!settings || document.getElementById("menuStaff")) return;
  const menu = settings.parentElement;

  function addItem(id, label, action) {
    const item = document.createElement(settings.tagName);
    item.id = id;
    item.className = settings.className;
    item.textContent = label;
    item.style.cssText = settings.style.cssText + ";cursor:pointer";
    item.onclick = action;
    menu.appendChild(item);
    return item;
  }

  const staffItem = addItem("menuStaff", sessionStorage.getItem("staffMode") === "1" ? "স্টাফ ভিউ বন্ধ" : "স্টাফ ভিউ", () => {
    const b = [...document.querySelectorAll("button")].find(x => x.textContent.includes("স্টাফ ভিউ"));
    if (b) b.click();
  });
  if (sessionStorage.getItem("staffMode") !== "1") {
    addItem("menuPin", "PIN বদলাও", () => { const b = document.getElementById("pinChangeBtn"); if (b) b.click(); });
    addItem("menuDebug", "তথ্য দেখো", () => { const b = document.getElementById("debugBtn"); if (b) b.click(); });
  }
}, 300);
// মেনু ঠিক করা
setInterval(() => {
  const m = document.getElementById("menuStaff");
  if (m) m.style.display = "block";
  const b = document.getElementById("debugBtn");
  if (b && !b.dataset.fixed2) {
    b.dataset.fixed2 = "1";
    b.onclick = () => {
      let txt = "সেভ করা জিনিসের নাম:\n\n";
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        txt += k + " (" + (localStorage.getItem(k) || "").length + ")\n";
      }
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;inset:10px;z-index:10000;background:#fff;color:#000;border:2px solid #333;padding:15px;overflow:auto;white-space:pre-wrap;font-size:16px";
      d.textContent = txt;
      d.onclick = () => d.remove();
      document.body.appendChild(d);
    };
  }
}, 300);
// দোকান রিপোর্ট পেজ
setInterval(() => {
  if (document.getElementById("menuShopReport")) return;
  const settings = [...document.querySelectorAll("div, button, a, li")].find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (!settings) return;
  const item = document.createElement(settings.tagName);
  item.id = "menuShopReport";
  item.className = settings.className;
  item.textContent = "দোকান রিপোর্ট";
  item.style.cssText = settings.style.cssText + ";cursor:pointer;display:block";
  item.onclick = () => {
    const bn = "০১২৩৪৫৬৭৮৯";
    const toNum = s => parseFloat(s.replace(/[০-৯]/g, d => bn.indexOf(d)).replace(/,/g, "")) || 0;
    const rows = [];
    document.body.innerText.split("\n").forEach(line => {
      const m = line.match(/^(.+?):\s*পাবেন\s*৳?([\d,০-৯]+)/);
      if (m) rows.push({ name: m[1].trim(), amt: toNum(m[2]) });
    });
    if (!rows.length) { alert("আগে দোকান পেজে যান"); return; }
    rows.sort((a, b) => b.amt - a.amt);
    const total = rows.reduce((s, r) => s + r.amt, 0);
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10000;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:17px";
    d.innerHTML = "<h2>দোকান রিপোর্ট</h2>" +
      "<p>মোট বাকি: ৳" + total.toLocaleString("en-IN") + "</p>" +
      "<p>কাস্টমার: " + rows.length + " জন</p><hr>" +
      rows.map((r, i) => "<p>" + (i + 1) + ". " + r.name + ": ৳" + r.amt.toLocaleString("en-IN") + "</p>").join("") +
      "<button id='reportClose' style='width:100%;padding:14px;margin-top:20px;border-radius:10px;border:none;background:#5fd3a5;font-size:17px'>বন্ধ করো</button>";
    document.body.appendChild(d);
    document.getElementById("reportClose").onclick = () => d.remove();
  };
  settings.parentElement.appendChild(item);
}, 300);
// একটা WhatsApp বাটন
setInterval(() => {
  const btns = [...document.querySelectorAll("button, a")].filter(el => /কে পাঠান$/.test(el.textContent.trim()));
  if (!btns.length) return;
  btns.forEach(b => b.style.display = "none");
  if (document.getElementById("waOneBtn")) return;

  const btn = document.createElement("button");
  btn.id = "waOneBtn";
  btn.textContent = "WhatsApp এ হিসাব পাঠান";
  btn.style.cssText = "width:100%;padding:13px;margin:8px 0;border:none;border-radius:10px;background:#25D366;color:#fff;font-size:16px;font-weight:bold;cursor:pointer";

  btn.onclick = () => {
    const list = [...document.querySelectorAll("button, a")].filter(el => /কে পাঠান$/.test(el.textContent.trim()));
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
      item.textContent = name;
      item.dataset.name = name;
      item.style.cssText = "display:block;width:100%;text-align:left;padding:13px;margin:6px 0;border:none;border-radius:10px;background:#17402f;color:#fff;font-size:16px;cursor:pointer";
      item.onclick = () => { d.remove(); b.click(); };
      box.appendChild(item);
    });

    d.querySelector("#waSearch").oninput = e => {
      const q = e.target.value.trim();
      [...box.children].forEach(item => item.style.display = item.dataset.name.includes(q) ? "block" : "none");
    };
    d.querySelector("#waClose").onclick = () => d.remove();
  };

  const wrap = btns[0].parentElement;
  wrap.parentElement.insertBefore(btn, wrap);
}, 300);
// দোকান রিপোর্ট: নিয়েছে + জমা + বাকি
setInterval(() => {
  const menu = document.getElementById("menuShopReport");
  if (!menu || menu.dataset.v2) return;
  menu.dataset.v2 = "1";
  menu.onclick = async () => {
    const bn = "০১২৩৪৫৬৭৮৯";
    const toNum = s => parseFloat(s.replace(/[০-৯]/g, d => bn.indexOf(d)).replace(/,/g, "")) || 0;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const leaf = t => [...document.querySelectorAll("*")].filter(el => el.children.length === 0 && el.textContent.trim() === t);

    const rows = [];
    document.body.innerText.split("\n").forEach(line => {
      const m = line.match(/^(.+?):\s*পাবেন\s*৳?([\d,০-৯]+)/);
      if (m) rows.push({ name: m[1].trim(), due: toNum(m[2]), taken: 0, paid: 0 });
    });
    if (!rows.length) { alert("আগে দোকান পেজে যান"); return; }

    const prog = document.createElement("div");
    prog.style.cssText = "position:fixed;inset:0;z-index:10002;background:#0b2018;color:#fff;padding:30px;font-size:19px;text-align:center";
    document.body.appendChild(prog);

    for (let i = 0; i < rows.length; i++) {
      prog.textContent = "রিপোর্ট তৈরি হচ্ছে... " + (i + 1) + "/" + rows.length + " (" + rows[i].name + ")";
      const khata = leaf("খাতা")[i];
      if (!khata) continue;
      khata.click();
      await wait(900);
      document.body.innerText.split("\n").forEach(line => {
        const m = line.match(/^[০-৯\d]{1,2}\/[০-৯\d]{1,2}\/[০-৯\d]{4}\s+(বাকি|জমা)\s*৳?([\d,০-৯]+)/);
        if (m) { if (m[1] === "বাকি") rows[i].taken += toNum(m[2]); else rows[i].paid += toNum(m[2]); }
      });
      const back = [...document.querySelectorAll("*")].find(el => el.children.length === 0 && el.textContent.includes("সব কাস্টমার"));
      if (back) back.click();
      await wait(600);
    }
    prog.remove();

    rows.sort((a, b) => b.due - a.due);
    const T = rows.reduce((s, r) => s + r.taken, 0);
    const P = rows.reduce((s, r) => s + r.paid, 0);
    const D = rows.reduce((s, r) => s + r.due, 0);
    const fmt = n => "৳" + n.toLocaleString("en-IN");
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10000;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
    d.innerHTML = "<h2>দোকান রিপোর্ট</h2>" +
      "<p>মোট নিয়েছে: " + fmt(T) + "<br>মোট জমা: " + fmt(P) + "<br>মোট বাকি: " + fmt(D) + "<br>কাস্টমার: " + rows.length + " জন</p><hr>" +
      rows.map((r, i) => "<p><b>" + (i + 1) + ". " + r.name + "</b><br>নিয়েছে: " + fmt(r.taken) + " | জমা: " + fmt(r.paid) + " | বাকি: " + fmt(r.due) + "</p>").join("") +
      "<button id='reportClose2' style='width:100%;padding:14px;margin-top:20px;border-radius:10px;border:none;background:#5fd3a5;font-size:17px'>বন্ধ করো</button>";
    document.body.appendChild(d);
    document.getElementById("reportClose2").onclick = () => d.remove();
  };
}, 300);
// দোকানদার আবেদন ফর্ম + সাইনবোর্ড অটো যাচাই
setInterval(() => {
  if (document.getElementById("shopApplyBtn")) return;
  const btn = document.createElement("button");
  btn.id = "shopApplyBtn";
  btn.textContent = "দোকানদার অ্যাকাউন্ট খুলুন";
  btn.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;padding:15px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold;cursor:pointer";
  btn.onclick = () => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10003;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
    const inp = (id, ph, type) => "<input id='" + id + "' type='" + (type || "text") + "' placeholder='" + ph + "' style='width:100%;padding:13px;margin:6px 0;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box'>";
    d.innerHTML = "<h2>দোকানদার অ্যাকাউন্ট</h2>" +
      inp("apShop", "দোকানের নাম (সাইনবোর্ডে যেমন লেখা)") +
      inp("apOwner", "মালিকের নাম") +
      inp("apMobile", "মোবাইল নম্বর", "tel") +
      inp("apAddress", "দোকানের ঠিকানা") +
      inp("apEmail", "ইমেইল", "email") +
      "<p>সাইনবোর্ডের পরিষ্কার ছবি দাও:</p>" +
      "<input id='apPhoto' type='file' accept='image/*' style='width:100%;margin:6px 0;color:#fff'>" +
      "<p id='apStatus'></p>" +
      "<button id='apSubmit' style='width:100%;padding:15px;margin-top:10px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>যাচাই করে অ্যাকাউন্ট খুলুন</button>" +
      "<button id='apClose' style='width:100%;padding:14px;margin-top:10px;border:none;border-radius:12px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
    document.body.appendChild(d);
    d.querySelector("#apClose").onclick = () => d.remove();
    d.querySelector("#apSubmit").onclick = async () => {
      const shop = d.querySelector("#apShop").value.trim();
      const email = d.querySelector("#apEmail").value.trim();
      const photo = d.querySelector("#apPhoto").files[0];
      const status = d.querySelector("#apStatus");
      if (!shop || !email || !photo) { alert("দোকানের নাম, ইমেইল আর সাইনবোর্ডের ছবি অবশ্যই দিতে হবে"); return; }
      status.textContent = "ছবির লেখা পড়া হচ্ছে, একটু অপেক্ষা করো...";
      try {
        if (!window.Tesseract) {
          await new Promise((res, rej) => {
            const s = document.createElement("script");
            s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
            s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
          });
        }
        const { data } = await Tesseract.recognize(photo, "ben+eng");
        const text = data.text.replace(/\s+/g, " ");
        const words = shop.split(/\s+/).filter(w => w.length > 2);
        const matched = words.some(w => text.includes(w));
        if (matched) {
          localStorage.setItem("shopApplication", JSON.stringify({
            shop, email,
            owner: d.querySelector("#apOwner").value.trim(),
            mobile: d.querySelector("#apMobile").value.trim(),
            address: d.querySelector("#apAddress").value.trim(),
            status: "approved"
          }));
          alert("অনুমোদন হয়েছে। এবার এই ইমেইল দিয়ে রেজিস্টার করো: " + email);
          d.remove();
        } else {
          status.textContent = "ছবিতে পড়া গেছে: " + text.slice(0, 120);
          alert("সাইনবোর্ডের লেখার সাথে দোকানের নাম মিলেনি। পরিষ্কার ছবি দাও, নামটা সাইনবোর্ডে যেমন লেখা ঠিক তেমন লেখো।");
        }
      } catch (e) {
        status.textContent = "যাচাই করা যায়নি, ইন্টারনেট চেক করে আবার চেষ্টা করো।";
      }
    };
  };
  document.body.appendChild(btn);
}, 300);
// নম্বর দিয়ে QR বানানো
(() => {
  const FB = {
    apiKey: "AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM",
    projectId: "amar-hisab-91f6c"
  };
  const docUrl = code =>
    "https://firestore.googleapis.com/v1/projects/" + FB.projectId +
    "/databases/(default)/documents/shops/" + encodeURIComponent(code) +
    "?key=" + FB.apiKey;
  const slug = s => s.trim().toLowerCase().replace(/\s+/g, "-");

  const saveShop = async (shop, provider, qr, number) => {
    const code = slug(shop);
    const fields = {
      shop: { stringValue: shop },
      provider: { stringValue: provider },
      paymentQR: { stringValue: qr }
    };
    if (number) fields.number = { stringValue: number };
    const masks = Object.keys(fields).map(k => "&updateMask.fieldPaths=" + k).join("");
    const r = await fetch(docUrl(code) + masks, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields })
    });
    if (r.ok) {
      localStorage.setItem("shopName", shop);
      localStorage.setItem("shopCode", code);
      alert("QR অনলাইনে সেভ হয়েছে");
    } else alert("সেভ হয়নি। Firestore আর Rules ঠিক আছে কিনা দেখো");
  };

  const compress = file => new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 700 / img.width);
      const c = document.createElement("canvas");
      c.width = img.width * scale; c.height = img.height * scale;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.82));
    };
    img.src = URL.createObjectURL(file);
  });

  const makeNumberQr = async (shop, provider, number) => {
    if (!window.QRCode) await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js";
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(box);
    new QRCode(box, { text: provider + " Send Money: " + number, width: 520, height: 520 });
    await new Promise(r => setTimeout(r, 300));
    const qrCanvas = box.querySelector("canvas");
    const c = document.createElement("canvas");
    c.width = 700; c.height = 880;
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 700, 880);
    x.fillStyle = "#111"; x.textAlign = "center";
    x.font = "bold 44px sans-serif";
    x.fillText(shop, 350, 70);
    x.drawImage(qrCanvas, 90, 110, 520, 520);
    x.font = "bold 40px sans-serif";
    x.fillText(provider + " (Send Money)", 350, 710);
    x.font = "bold 56px sans-serif";
    x.fillText(number, 350, 790);
    box.remove();
    return c.toDataURL("image/jpeg", 0.85);
  };

  setInterval(() => {
    const setBtn = document.getElementById("menuQrSet");
    if (!setBtn || !setBtn.dataset.online || setBtn.dataset.numberOpt) return;
    setBtn.dataset.numberOpt = "1";
    setBtn.onclick = () => {
      const choice = prompt("কীভাবে বসাবে?\n1 = QR-এর ছবি আছে (মার্চেন্ট / My QR)\n2 = শুধু নম্বর দিয়ে QR বানাও", "1");
      if (!choice) return;
      const shop = prompt("দোকানের নাম লেখো", localStorage.getItem("shopName") || "");
      if (!shop) return;
      const provider = prompt("কোনটা? bKash / Nagad / Rocket", "bKash");
      if (!provider) return;
      if (choice.trim() === "2") {
        const number = prompt(provider + " নম্বর লেখো (11 সংখ্যা)");
        if (!number) return;
        const num = number.replace(/\D/g, "");
        if (num.length !== 11) { alert("নম্বরটা 11 সংখ্যার হতে হবে"); return; }
        makeNumberQr(shop, provider, num)
          .then(qr => saveShop(shop, provider + " (Send Money)", qr, num))
          .catch(() => alert("QR বানানো যায়নি, ইন্টারনেট দেখো"));
      } else {
        const input = document.createElement("input");
        input.type = "file"; input.accept = "image/*";
        input.onchange = async () => {
          const file = input.files[0];
          if (!file) return;
          saveShop(shop, provider, await compress(file));
        };
        input.click();
      }
    };
  }, 300);
})();
// পেমেন্ট QR মেনু বাটন
setInterval(() => {
  if (document.getElementById("menuQrSet")) return;
  const settings = [...document.querySelectorAll("div, button, a, li")]
    .find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (!settings) return;
  const menu = settings.parentElement;
  const addItem = (id, label, action) => {
    const item = document.createElement(settings.tagName);
    item.id = id;
    item.className = settings.className;
    item.textContent = label;
    item.style.cssText = settings.style.cssText + ";cursor:pointer;display:block";
    item.onclick = action;
    menu.appendChild(item);
    return item;
  };
  const setItem = addItem("menuQrSet", "পেমেন্ট QR বসান", () => {});
  setItem.dataset.online = "1";
  addItem("menuQrShow", "পেমেন্ট QR দেখুন", async () => {
    let code = localStorage.getItem("shopCode");
    if (!code) {
      const shop = prompt("দোকানের নাম লেখো");
      if (!shop) return;
      code = shop.trim().toLowerCase().replace(/\s+/g, "-");
    }
    const url = "https://firestore.googleapis.com/v1/projects/amar-hisab-91f6c/databases/(default)/documents/shops/" +
      encodeURIComponent(code) + "?key=AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM";
    const r = await fetch(url);
    if (!r.ok) { alert("এই দোকানের QR পাওয়া যায়নি, আগে পেমেন্ট QR বসান"); return; }
    const f = (await r.json()).fields || {};
    const amount = prompt("কত টাকা নেবে? (খালি রাখলেও চলবে)", "");
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:#fff;color:#111;z-index:10005;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center";
    ov.innerHTML = "<h2 style='margin:0'>" + (f.shop?.stringValue || "") + "</h2>" +
      (amount ? "<div style='font-size:34px;font-weight:bold'>৳" + amount + "</div>" : "") +
      "<img src='" + f.paymentQR.stringValue + "' style='max-width:88vw;max-height:60vh'>" +
      "<div style='font-size:20px'>" + (f.provider?.stringValue || "") + " QR স্ক্যান করে পেমেন্ট করুন</div>" +
      "<button style='font-size:18px;padding:12px 34px'>বন্ধ করুন</button>";
    ov.querySelector("button").onclick = () => ov.remove();
    document.body.appendChild(ov);
  });
}, 300);
// দোকান রেজিস্ট্রেশন আলাদা পেজ
setInterval(() => {
  const app = JSON.parse(localStorage.getItem("shopApplication") || "null");
  if (!app || app.status !== "approved") return;
  if (localStorage.getItem("shopRegistered")) return;
  if (document.getElementById("shopRegBtn")) return;

  const btn = document.createElement("button");
  btn.id = "shopRegBtn";
  btn.textContent = "দোকান রেজিস্ট্রেশন করুন";
  btn.style.cssText = "position:fixed;left:16px;right:16px;bottom:80px;z-index:10000;padding:15px;border:none;border-radius:12px;background:#ff9800;color:#fff;font-size:17px;font-weight:bold";
  document.body.appendChild(btn);

  btn.onclick = () => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10006;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
    const inp = (id, ph, val, type) =>
      "<input id='" + id + "' type='" + (type || "text") + "' placeholder='" + ph +
      "' value='" + (val || "").replace(/'/g, "") +
      "' style='width:100%;padding:13px;margin:6px 0;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box'>";
    d.innerHTML = "<h2>দোকান রেজিস্ট্রেশন</h2>" +
      inp("rgShop", "দোকানের নাম", app.shop) +
      inp("rgOwner", "মালিকের নাম", app.owner) +
      inp("rgMobile", "মোবাইল নম্বর", app.mobile, "tel") +
      inp("rgAddress", "দোকানের ঠিকানা", app.address) +
      inp("rgEmail", "ইমেইল", app.email, "email") +
      inp("rgPass", "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)", "", "password") +
      inp("rgPass2", "পাসওয়ার্ড আবার লেখো", "", "password") +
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
        localStorage.setItem("shopRegistered", JSON.stringify({ shop: v("rgShop"), email: v("rgEmail"), code: user.uid }));
        localStorage.setItem("shopName", v("rgShop"));
        localStorage.setItem("kemail", v("rgEmail"));
        localStorage.setItem("kpass", v("rgPass"));
        d.innerHTML = "<h2>হয়ে গেছে!</h2><p><b>" + v("rgShop") + "</b> দোকানের খাতা তৈরি হয়েছে।</p>" +
          "<p>দোকানের কোড: <b>" + user.uid + "</b></p>" +
          "<button id='rgGo' style='width:100%;padding:15px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>দোকানের খাতায় যান</button>";
        d.querySelector("#rgGo").onclick = () => {
          d.remove(); btn.remove();
          const t = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "দোকান");
          if (t) t.click();
        };
      } catch (e) {
        status.textContent = "হয়নি: " + e.code + "। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট দেখো।";
      }
    };
  };
}, 500);
// এক ফর্মে যাচাই + দোকান রেজিস্ট্রেশন, উপরে একপাশে ছোট বাটন
setInterval(() => {
  const old1 = document.getElementById("shopApplyBtn");
  const old2 = document.getElementById("shopRegBtn");
  if (old1) old1.style.display = "none";
  if (old2) old2.style.display = "none";
  if (document.getElementById("shopRegTop")) return;
  if (localStorage.getItem("shopRegistered")) return;

  const btn = document.createElement("button");
  btn.id = "shopRegTop";
  btn.textContent = "দোকান রেজিস্ট্রেশন";
  btn.style.cssText = "position:fixed;top:8px;right:52px;z-index:9998;width:auto;padding:5px 10px;margin:0;border:none;border-radius:16px;background:#ff9800;color:#fff;font-size:12px;font-weight:bold";
  document.body.appendChild(btn);

  btn.onclick = () => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10006;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
    const inp = (id, ph, type) =>
      "<input id='" + id + "' type='" + (type || "text") + "' placeholder='" + ph +
      "' style='width:100%;padding:13px;margin:6px 0;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box'>";
    d.innerHTML = "<h2>দোকান রেজিস্ট্রেশন</h2>" +
      inp("rgShop", "দোকানের নাম (সাইনবোর্ডে যেমন লেখা)") +
      inp("rgOwner", "মালিকের নাম") +
      inp("rgMobile", "মোবাইল নম্বর", "tel") +
      inp("rgAddress", "দোকানের ঠিকানা") +
      inp("rgEmail", "ইমেইল", "email") +
      inp("rgPass", "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)", "password") +
      inp("rgPass2", "পাসওয়ার্ড আবার লেখো", "password") +
      "<p>সাইনবোর্ডের পরিষ্কার ছবি দাও:</p>" +
      "<input id='rgPhoto' type='file' accept='image/*' style='width:100%;margin:6px 0;color:#fff'>" +
      "<p id='rgStatus'></p>" +
      "<button id='rgSubmit' style='width:100%;padding:15px;margin-top:10px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>যাচাই করে রেজিস্টার করুন</button>" +
      "<button id='rgClose' style='width:100%;padding:14px;margin-top:10px;border:none;border-radius:12px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
   
    document.body.appendChild(d);
    d.querySelector("#rgClose").onclick = () => d.remove();
    d.querySelector("#rgSubmit").onclick = async () => {
      const v = id => d.querySelector("#" + id).value.trim();
      const photo = d.querySelector("#rgPhoto").files[0];
      const status = d.querySelector("#rgStatus");
      if (!v("rgShop") || !v("rgEmail") || v("rgPass").length < 6 || !photo) {
        alert("দোকানের নাম, ইমেইল, ৬ অক্ষরের পাসওয়ার্ড আর সাইনবোর্ডের ছবি দাও"); return;
      }
      if (v("rgPass") !== v("rgPass2")) { alert("দুই পাসওয়ার্ড মিলেনি"); return; }
      status.textContent = "সাইনবোর্ডের ছবি যাচাই হচ্ছে...";
      try {
        if (!window.Tesseract) await new Promise((res, rej) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
          s.onload = res; s.onerror = rej; document.head.appendChild(s);
        });
        const { data } = await Tesseract.recognize(photo, "ben+eng");
        const text = data.text.replace(/\s+/g, " ");
        const matched = v("rgShop").split(/\s+/).filter(w => w.length > 2).some(w => text.includes(w));
        if (!matched) {
          status.textContent = "ছবিতে পড়া গেছে: " + text.slice(0, 120);
          alert("সাইনবোর্ডের লেখার সাথে দোকানের নাম মিলেনি। পরিষ্কার ছবি দাও।");
          return;
        }
        status.textContent = "যাচাই হয়েছে। রেজিস্টার হচ্ছে...";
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
          address: v("rgAddress"), email: v("rgEmail"), verified: true, createdAt: Date.now()
        }, { merge: true });
        localStorage.setItem("shopRegistered", JSON.stringify({ shop: v("rgShop"), email: v("rgEmail"), code: user.uid }));
        localStorage.setItem("shopName", v("rgShop"));
        localStorage.setItem("kemail", v("rgEmail"));
        localStorage.setItem("kpass", v("rgPass"));
        d.innerHTML = "<h2>হয়ে গেছে!</h2><p><b>" + v("rgShop") + "</b> দোকানের খাতা তৈরি হয়েছে।</p>" +
          "<p>দোকানের কোড: <b>" + user.uid + "</b></p>" +
          "<button id='rgGo' style='width:100%;padding:15px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>দোকানের খাতায় যান</button>";
        d.querySelector("#rgGo").onclick = () => {
          d.remove(); btn.remove();
          const t = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "দোকান");
          if (t) t.click();
        };
      } catch (e) {
        status.textContent = "হয়নি। ইন্টারনেট, ইমেইল ও পাসওয়ার্ড দেখো। (" + (e.code || e.message) + ")";
      }
    };
  };
}, 500);
// রেজিস্ট্রেশন বাটন সবসময় উপরে একপাশে
setInterval(() => {
  let b = document.getElementById("shopRegTop");
  if (b) {
    b.style.cssText = "position:fixed;top:8px;right:52px;z-index:9998;width:auto;padding:5px 10px;margin:0;border:none;border-radius:16px;background:#ff9800;color:#fff;font-size:12px;font-weight:bold;display:block";
    return;
  }
  if (document.getElementById("shopRegForce")) return;
  b = document.createElement("button");
  b.id = "shopRegForce";
  b.textContent = "দোকান রেজিস্ট্রেশন";
  b.style.cssText = "position:fixed;top:8px;right:52px;z-index:9998;width:auto;padding:5px 10px;margin:0;border:none;border-radius:16px;background:#ff9800;color:#fff;font-size:12px;font-weight:bold";
  b.onclick = () => {
    localStorage.removeItem("shopRegistered");
    location.reload();
  };
  document.body.appendChild(b);
}, 500);
// রেজিস্টার করা দোকানদারের আলাদা পেজ
(() => {
  let opened = false;
  setInterval(() => {
    let reg = null;
    try { reg = JSON.parse(localStorage.getItem("shopRegistered") || "null"); } catch (e) {}
    if (!reg || !reg.shop) return;

    const fam = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "পরিবার");
    if (fam) fam.style.display = "none";

    const total = document.getElementById("stotal");
    if (total && !document.getElementById("shopTitle")) {
      const h = document.createElement("h2");
      h.id = "shopTitle";
      h.textContent = "🏪 " + reg.shop;
      h.style.cssText = "text-align:center;margin:6px 0;color:#5fd3a5";
      total.before(h);
    }

    if (!opened) {
      const shopBtn = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "দোকান");
      if (shopBtn) { opened = true; shopBtn.click(); }
    }
  }, 500);
})();
// পিন / পাসওয়ার্ডে চোখ আইকন
setInterval(() => {
  document.querySelectorAll("input").forEach(inp => {
    const ph = inp.placeholder || "";
    const isSecret = inp.type === "password" || ph.includes("পিন") || ph.includes("পাসওয়ার্ড");
    if (!isSecret || inp.dataset.eye) return;
    inp.dataset.eye = "1";
    if (inp.type !== "password") inp.type = "password";

    const eye = document.createElement("button");
    eye.type = "button";
    eye.textContent = "👁️";
    eye.style.cssText = "width:auto;padding:6px 12px;margin:4px 0;border:none;border-radius:16px;background:#17402f;color:#fff;font-size:15px";
    eye.onclick = () => {
      inp.type = inp.type === "password" ? "text" : "password";
      eye.textContent = inp.type === "password" ? "👁️" : "🙈";
      inp.focus();
    };
    inp.after(eye);
  });
}, 500);
// নাম / নম্বর দিয়ে দোকান খুঁজে QR পেমেন্ট
setInterval(() => {
  if (document.getElementById("menuPaySearch")) return;
  const settings = [...document.querySelectorAll("div, button, a, li")]
    .find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (!settings) return;
  const item = document.createElement(settings.tagName);
  item.id = "menuPaySearch";
  item.className = settings.className;
  item.textContent = "দোকানে পেমেন্ট করুন";
  item.style.cssText = settings.style.cssText + ";cursor:pointer;display:block";
  settings.parentElement.appendChild(item);

  item.onclick = () => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:10007;background:#0b2018;color:#fff;padding:20px;overflow:auto;font-size:16px";
    d.innerHTML = "<h2>দোকানে পেমেন্ট করুন</h2>" +
      "<input id='payQ' placeholder='দোকানের নাম বা মোবাইল নম্বর লেখো' style='width:100%;padding:13px;border-radius:10px;border:1px solid #5fd3a5;background:#123528;color:#fff;font-size:16px;box-sizing:border-box'>" +
      "<button id='payGo' style='width:100%;padding:14px;margin-top:10px;border:none;border-radius:12px;background:#25D366;color:#fff;font-size:17px;font-weight:bold'>খুঁজুন</button>" +
      "<div id='payResult' style='margin-top:16px;text-align:center'></div>" +
      "<button id='payClose' style='width:100%;padding:14px;margin-top:16px;border:none;border-radius:12px;background:#5fd3a5;font-size:16px'>বন্ধ করো</button>";
    document.body.appendChild(d);
    d.querySelector("#payClose").onclick = () => d.remove();

    d.querySelector("#payGo").onclick = async () => {
      const q = d.querySelector("#payQ").value.trim().toLowerCase();
      const box = d.querySelector("#payResult");
      if (!q) { alert("দোকানের নাম বা মোবাইল নম্বর লেখো"); return; }
      box.textContent = "খোঁজা হচ্ছে...";
      try {
        const url = "https://firestore.googleapis.com/v1/projects/amar-hisab-91f6c/databases/(default)/documents/shops?pageSize=300&key=AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM";
        const r = await fetch(url);
        const docs = (await r.json()).documents || [];
        const found = docs.map(doc => {
          const f = doc.fields || {};
          const g = k => (f[k] && f[k].stringValue) || "";
          return { shop: g("shop"), mobile: g("mobile"), number: g("number"), provider: g("provider"), qr: g("paymentQR") };
        }).filter(s => s.qr && (
          s.shop.toLowerCase().includes(q) ||
          s.mobile.replace(/\D/g, "").includes(q.replace(/\D/g, "")) && q.replace(/\D/g, "").length >= 6 ||
          s.number.replace(/\D/g, "").includes(q.replace(/\D/g, "")) && q.replace(/\D/g, "").length >= 6
        ));
        if (!found.length) { box.textContent = "এই নামে বা নম্বরে কোনো দোকানের QR পাওয়া যায়নি। দোকানদারকে আগে পেমেন্ট QR বসাতে বলো।"; return; }
        box.innerHTML = found.map(s =>
          "<div style='background:#fff;color:#111;border-radius:14px;padding:16px;margin:12px 0'>" +
          "<h3 style='margin:0 0 8px'>" + s.shop + "</h3>" +
          "<img src='" + s.qr + "' style='max-width:85vw;max-height:55vh'>" +
          "<p style='font-size:18px'>" + s.provider + (s.number ? "<br><b>" + s.number + "</b>" : "") + "</p>" +
          "<p>QR স্ক্যান করে পেমেন্ট করুন</p></div>"
        ).join("");
      } catch (e) {
        box.textContent = "খোঁজা যায়নি, ইন্টারনেট দেখো।";
      }
    };
  };
}, 500);
// কীভাবে কাজ করে ১
setInterval(() => {
  const box = document.getElementById("aboutFull");
  if (!box || document.getElementById("how1")) return;
  const d = document.createElement("div");
  d.id = "how1";
  d.innerHTML =
  "<h3>📖 কোনটা কীভাবে কাজ করবে</h3>" +
  "<p><b>হিসাব লেখা:</b> হোমে আয় / খরচ / সঞ্চয় বাছো, টাকা লেখো, খাত বাছো, যোগ করুন চাপো।</p>" +
  "<p><b>নিজের খাত:</b> সেটিংসে খাতের নাম লিখে খাত যোগ করুন।</p>" +
  "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো। শোধ হলে শোধ হয়েছে চাপো।</p>" +
  "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই আয়, খরচ, সঞ্চয় ও খাতের হিসাব আসবে।</p>" +
  "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দিয়ে যোগ করো, হলে হয়েছে চাপো, অ্যালার্মও বসানো যায়।</p>";
  box.appendChild(d);
}, 500);
// কীভাবে কাজ করে ২
setInterval(() => {
  const box = document.getElementById("aboutFull");
  if (!box || document.getElementById("how2")) return;
  const d = document.createElement("div");
  d.id = "how2";
  d.innerHTML =
  "<p><b>দোকানের খাতা:</b> উপরে দোকান বাটনে যাও, কাস্টমারের নাম ও মোবাইল নম্বর দিয়ে নতুন কাস্টমার বানাও। নাম লিখে খুঁজতেও পারবে।</p>" +
  "<p><b>বাকি / জমা:</b> কাস্টমারের খাতা বাটনে চাপো, টাকার পরিমাণ ও কী নিল লেখো, তারপর বাকি দিলাম বা টাকা পেলাম। পাবেন / অগ্রিম / হিসাব শোধ নিজে নিজে দেখাবে।</p>" +
  "<p><b>দোকান রিপোর্ট:</b> দোকান পেজে থেকে ⋮ → দোকান রিপোর্ট। কে কত নিয়েছে, জমা, বাকি আর মোট আসবে।</p>" +
  "<p><b>তাগাদা SMS:</b> কাস্টমারের নম্বর থাকলে তার খাতায় তাগাদা SMS বাটন আসবে।</p>" +
  "<p><b>WhatsApp:</b> WhatsApp এ হিসাব পাঠান বাটনে নাম খুঁজে কাস্টমার বাছো, লিংক ও দোকানের কোডসহ মেসেজ যাবে।</p>" +
  "<p><b>কাস্টমার নিজে দেখবে:</b> লিংকে গিয়ে দোকানের কোড আর নিজের মোবাইল নম্বর দিলেই নিজের বাকি দেখতে পাবে।</p>";
  box.appendChild(d);
}, 500);
// পেমেন্ট QR দেখুন বন্ধ
setInterval(() => {
  const b = document.getElementById("menuQrShow");
  if (b) b.style.display = "none";
}, 300);
// রেজিস্ট্রেশন মেনুতে, সেটিংসে নতুন ফিচার
setInterval(() => {
  ["shopRegTop", "shopRegForce"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.style.display = "none";
  });
  const settings = [...document.querySelectorAll("div, button, a, li")]
    .find(el => el.textContent.trim() === "সেটিংস" && el.children.length === 0);
  if (settings && !document.getElementById("menuReg")) {
    const item = document.createElement(settings.tagName);
    item.id = "menuReg";
    item.className = settings.className;
    item.textContent = "দোকান রেজিস্ট্রেশন";
    item.style.cssText = settings.style.cssText + ";cursor:pointer;display:block";
    item.onclick = () => {
      const b = document.getElementById("shopRegTop") || document.getElementById("shopRegForce");
      if (b) b.click();
    };
    settings.parentElement.appendChild(item);
  }
  const box = document.getElementById("shopSettings");
  if (!box) return;
  [...box.querySelectorAll("button")].forEach(b => {
    if (["দোকান রেজিস্ট্রেশন", "পেমেন্ট QR বসান", "দোকান রিপোর্ট", "স্টাফ ভিউ"].includes(b.textContent.trim()))
      b.style.display = "none";
  });
  if (document.getElementById("setExtra")) return;
  const extra = document.createElement("div");
  extra.id = "setExtra";
  const add = (label, fn) => {
    const b = document.createElement("button");
    b.textContent = label; b.onclick = fn; extra.appendChild(b);
  };
  add("দোকানের নাম বদলাও", () => {
    const name = prompt("দোকানের নতুন নাম লেখো", localStorage.getItem("shopName") || "");
    if (!name) return;
    localStorage.setItem("shopName", name);
    const reg = JSON.parse(localStorage.getItem("shopRegistered") || "null");
    if (reg) { reg.shop = name; localStorage.setItem("shopRegistered", JSON.stringify(reg)); }
    alert("নাম বদলে গেছে: " + name);
    location.reload();
  });
  add("দোকানের কোড দেখুন", () => {
    const reg = JSON.parse(localStorage.getItem("shopRegistered") || "null");
    const code = (reg && reg.code) || localStorage.getItem("kcode") || "";
    if (code) prompt("দোকানের কোড (কপি করে রাখো)", code);
    else alert("আগে দোকান রেজিস্ট্রেশন করো");
  });
  add("কাস্টমারের লিংক কপি করুন", () =>
    prompt("এই লিংকটা কাস্টমারকে দাও", "https://md54599934-eng.github.io/khata.html"));
  add("এখনই অনলাইনে পাঠান", () => {
    const b = document.getElementById("ksync");
    if (b) b.click(); else alert("আগে দোকান পেজে যাও");
  });
  box.appendChild(extra);
}, 500);
// একই ফোন নম্বরে দুই দোকান নয়
document.addEventListener("click", async e => {
  const btn = e.target.closest("#rgSubmit");
  if (!btn || btn.dataset.checked) return;
  e.preventDefault(); e.stopPropagation();
  const mobile = document.getElementById("rgMobile").value.replace(/\D/g, "").slice(-11);
  const email = document.getElementById("rgEmail").value.trim().toLowerCase();
  if (mobile.length < 11) { btn.dataset.checked = "1"; btn.click(); return; }
  btn.textContent = "নম্বর যাচাই হচ্ছে...";
  try {
    const url = "https://firestore.googleapis.com/v1/projects/amar-hisab-91f6c/databases/(default)/documents/shops?pageSize=300&key=AIzaSyD5o_mrVIHwbkqLoqOpYAk42EnaB5IFLxM";
    const docs = (await (await fetch(url)).json()).documents || [];
    const dup = docs.some(doc => {
      const f = doc.fields || {}, g = k => (f[k] && f[k].stringValue) || "";
      return g("email").toLowerCase() !== email &&
        g("mobile").replace(/\D/g, "").slice(-11) === mobile;
    });
    if (dup) {
      btn.textContent = "যাচাই করে রেজিস্টার করুন";
      alert("এই মোবাইল নম্বরে আগেই একটা দোকান খোলা আছে। অন্য নম্বর দাও।");
      return;
    }
  } catch (err) {}
  btn.dataset.checked = "1"; btn.click();
}, true);
// ভাগ ১ মেনু ও সেটিংস
setInterval(() => {
  ["shopRegTop","shopRegForce"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.style.display = "none";
  });
  document.querySelectorAll("header nav *").forEach(el => {
    if (!el.children.length && el.textContent.trim() === "PIN বদলাও")
      el.style.display = "none";
  });
  const s = [...document.querySelectorAll("div,button,a,li")]
    .find(el => el.textContent.trim() === "সেটিংস" && !el.children.length);
  if (s && !document.getElementById("menuReg")) {
    const i = document.createElement(s.tagName);
    i.id = "menuReg"; i.className = s.className;
    i.textContent = "দোকান রেজিস্ট্রেশন";
    i.style.cssText = s.style.cssText + ";cursor:pointer;display:block";
    i.onclick = () => {
      const b = document.getElementById("shopRegTop") || document.getElementById("shopRegForce");
      if (b) b.click();
    };
    s.parentElement.appendChild(i);
  }
}, 500);
// ভাগ ২ রেজিস্ট্রেশনের পর খাতা
(() => {
  let was = !!localStorage.getItem("shopRegistered");
  setInterval(() => {
    const now = !!localStorage.getItem("shopRegistered");
    if (now && !was) {
      const b = [...document.querySelectorAll("button")]
        .find(x => x.textContent.trim() === "দোকান");
      if (b) b.click();
    }
    was = now;
    let name = localStorage.getItem("shopName") || "";
    try {
      const r = JSON.parse(localStorage.getItem("shopRegistered") || "null");
      if (r && r.shop) name = r.shop;
    } catch (e) {}
    const total = document.getElementById("stotal");
    if (!name || !total) return;
    let h = document.getElementById("shopTitle2");
    if (!h) {
      h = document.createElement("h2");
      h.id = "shopTitle2";
      h.style.cssText = "text-align:center;margin:6px 0;color:#5fd3a5";
      total.before(h);
    }
    h.textContent = "🏪 " + name;
  }, 500);
})();
// ভাগ ৩ অ্যাপ সম্পর্কে বিস্তারিত
setInterval(() => {
  const box = document.getElementById("aboutFull");
  if (!box || document.getElementById("howAll")) return;
  const d = document.createElement("div");
  d.id = "howAll";
  d.innerHTML =
  "<h3>📖 কোন ফিচার কীভাবে ব্যবহার করবে</h3>" +
  "<p><b>পরিবারের হিসাব:</b> হোমে আয় / খরচ / সঞ্চয় বেছে টাকা ও খাত লিখে যোগ করুন। হাতে আছে কত উপরে দেখাবে।</p>" +
  "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো, শোধ হলে শোধ হয়েছে চাপো।</p>" +
  "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই ওই মাসের সব হিসাব আসবে।</p>" +
  "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দাও, হলে হয়েছে চাপো, অ্যালার্মও বসানো যায়।</p>" +
  "<p><b>দোকানের খাতা:</b> দোকান পেজে কাস্টমারের নাম ও মোবাইল দিয়ে নতুন কাস্টমার, তার খাতায় বাকি দিলাম / টাকা পেলাম।</p>" +
  "<p><b>দোকান রিপোর্ট:</b> ⋮ → দোকান রিপোর্ট, কে কত নিয়েছে, জমা, বাকি সব আসবে।</p>" +
  "<p><b>WhatsApp / SMS:</b> কাস্টমারকে হিসাবের লিংক ও দোকানের কোড পাঠানো যায়, সে নিজের বাকি নিজে দেখতে পারে।</p>" +
  "<p><b>দোকান রেজিস্ট্রেশন:</b> ⋮ → দোকান রেজিস্ট্রেশন, সাইনবোর্ডের ছবি দিয়ে যাচাই হলে নতুন খাতা খুলবে, উপরে দোকানের নাম থাকবে। একই ফোন নম্বরে দুই দোকান হবে না, নাম একই হলে চলবে।</p>" +
  "<p><b>পেমেন্ট QR:</b> ⋮ → পেমেন্ট QR বসান, ছবি বা শুধু নম্বর দিলেই QR হবে। কাস্টমার ⋮ → দোকানে পেমেন্ট করুন-এ নাম বা নম্বর দিয়ে খুঁজে QR স্ক্যান করে পেমেন্ট করবে।</p>" +
  "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, কর্মচারী শুধু দেখতে পারবে, বদলাতে পারবে না। PIN বদলানো সেটিংসে।</p>" +
  "<p><b>পিন লক:</b> সেটিংস থেকে ৪ সংখ্যার পিন, ভুলে গেলে ইমেইল ও পাসওয়ার্ড দিয়ে রিসেট। পাসওয়ার্ডের পাশে 👁️ চোখে চাপ দিলে দেখা যায়।</p>" +
  "<p><b>সেটিংস:</b> থিম, লক্ষ্য ও বাজেট, নিজের খাত, ব্যাকআপ, দোকানের নাম, কোড, মালিকের নাম, মোবাইল, ঠিকানা, কাস্টমারের লিংক, অনলাইনে পাঠানো, সব হিসাব মুছা।</p>";
  box.appendChild(d);
}, 500);
// সব ঠিক করা: পেজ + সেটিংস + অ্যাপ সম্পর্কে
(() => {
  let regAt = 0;
  let was = !!localStorage.getItem("shopRegistered");
  setInterval(() => {
    const now = !!localStorage.getItem("shopRegistered");
    if (now && !was) regAt = Date.now();
    was = now;

    // ১) জোর করে দোকান পেজে নেওয়া বন্ধ
    const shopBtn = [...document.querySelectorAll("button")]
      .find(x => x.textContent.trim() === "দোকান");
    if (shopBtn && !shopBtn.dataset.fix1) {
      shopBtn.dataset.fix1 = "1";
      shopBtn.addEventListener("click", e => {
        if (!e.isTrusted && Date.now() - regAt > 6000) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
    }

    // ২) সেটিংসে দোকানের নতুন ফিচার, শুধু সেটিংস খোলা থাকলেই
    const themeH = [...document.querySelectorAll("h2")]
      .find(el => el.textContent.trim() === "থিম" && el.offsetParent);
    if (themeH && !document.getElementById("shopSet3")) {
      const box = document.createElement("div");
      box.id = "shopSet3";
      box.innerHTML = "<h2>দোকানের তথ্য</h2>";
      const info = () => JSON.parse(localStorage.getItem("shopInfo") || "{}");
      const add = (label, key, q) => {
        const b = document.createElement("button");
        const paint = () => b.textContent =
          label + (info()[key] ? ": " + info()[key] : " বসাও");
        paint();
        b.onclick = () => {
          const v = prompt(q, info()[key] || "");
          if (v === null) return;
          const o = info(); o[key] = v.trim();
          localStorage.setItem("shopInfo", JSON.stringify(o));
          paint();
        };
        box.appendChild(b);
      };
      add("মালিকের নাম", "owner", "মালিকের নাম লেখো");
      add("দোকানের মোবাইল", "mobile", "দোকানের মোবাইল নম্বর লেখো");
      add("দোকানের ঠিকানা", "address", "দোকানের ঠিকানা লেখো");
      themeH.parentElement.appendChild(box);
    }

    // ৩) অ্যাপ সম্পর্কে বিস্তারিত, শুধু ওই পেজ খোলা থাকলেই
    const about = document.getElementById("aboutFull");
    if (about && about.offsetParent && !document.getElementById("howAll")) {
      const d = document.createElement("div");
      d.id = "howAll";
      d.innerHTML =
      "<h3>📖 কোন ফিচার কীভাবে ব্যবহার করবে</h3>" +
      "<p><b>পরিবারের হিসাব:</b> হোমে আয় / খরচ / সঞ্চয় বেছে টাকা ও খাত লিখে যোগ করুন।</p>" +
      "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো, শোধ হলে শোধ হয়েছে চাপো।</p>" +
      "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই ওই মাসের হিসাব আসবে।</p>" +
      "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দাও, হলে হয়েছে চাপো।</p>" +
      "<p><b>দোকানের খাতা:</b> দোকান পেজে নাম ও মোবাইল দিয়ে নতুন কাস্টমার, তার খাতায় বাকি দিলাম / টাকা পেলাম। উপরে দোকানের নাম থাকবে।</p>" +
      "<p><b>দোকান রেজিস্ট্রেশন:</b> ⋮ → দোকান রেজিস্ট্রেশন, সাইনবোর্ডের ছবি দিয়ে যাচাই হলে নতুন খাতা খুলবে। একই ফোন নম্বরে দুই দোকান হবে না।</p>" +
      "<p><b>দোকান রিপোর্ট:</b> ⋮ → দোকান রিপোর্ট, কে কত নিয়েছে, জমা ও বাকি আসবে।</p>" +
      "<p><b>পেমেন্ট QR:</b> ⋮ → পেমেন্ট QR বসান। কাস্টমার ⋮ → দোকানে পেমেন্ট করুন-এ নাম বা নম্বর দিয়ে খুঁজে QR স্ক্যান করে পেমেন্ট করবে।</p>" +
      "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, কর্মচারী শুধু দেখতে পারবে। PIN বদলানো সেটিংসে।</p>" +
      "<p><b>সেটিংস:</b> থিম, লক্ষ্য ও বাজেট, ব্যাকআপ, দোকানের নাম, কোড, মালিকের নাম, মোবাইল, ঠিকানা।</p>";
      about.appendChild(d);
    }
  }, 500);
})();
// সেটিংস একসাথে + অ্যাপ সম্পর্কে একসাথে
setInterval(() => {
  const heads = [...document.querySelectorAll("h1,h2,h3,h4")];

  // সেটিংস: থিমের পেজেই দোকানের তথ্য যোগ
  const themeH = heads.find(el =>
    el.textContent.trim() === "থিম" && el.offsetParent);
  if (themeH && !document.getElementById("shopSet4")) {
    const box = document.createElement("div");
    box.id = "shopSet4";
    box.innerHTML = "<h3>দোকানের তথ্য</h3>";
    const info = () => JSON.parse(localStorage.getItem("shopInfo") || "{}");
    const add = (label, key, q) => {
      const b = document.createElement("button");
      const paint = () => b.textContent =
        label + (info()[key] ? ": " + info()[key] : " বসাও");
      paint();
      b.onclick = () => {
        const v = prompt(q, info()[key] || "");
        if (v === null) return;
        const o = info(); o[key] = v.trim();
        localStorage.setItem("shopInfo", JSON.stringify(o));
        paint();
      };
      box.appendChild(b);
    };
    add("দোকানের নাম", "name", "দোকানের নাম লেখো");
    add("মালিকের নাম", "owner", "মালিকের নাম লেখো");
    add("দোকানের মোবাইল", "mobile", "দোকানের মোবাইল নম্বর লেখো");
    add("দোকানের ঠিকানা", "address", "দোকানের ঠিকানা লেখো");
    themeH.parentElement.appendChild(box);
  }

  // অ্যাপ সম্পর্কে: সব ফিচারের বিস্তারিত একসাথে
  const aboutH = heads.find(el =>
    el.textContent.trim() === "অ্যাপ সম্পর্কে" && el.offsetParent);
  if (aboutH && !document.getElementById("howAll2")) {
    const d = document.createElement("div");
    d.id = "howAll2";
    d.innerHTML =
    "<h3>📖 সব ফিচার কীভাবে ব্যবহার করবে</h3>" +
    "<p><b>পরিবারের হিসাব:</b> পরিবার পেজে আয় / খরচ / সঞ্চয় বেছে টাকা ও খাত লিখে যোগ করুন।</p>" +
    "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো, শোধ হলে শোধ হয়েছে চাপো।</p>" +
    "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই ওই মাসের হিসাব আসবে।</p>" +
    "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দাও, হলে হয়েছে চাপো।</p>" +
    "<p><b>দোকানের খাতা:</b> দোকান পেজে নাম ও মোবাইল দিয়ে নতুন কাস্টমার, তার খাতায় বাকি দিলাম / টাকা পেলাম। উপরে দোকানের নাম থাকবে।</p>" +
    "<p><b>দোকান রেজিস্ট্রেশন:</b> ⋮ → দোকান রেজিস্ট্রেশন, সাইনবোর্ডের ছবি দিয়ে যাচাই হলে নতুন খাতা খুলবে। একই ফোন নম্বরে দুই দোকান হবে না।</p>" +
    "<p><b>দোকান রিপোর্ট:</b> ⋮ → দোকান রিপোর্ট, কে কত নিয়েছে, জমা ও বাকি আসবে।</p>" +
    "<p><b>পেমেন্ট QR:</b> ⋮ → পেমেন্ট QR বসান। কাস্টমার ⋮ → দোকানে পেমেন্ট করুন-এ নাম বা নম্বর দিয়ে খুঁজে QR স্ক্যান করে পেমেন্ট করবে।</p>" +
    "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, কর্মচারী শুধু দেখতে পারবে।</p>" +
    "<p><b>সেটিংস:</b> এক সেটিংসেই থিম, লক্ষ্য ও বাজেট, নিজের খাত, ব্যাকআপ, পিন লক, আর দোকানের নাম, মালিকের নাম, মোবাইল, ঠিকানা।</p>";
    aboutH.parentElement.appendChild(d);
  }
}, 500);
// ===== সব একসাথে: পেজ ঠিক + সেটিংস একটা + অ্যাপ সম্পর্কে একটা =====
(() => {
  let regAt = 0;
  let was = !!localStorage.getItem("shopRegistered");
  setInterval(() => {
    const now = !!localStorage.getItem("shopRegistered");
    if (now && !was) regAt = Date.now();
    was = now;

    // জোর করে দোকান পেজে নেওয়া বন্ধ
    const shopBtn = [...document.querySelectorAll("button")]
      .find(x => x.textContent.trim() === "দোকান");
    if (shopBtn && !shopBtn.dataset.fix1) {
      shopBtn.dataset.fix1 = "1";
      shopBtn.addEventListener("click", e => {
        if (!e.isTrusted && Date.now() - regAt > 6000) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
    }

    const heads = [...document.querySelectorAll("h1,h2,h3,h4")];

    // সেটিংস একটাই: দোকানের তথ্য একবারই
    const old = document.getElementById("shopSet3");
    if (old) old.remove();
    const themeH = heads.find(el =>
      el.textContent.trim() === "থিম" && el.offsetParent);
    if (themeH && !document.getElementById("shopSet4")) {
      const box = document.createElement("div");
      box.id = "shopSet4";
      box.innerHTML = "<h3>দোকানের তথ্য</h3>";
      const info = () => JSON.parse(localStorage.getItem("shopInfo") || "{}");
      const add = (label, key, q) => {
        const b = document.createElement("button");
        const paint = () => b.textContent =
          label + (info()[key] ? ": " + info()[key] : " বসাও");
        paint();
        b.onclick = () => {
          const v = prompt(q, info()[key] || "");
          if (v === null) return;
          const o = info(); o[key] = v.trim();
          localStorage.setItem("shopInfo", JSON.stringify(o));
          paint();
        };
        box.appendChild(b);
      };
      add("দোকানের নাম", "name", "দোকানের নাম লেখো");
      add("মালিকের নাম", "owner", "মালিকের নাম লেখো");
      add("দোকানের মোবাইল", "mobile", "দোকানের মোবাইল নম্বর লেখো");
      add("দোকানের ঠিকানা", "address", "দোকানের ঠিকানা লেখো");
      themeH.parentElement.appendChild(box);
    }

    // অ্যাপ সম্পর্কে একটাই: উপরের লেখা একটা, নিচে সব ফিচার
    const aboutH = heads.find(el =>
      el.textContent.trim() === "অ্যাপ সম্পর্কে" && el.offsetParent);
    if (aboutH && !document.getElementById("aboutOne")) {
      const sec = aboutH.parentElement;
      sec.querySelectorAll("p").forEach(p => {
        const t = p.textContent;
        if (t.includes("পরিবারের হিসাবের জন্য") ||
            t.includes("দোকানের খাতার জন্য"))
          p.style.display = "none";
      });
      const d = document.createElement("p");
      d.id = "aboutOne";
      d.textContent = "পরিবার ও দোকান, দুই হিসাবের জন্যই এই অ্যাপ। " +
        "পরিবারের আয়, খরচ, সঞ্চয়, ধার-দেনা আর দোকানের কাস্টমারের বাকি, জমা, " +
        "সব এক অ্যাপেই রাখা যাবে। হিসাবের পেজ আলাদা, কিন্তু সেটিংস একটাই, " +
        "আর সব ফিচারের কথা এই অ্যাপ সম্পর্কেই একসাথে দেওয়া আছে।";
      aboutH.after(d);
    }
    if (aboutH && !document.getElementById("howAll2")) {
      const d = document.createElement("div");
      d.id = "howAll2";
      d.innerHTML =
      "<h3>📖 সব ফিচার কীভাবে ব্যবহার করবে</h3>" +
      "<p><b>পরিবারের হিসাব:</b> পরিবার পেজে আয় / খরচ / সঞ্চয় বেছে টাকা ও খাত লিখে যোগ করুন।</p>" +
      "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো, শোধ হলে শোধ হয়েছে চাপো।</p>" +
      "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই ওই মাসের হিসাব আসবে।</p>" +
      "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দাও, হলে হয়েছে চাপো।</p>" +
      "<p><b>দোকানের খাতা:</b> দোকান পেজে নাম ও মোবাইল দিয়ে নতুন কাস্টমার, তার খাতায় বাকি দিলাম / টাকা পেলাম। উপরে দোকানের নাম থাকবে।</p>" +
      "<p><b>দোকান রেজিস্ট্রেশন:</b> ⋮ → দোকান রেজিস্ট্রেশন, সাইনবোর্ডের ছবি দিয়ে যাচাই হলে নতুন খাতা খুলবে। একই ফোন নম্বরে দুই দোকান হবে না।</p>" +
      "<p><b>দোকান রিপোর্ট:</b> ⋮ → দোকান রিপোর্ট, কে কত নিয়েছে, জমা ও বাকি আসবে।</p>" +
      "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, কর্মচারী শুধু দেখতে পারবে।</p>" +
      "<p><b>সেটিংস:</b> এক সেটিংসেই থিম, লক্ষ্য ও বাজেট, নিজের খাত, ব্যাকআপ, পিন লক, আর দোকানের নাম, মালিকের নাম, মোবাইল, ঠিকানা।</p>" +
      "<h3>🌐 অনলাইনে যা যা নিজে নিজে হবে</h3>" +
      "<p><b>কাস্টমার যোগ হলে:</b> নতুন কাস্টমার যোগ করলেই তার নাম ও মোবাইল নম্বর অটোমেটিক অনলাইনে চলে যাবে।</p>" +
      "<p><b>বাকি লিখলে:</b> কাস্টমারের খাতায় বাকি দিলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, কাস্টমার নিজের ফোনে দেখতে পারবে কত বাকি হলো।</p>" +
      "<p><b>জমা হলে:</b> টাকা পেলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, বাকি কমে যাওয়া কাস্টমারও দেখতে পারবে।</p>" +
      "<p><b>অনলাইন পেমেন্ট:</b> QR কোডের মাধ্যমে অনলাইনে পেমেন্ট নেওয়া যাবে। কাস্টমার দোকানের নাম বা মোবাইল নম্বর দিয়ে খুঁজে QR স্ক্যান করে টাকা পাঠাবে।</p>" +
      "<p><b>হোয়াটসঅ্যাপে মেসেজ:</b> কাস্টমারের খাতা থেকে হোয়াটসঅ্যাপে মেসেজ পাঠানো যাবে, বাকির হিসাব জানিয়ে দেওয়ার জন্য।</p>";
      aboutH.parentElement.appendChild(d);
    }
  }, 500);
})();
// ===== শেষ ঠিক করা: ট্যাব + সেটিংস একটা + অ্যাপ সম্পর্কে একটা =====
setInterval(() => {
  // পরিবার / দোকান বাটনের রং, নিজে নিজে দোকানে যাবে না
  const bs = [...document.querySelectorAll("button")];
  const s = bs.find(b => b.textContent.trim() === "দোকান");
  const f = bs.find(b => b.textContent.trim() === "পরিবার");
  const total = document.getElementById("stotal");
  if (s && f && total) {
    const shopOpen = !total.closest("section").hidden;
    s.style.opacity = shopOpen ? "1" : ".5";
    f.style.opacity = shopOpen ? ".5" : "1";
  }

  const heads = [...document.querySelectorAll("h1,h2,h3,h4")];

  // সেটিংসে দোকানের তথ্য একটাই
  const old = document.getElementById("shopSet3");
  if (old) old.remove();
  const themeH = heads.find(el =>
    el.textContent.trim() === "থিম" && el.offsetParent);
  if (themeH && !document.getElementById("shopSet4")) {
    const box = document.createElement("div");
    box.id = "shopSet4";
    box.innerHTML = "<h3>দোকানের তথ্য</h3>";
    const info = () => JSON.parse(localStorage.getItem("shopInfo") || "{}");
    const add = (label, key, q) => {
      const b = document.createElement("button");
      const paint = () => b.textContent =
        label + (info()[key] ? ": " + info()[key] : " বসাও");
      paint();
      b.onclick = () => {
        const v = prompt(q, info()[key] || "");
        if (v === null) return;
        const o = info(); o[key] = v.trim();
        localStorage.setItem("shopInfo", JSON.stringify(o));
        paint();
      };
      box.appendChild(b);
    };
    add("দোকানের নাম", "name", "দোকানের নাম লেখো");
    add("মালিকের নাম", "owner", "মালিকের নাম লেখো");
    add("দোকানের মোবাইল", "mobile", "দোকানের মোবাইল নম্বর লেখো");
    add("দোকানের ঠিকানা", "address", "দোকানের ঠিকানা লেখো");
    themeH.parentElement.appendChild(box);
  }

  // অ্যাপ সম্পর্কে একটাই, সব ফিচার একসাথে
  const aboutH = heads.find(el =>
    el.textContent.trim() === "অ্যাপ সম্পর্কে" && el.offsetParent);
  if (aboutH && !document.getElementById("aboutOne")) {
    aboutH.parentElement.querySelectorAll("p").forEach(p => {
      const t = p.textContent;
      if (t.includes("পরিবারের হিসাবের জন্য") ||
          t.includes("দোকানের খাতার জন্য") ||
          t.includes("প্রতিদিনের আয়"))
        p.style.display = "none";
    });
    const d = document.createElement("p");
    d.id = "aboutOne";
    d.textContent = "মাটির ব্যাংক, আমার হিসাব টালি খাতা। পরিবার ও দোকান, " +
      "দুই হিসাবের জন্যই এই অ্যাপ। পরিবারের আয়, খরচ, সঞ্চয়, ধার-দেনা আর " +
      "দোকানের কাস্টমারের বাকি, জমা, সব এক অ্যাপেই রাখা যাবে। হিসাবের পেজ " +
      "আলাদা, কিন্তু সেটিংস একটাই, আর সব ফিচারের কথা এখানেই একসাথে দেওয়া আছে।";
    aboutH.after(d);
  }
  if (aboutH && !document.getElementById("howAll2")) {
    const d = document.createElement("div");
    d.id = "howAll2";
    d.innerHTML =
    "<h3>📖 সব ফিচার কীভাবে ব্যবহার করবে</h3>" +
    "<p><b>পরিবারের হিসাব:</b> পরিবার পেজে আয় / খরচ / সঞ্চয় বেছে টাকা ও খাত লিখে যোগ করুন।</p>" +
    "<p><b>ধার-দেনা:</b> ⋮ → ধার-দেনা, আমি পাব / আমি দেব বেছে নাম ও টাকা লেখো, শোধ হলে শোধ হয়েছে চাপো।</p>" +
    "<p><b>মাসিক রিপোর্ট:</b> ⋮ → মাসিক রিপোর্ট, মাস বাছলেই ওই মাসের হিসাব আসবে।</p>" +
    "<p><b>ওষুধ ও কাজ:</b> ⋮ → ওষুধ ও কাজ, নাম ও সময় দাও, হলে হয়েছে চাপো।</p>" +
    "<p><b>দোকানের খাতা:</b> দোকান পেজে নাম ও মোবাইল দিয়ে নতুন কাস্টমার, তার খাতায় বাকি দিলাম / টাকা পেলাম। উপরে দোকানের নাম থাকবে।</p>" +
    "<p><b>দোকান রেজিস্ট্রেশন:</b> ⋮ → দোকান রেজিস্ট্রেশন, সাইনবোর্ডের ছবি দিয়ে যাচাই হলে নতুন খাতা খুলবে। একই ফোন নম্বরে দুই দোকান হবে না।</p>" +
    "<p><b>দোকান রিপোর্ট:</b> ⋮ → দোকান রিপোর্ট, কে কত নিয়েছে, জমা ও বাকি আসবে।</p>" +
    "<p><b>স্টাফ ভিউ:</b> ⋮ → স্টাফ ভিউ, কর্মচারী শুধু দেখতে পারবে। PIN বদলানো সেটিংসে।</p>" +
    "<p><b>সেটিংস:</b> এক সেটিংসেই থিম, লক্ষ্য ও বাজেট, নিজের খাত, ব্যাকআপ, পিন লক, আর দোকানের নাম, মালিকের নাম, মোবাইল, ঠিকানা।</p>" +
    "<h3>🌐 অনলাইনে যা যা নিজে নিজে হবে</h3>" +
    "<p><b>কাস্টমার যোগ হলে:</b> নতুন কাস্টমার যোগ করলেই তার নাম ও মোবাইল নম্বর অটোমেটিক অনলাইনে চলে যাবে।</p>" +
    "<p><b>বাকি লিখলে:</b> বাকি দিলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, কাস্টমার নিজের ফোনে দেখতে পারবে কত বাকি হলো।</p>" +
    "<p><b>জমা হলে:</b> টাকা পেলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, বাকি কমে যাওয়া কাস্টমারও দেখতে পারবে।</p>" +
    "<p><b>অনলাইন পেমেন্ট:</b> QR কোডের মাধ্যমে অনলাইনে পেমেন্ট নেওয়া যাবে। কাস্টমার দোকানের নাম বা মোবাইল নম্বর দিয়ে খুঁজে QR স্ক্যান করে টাকা পাঠাবে।</p>" +
    "<p><b>হোয়াটসঅ্যাপে মেসেজ:</b> কাস্টমারের খাতা থেকে হোয়াটসঅ্যাপে মেসেজ পাঠানো যাবে, বাকির হিসাব জানিয়ে দেওয়ার জন্য।</p>";
    aboutH.parentElement.appendChild(d);
  }
}, 500);
// সেটিংস / অ্যাপ সম্পর্কে পরিবার-দোকান বাটন থাকবে না
setInterval(() => {
  const bs = [...document.querySelectorAll("button")];
  const s = bs.find(b => b.textContent.trim() === "দোকান");
  const f = bs.find(b => b.textContent.trim() === "পরিবার");
  const heads = [...document.querySelectorAll("h1,h2,h3,h4")];
  const onSet = heads.some(el =>
    el.textContent.trim() === "থিম" && el.offsetParent);
  const onAbout = heads.some(el =>
    el.textContent.trim() === "অ্যাপ সম্পর্কে" && el.offsetParent);
  if (s && f && s.parentNode === f.parentNode) {
    s.parentNode.style.display = (onSet || onAbout) ? "none" : "flex";
    s.style.order = "-1";
    f.style.order = "0";
  }

  // অ্যাপ সম্পর্কে পুরোনো লেখা সরাও, অনলাইনের কথা যোগ করো
  if (onAbout) {
    document.querySelectorAll("p").forEach(p => {
      const t = p.textContent;
      if (t.includes("সংস্করণ ১.৩") || t.includes("প্রতিদিনের আয়"))
        p.style.display = "none";
    });
    const how = document.getElementById("howAll2");
    if (how && !document.getElementById("onlineInfo")) {
      const d = document.createElement("div");
      d.id = "onlineInfo";
      d.innerHTML =
      "<h3>🌐 অনলাইনে যা যা নিজে নিজে হবে</h3>" +
      "<p><b>কাস্টমার যোগ হলে:</b> নতুন কাস্টমার যোগ করলেই তার নাম ও মোবাইল নম্বর অটোমেটিক অনলাইনে চলে যাবে।</p>" +
      "<p><b>বাকি লিখলে:</b> বাকি দিলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, কাস্টমার নিজের ফোনে দেখতে পারবে কত বাকি হলো।</p>" +
      "<p><b>জমা হলে:</b> টাকা পেলাম লিখলেই অটোমেটিক অনলাইনে চলে যাবে, বাকি কমে যাওয়া কাস্টমারও দেখতে পারবে।</p>" +
      "<p><b>অনলাইন পেমেন্ট:</b> QR কোডের মাধ্যমে অনলাইনে পেমেন্ট নেওয়া যাবে। কাস্টমার দোকানের নাম বা মোবাইল নম্বর দিয়ে খুঁজে QR স্ক্যান করে টাকা পাঠাবে।</p>" +
      "<p><b>হোয়াটসঅ্যাপে মেসেজ:</b> কাস্টমারের খাতা থেকে হোয়াটসঅ্যাপে মেসেজ পাঠানো যাবে, বাকির হিসাব জানিয়ে দেওয়ার জন্য।</p>";
      how.appendChild(d);
    }
  }
}, 400);
// ভাসা বাটন আর দেখা যাবে না + সেটিংস/অ্যাপ সম্পর্কে ট্যাব থাকবে না
(() => {
  const st = document.createElement("style");
  st.textContent =
    "#shopApplyBtn,#shopRegBtn,#shopRegTop,#shopRegForce," +
    "#pinChangeBtn,#debugBtn{display:none!important}";
  document.head.appendChild(st);

  const fix = () => {
    document.querySelectorAll("button").forEach(b => {
      if (b.textContent.includes("স্টাফ ভিউ") &&
          getComputedStyle(b).position === "fixed")
        b.style.display = "none";
    });
    const bs = [...document.querySelectorAll("button")];
    const s = bs.find(b => b.textContent.trim() === "দোকান");
    const f = bs.find(b => b.textContent.trim() === "পরিবার");
    const heads = [...document.querySelectorAll("h1,h2,h3,h4")];
    const onOther = heads.some(el => el.offsetParent &&
      ["থিম","অ্যাপ সম্পর্কে","সাহায্য","ধার-দেনা","মাসিক রিপোর্ট",
       "ওষুধ ও কাজ","অ্যাকাউন্ট"].includes(el.textContent.trim()));
    if (s && f && s.parentNode === f.parentNode) {
      s.parentNode.style.display = onOther ? "none" : "flex";
      s.style.order = "-1";
      f.style.order = "0";
    }
  };
  new MutationObserver(fix).observe(document.body,
    { childList: true, subtree: true });
  setInterval(fix, 300);
  fix();
})();
// App খুললে সবসময় দোকান দিকে থাকবে
(() => {
  let n = 0;
  const t = setInterval(() => {
    n++;
    const b = [...document.querySelectorAll("button")]
      .find(x => x.textContent.trim() === "দোকান");
    if (b) b.click();
    if (n >= 6) clearInterval(t);
  }, 400);
})();
setInterval(function(){
  var fam=document.getElementById("famTab");
  var reg=document.getElementById("shopRegTop");
  var mReg=document.getElementById("menuReg");
  if(fam) fam.style.display="none";
  if(reg) reg.style.display="";
  if(mReg){
    mReg.style.display="none";
    if(!document.getElementById("menuFam")){
      var b=document.createElement("button");
      b.id="menuFam";
      b.className=mReg.className;
      b.textContent="👨‍👩‍👧 পরিবারের হিসাব";
      b.onclick=function(){ if(fam) fam.click(); };
      mReg.parentNode.insertBefore(b,mReg);
    }
  }
  var sn=localStorage.getItem("shopName");
  var h=document.querySelector("h1");
  if(sn && h) h.textContent=sn;
},500);
setInterval(function(){
  var fam=document.getElementById("famTab");
  var reg=document.getElementById("shopRegTop");
  var shop=document.getElementById("shopTab");
  if(fam) fam.style.setProperty("display","none","important");
  if(reg){
    reg.style.setProperty("display","block","important");
    if(shop && reg.previousElementSibling!==shop){
      shop.parentNode.insertBefore(reg,shop.nextSibling);
    }
  }
},300);
setInterval(function(){
  var reg=document.getElementById("shopRegTop");
  document.querySelectorAll("button").forEach(function(b){
    var t=b.textContent.trim();
    if(t==="পরিবার") b.style.setProperty("display","none","important");
    if(t==="দোকান" && reg && reg.previousElementSibling!==b){
      b.parentNode.insertBefore(reg,b.nextSibling);
      reg.style.cssText="display:block !important;position:static !important;width:100%;margin:8px 0;";
    }
  });
},300);
(function(){
  var reg=document.getElementById("shopRegTop");
  if(reg) reg.id="shopRegOld";
  setInterval(function(){
    var old=document.getElementById("shopRegOld");
    if(old) old.style.setProperty("display","none","important");
    document.querySelectorAll("button").forEach(function(b){
      if(b.textContent.trim()==="পরিবার")
        b.style.setProperty("display","none","important");
    });
    if(!document.getElementById("myRegBtn")){
      var h=document.querySelector("h1");
      if(h){
        var btn=document.createElement("button");
        btn.id="myRegBtn";
        btn.style.cssText="display:block;width:92%;margin:12px auto;padding:16px;font-size:20px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:14px;";
        btn.onclick=function(){ if(old) old.click(); };
        h.parentNode.insertBefore(btn,h.nextSibling);
      }
    }
    var my=document.getElementById("myRegBtn");
    var sn=localStorage.getItem("shopName");
    if(my) my.textContent=sn ? "🏪 "+sn : "🏪 দোকান রেজিস্ট্রেশন করুন";
  },500);
})();
setInterval(function(){
  var reg=document.getElementById("shopRegTop");
  if(reg){ reg.id="shopRegOld"; reg.style.setProperty("display","none","important"); }
  var old=document.getElementById("shopRegOld");
  if(old) old.style.setProperty("display","none","important");
  document.querySelectorAll("button").forEach(function(b){
    if(b.textContent.trim()==="পরিবার")
      b.style.setProperty("display","none","important");
  });
  var my=document.getElementById("myRegBtn");
  if(!my){
    var h=document.querySelector("h1");
    if(h){
      my=document.createElement("button");
      my.id="myRegBtn";
      my.style.cssText="display:block;width:92%;margin:12px auto;padding:16px;font-size:20px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:14px;";
      my.onclick=function(){
        if(localStorage.getItem("shopName")){
          document.querySelectorAll("button").forEach(function(b){
            if(b.textContent.trim()==="দোকান") b.click();
          });
        }else if(old){ old.click(); }
      };
      h.parentNode.insertBefore(my,h.nextSibling);
    }
  }
  if(my){
    var sn=localStorage.getItem("shopName");
    var t=sn ? "🏪 "+sn+" - দোকানের খাতা" : "🏪 দোকান রেজিস্ট্রেশন করুন";
    if(my.textContent!==t) my.textContent=t;
  }
},500);
setInterval(function(){
  var h=document.querySelector("h1");
  if(h){
    h.style.cssText="display:block;width:100%;text-align:center;";
    if(h.parentNode) h.parentNode.style.cssText="display:flex;flex-direction:column;align-items:center;width:100%;";
  }
  document.querySelectorAll("button,a").forEach(function(b){
    if(b.id==="myRegBtn") return;
    var t=b.textContent.trim();
    var r=b.getBoundingClientRect();
    if(t.indexOf("রেজিস্ট্রেশন")>-1 || (r.top<40 && r.left>window.innerWidth-90 && t!=="⋮"))
      b.style.setProperty("display","none","important");
  });
},500);
for(var i=1;i<10000;i++){ clearInterval(i); }
(function(){
  var st=document.createElement("style");
  st.textContent="#shopRegTop,#shopRegOld{display:none !important} h1{display:block !important;width:100% !important;text-align:center !important}";
  document.head.appendChild(st);
  function fix(){
    document.querySelectorAll("button").forEach(function(b){
      var t=b.textContent.trim();
      if(t==="পরিবার") b.style.display="none";
      if(b.id!=="myRegBtn" && t.indexOf("রেজিস্ট্রেশন")>-1) b.style.display="none";
    });
    if(!document.getElementById("myRegBtn")){
      var h=document.querySelector("h1");
      if(h){
        var sn=localStorage.getItem("shopName");
        var btn=document.createElement("button");
        btn.id="myRegBtn";
        btn.textContent=sn ? "🏪 "+sn+" - দোকানের খাতা" : "🏪 দোকান রেজিস্ট্রেশন করুন";
        btn.style.cssText="display:block;width:92%;margin:12px auto;padding:16px;font-size:20px;font-weight:bold;background:#f59e0b;color:#fff;border:none;border-radius:14px;";
        btn.onclick=function(){
          if(localStorage.getItem("shopName")){
            document.querySelectorAll("button").forEach(function(b){
              if(b.textContent.trim()==="দোকান") b.click();
            });
          }else{
            var old=document.getElementById("shopRegTop");
            if(old) old.click();
          }
        };
        h.parentNode.insertBefore(btn,h.nextSibling);
      }
    }
  }
  fix();
  new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
})();
