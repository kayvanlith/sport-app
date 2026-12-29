/* Offline gebruik. De pagina zelf komt van internet als dat snel genoeg gaat, anders uit de opslag.
   Verander je een icoon of lettertype, hoog dan het nummer hieronder op. */
const C='sport-v3',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/archivo.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sport-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){
  const net=fetch('./',{cache:'no-cache'}).then(async res=>{if(!res.ok)throw 0;await (await caches.open(C)).put('./',res.clone());return res});
  e.waitUntil(net.catch(()=>{}));
  const old=()=>caches.match('./'),slow=new Promise(k=>setTimeout(k,2500)).then(old).then(m=>m||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>old().then(m=>m||Response.error())));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
/* rust voorbij: de server stuurt alleen het seintje, de oefening staat lokaal klaar */
self.addEventListener('push',e=>{e.waitUntil((async()=>{let s={};
 try{const r=await (await caches.open('rust')).match('rust');if(r)s=await r.json()}catch(x){}
 const laat=s.end&&Date.now()-s.end>3e5;
 await self.registration.showNotification('Rust voorbij',{body:laat||!s.tekst?'Tijd voor je volgende set.':s.tekst,tag:'rust',renotify:true,icon:'icon-192.png'})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>c.length?c[0].focus():self.clients.openWindow('./')))});
