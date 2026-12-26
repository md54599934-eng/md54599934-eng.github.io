// ডেটার গঠন বদলালে DATA_VERSION বাড়ান এবং migrate()-এ পুরোনো ডেটা রূপান্তর করুন। KEY বদলাবেন না।
const KEY='matir-v1',DATA_VERSION=2;
function migrate(o){
 if(!o||!Array.isArray(o.items))throw Error('bad data');
 if((o.v||1)<2)o.items.forEach(x=>x.note=x.note||'');
 return Object.assign({goal:0,budget:0},o,{v:DATA_VERSION});
}
let d={v:DATA_VERSION,goal:0,budget:0,items:[]};
try{const raw=localStorage.getItem(KEY);if(raw)d=migrate(JSON.parse(raw))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){alert('সেভ করা যায়নি')}}
