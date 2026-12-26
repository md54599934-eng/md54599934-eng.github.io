// আগে নেট থেকে নতুন ফাইল আনে, নেট না থাকলে জমানো কপি দেখায়
self.addEventListener('install',e=>e.waitUntil(caches.open('matir').then(c=>c.addAll(['./','index.html','style.css','data.js','app.js']))));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open('matir').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});
