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
    
// ==========================================
// নতুন ফিচার: দোকানদার ও কাস্টমার বাকি-জমা
// ==========================================

let shopUserRole = 'shopkeeper'; // 'shopkeeper' অথবা 'customer'
let khataRecords = [];

// Firebase ইনিশিয়ালাইজেশন (যদি আগে না করা থাকে)
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp({
        apiKey: "AIzaSyAsB-YourActualFirebaseApiKeyHere12345",
        authDomain: "md54599934-eng.firebaseapp.com",
        projectId: "md54599934-eng",
        storageBucket: "md54599934-eng.appspot.com",
        messagingSenderId: "123456789012",
        appId: "1:123456789012:web:abcdef1234567890"
    });
}
const khataDb = (typeof firebase !== 'undefined') ? firebase.firestore() : null;

// দোকানদার ও কাস্টমার ইন্টারফেস যুক্ত করার ফাংশন
function initShopCustomerFeature() {
    const shopSection = document.querySelector('#shop') || document.querySelector('#sone');
    if (!shopSection) return;

    // মোড স্যুইচ করার বাটন যুক্ত করা
    const modeSwitchDiv = document.createElement('div');
    modeSwitchDiv.style.cssText = 'display: flex; background: #101e18; border-radius: 8px; padding: 4px; margin: 12px 0; gap: 4px;';
    modeSwitchDiv.innerHTML = `
        <button id="btnShopMode" onclick="toggleShopRole('shopkeeper')" style="flex: 1; background: #4fb38e; color: #0b1511; border: none; padding: 8px; border-radius: 6px; font-weight: bold; cursor: pointer;">দোকানদার মোড</button>
        <button id="btnCustMode" onclick="toggleShopRole('customer')" style="flex: 1; background: transparent; color: #8ca398; border: none; padding: 8px; border-radius: 6px; font-weight: bold; cursor: pointer;">কাস্টমার মোড</button>
    `;
    shopSection.prepend(modeSwitchDiv);

    // কাস্টমার নোটিশ বক্স
    const noticeBox = document.createElement('div');
    noticeBox.id = 'shopNoticeBox';
    noticeBox.style.cssText = 'background: #251812; border: 1px solid #4a2815; color: #ffaa66; padding: 10px; border-radius: 8px; font-size: 12px; margin-bottom: 12px; display: none;';
    noticeBox.textContent = '🔒 কাস্টমার মোড: আপনি শুধুমাত্র বাকি হিসাব দেখতে পারবেন, কোনো পরিবর্তন করতে পারবেন না।';
    modeSwitchDiv.after(noticeBox);

    // কাস্টমার সার্চ বক্স
    const searchDiv = document.createElement('div');
    searchDiv.id = 'shopSearchDiv';
    searchDiv.style.cssText = 'display: none; margin-bottom: 12px;';
    searchDiv.innerHTML = `<input type="text" id="custSearchInput" placeholder="আপনার নাম লিখে খুঁজুন..." style="width: 100%; padding: 10px; background: #0d1b15; border: 1px solid #28473a; border-radius: 8px; color: #fff; box-sizing: border-box; font-size: 14px;" oninput="filterKhataList(this.value)">`;
    noticeBox.after(searchDiv);

    if (khataDb) {
        listenToKhataUpdates();
    }
}

window.toggleShopRole = function(role) {
    shopUserRole = role;
    const btnShop = document.getElementById('btnShopMode');
    const btnCust = document.getElementById('btnCustMode');
    const notice = document.getElementById('shopNoticeBox');
    const search = document.getElementById('shopSearchDiv');
    
    // আগের এন্ট্রি ফর্ম ও অ্যাড বাটনগুলো
    const addForm = document.querySelector('#sadd')?.parentElement || document.querySelector('#shop input')?.parentElement;
    const deleteBtns = document.querySelectorAll('.btn-delete, button:contains("মুছুন")');

    if (role === 'shopkeeper') {
        if (btnShop) { btnShop.style.background = '#4fb38e'; btnShop.style.color = '#0b1511'; }
        if (btnCust) { btnCust.style.background = 'transparent'; btnCust.style.color = '#8ca398'; }
        if (notice) notice.style.display = 'none';
        if (search) search.style.display = 'none';
        if (addForm) addForm.style.display = 'block';
    } else {
        if (btnShop) { btnShop.style.background = 'transparent'; btnShop.style.color = '#8ca398'; }
        if (btnCust) { btnCust.style.background = '#4fb38e'; btnCust.style.color = '#0b1511'; }
        if (notice) notice.style.display = 'block';
        if (search) search.style.display = 'block';
        if (addForm) addForm.style.display = 'none';
    }
    renderKhataUI();
};

function listenToKhataUpdates() {
    khataDb.collection("khata").orderBy("timestamp", "desc").onSnapshot(snapshot => {
        khataRecords = [];
        snapshot.forEach(doc => {
            let data = doc.data();
            data.id = doc.id;
            khataRecords.push(data);
        });
        renderKhataUI();
    });
}

window.filterKhataList = function(query) {
    renderKhataUI(query);
};

function renderKhataUI(searchQuery = '') {
    const listContainer = document.querySelector('#slist');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    const filtered = khataRecords.filter(item => 
        (item.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    filtered.forEach(item => {
        const li = document.createElement('li');
        li.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #1a3328;';
        
        const isDue = item.type === 'due';
        const color = isDue ? '#ff6b6b' : '#4fb38e';

        li.innerHTML = `
            <div>
                <strong style="color: #e0f2ec;">${item.name}</strong>
                <span style="font-size: 11px; color: #8ca398; display: block;">${isDue ? 'বাকি' : 'জমা'} ${item.note ? '• ' + item.note : ''}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: ${color}; font-weight: bold;">৳ ${item.amount}</span>
                ${shopUserRole === 'shopkeeper' ? `<button onclick="deleteKhataItem('${item.id}')" style="background: transparent; color: #ff5252; border: none; cursor: pointer; font-size: 12px;">মুছুন</button>` : ''}
            </div>
        `;
        listContainer.appendChild(li);
    });
}

window.deleteKhataItem = function(id) {
    if (shopUserRole !== 'shopkeeper') {
        alert("কাস্টমার মোডে ডিলিট করা সম্ভব নয়!");
        return;
    }
    if (confirm("এই হিসাবটি মুছে ফেলতে চান?")) {
        khataDb.collection("khata").doc(id).delete();
    }
};

// অ্যাপ লোড হলে ফিচারটি চালু করা
setTimeout(initShopCustomerFeature, 1000);
