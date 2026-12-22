/* Offline gebruik. De pagina zelf komt van internet als dat snel genoeg gaat, anders uit de opslag.
   Verander je een icoon of lettertype, hoog dan het nummer hieronder op. */
const C='sport-v2',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/inter.woff2','fonts/space-grotesk.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sport-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){
  const net=fetch('./',{cache:'no-cache'}).then(async res=>{if(!res.ok)throw 0;await (await caches.open(C)).put('./',res.clone());return res});
  e.waitUntil(net.catch(()=>{}));
  const old=()=>caches.match('./'),slow=new Promise(k=>setTimeout(k,2500)).then(old).then(m=>m||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>old().then(m=>m||Response.error())));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
