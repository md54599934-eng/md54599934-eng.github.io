
const $=id=>document.getElementById(id),tk=n=>'৳'+n.toLocaleString('bn-BD');
const tips=['বাজারে যাওয়ার আগে তালিকা করুন।','কিছু কেনার আগে ২৪ ঘণ্টা ভাবুন।','আয় হাতে পেলেই আগে সঞ্চয় সরিয়ে রাখুন।','বাইরের খাবারের বদলে টিফিন নিন।','ব্যবহার না করা সাবস্ক্রিপশন বন্ধ করুন।','ঘর থেকে বেরোলে বাতি ও ফ্যান বন্ধ করুন।','খুচরা টাকা প্রতিদিন আলাদা রাখুন।'];
function draw(){
 const now=new Date(),month=d.items.filter(x=>{const t=new Date(x.t);return t.getMonth()==now.getMonth()&&t.getFullYear()==now.getFullYear()});
 const total=(a,k)=>a.filter(x=>x.type==k).reduce((s,x)=>s+x.amt,0);
 const saved=total(d.items,'save'),spent=total(month,'out');
 $('fill').style.height=(d.goal?Math.min(100,saved/d.goal*100):0)+'%';
 $('goalText').textContent=d.goal?`জমেছে ${tk(saved)}, লক্ষ্য ${tk(d.goal)}`:`জমেছে ${tk(saved)}। নিচে লক্ষ্য ঠিক করুন।`;
 $('sum').textContent=`এ মাসে আয় ${tk(total(month,'in'))}, খরচ ${tk(spent)}`+(d.budget?(spent>d.budget?`। বাজেট ছাড়িয়েছে ${tk(spent-d.budget)}`:`। বাজেটে বাকি ${tk(d.budget-spent)}`):'');
 $('tip').textContent='আজকের পরামর্শ: '+tips[now.getDate()%tips.length];
 extras(month,spent);
 $('list').innerHTML='';
 d.items.slice(-30).reverse().forEach(x=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');
  s.textContent=`${{in:'আয়',out:x.cat,save:'সঞ্চয়'}[x.type]}: ${tk(x.amt)}`+(x.note?` (${x.note})`:'');b.textContent='মুছুন';
  b.onclick=()=>{d.items=d.items.filter(y=>y!==x);save();draw()};li.append(s,b);$('list').append(li)});
}
$('add').onclick=()=>{const amt=+$('amt').value;if(!(amt>0))return $('amt').focus();d.items.push({type:$('type').value,cat:$('cat').value,amt,note:$('note').value.trim(),t:Date.now()});$('amt').value=$('note').value='';save();draw()};
$('type').onchange=()=>$('cat').hidden=$('type').value!='out';
for(const k of ['goal','budget']){$(k).value=d[k]||'';$(k).onchange=()=>{d[k]=+$(k).value||0;save();draw()}}
function extras(month,spent){
 const now=new Date(),left=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
 $('daily').textContent=d.budget?`আজ থেকে দিনে খরচ করতে পারেন ${tk(Math.max(0,Math.floor((d.budget-spent)/left)))}`:'';
 const days=new Set(d.items.filter(x=>x.type=='save').map(x=>new Date(x.t).toDateString()));
 let n=0;const day=new Date();if(!days.has(day.toDateString()))day.setDate(day.getDate()-1);
 while(days.has(day.toDateString())){n++;day.setDate(day.getDate()-1)}
 $('streak').textContent=n?`টানা ${n.toLocaleString('bn-BD')} দিন সঞ্চয় করেছেন`:'';
 const sum={};month.filter(x=>x.type=='out').forEach(x=>sum[x.cat]=(sum[x.cat]||0)+x.amt);
 $('report').innerHTML='';
 Object.entries(sum).sort((a,b)=>b[1]-a[1]).forEach(([c,v])=>{const p=document.createElement('div'),bar=document.createElement('div');
  p.textContent=`${c}: ${tk(v)}`;bar.className='bar';bar.style.width=v/spent*100+'%';$('report').append(p,bar)});
}
$('exp').onclick=()=>{$('box').value=JSON.stringify(d);$('box').select();$('msg').textContent='লেখাটা কপি করে নিরাপদ জায়গায় রাখুন।'};
$('imp').onclick=()=>{try{d=migrate(JSON.parse($('box').value));save();$('goal').value=d.goal||'';$('budget').value=d.budget||'';draw();$('msg').textContent='হিসাব ফিরে এসেছে।'}catch(e){$('msg').textContent='লেখাটা ঠিক নেই। পুরো ব্যাকআপ পেস্ট করুন।'}};
draw();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
