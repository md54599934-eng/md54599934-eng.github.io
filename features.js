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
