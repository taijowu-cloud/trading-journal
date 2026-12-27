/* 离线也打得开：只存程式本身（网页、图标），不存任何交易数据。有网时永远先拿最新版 */
const C='tj-app-1',F=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const page=e.request.mode==='navigate',key=page?'./':e.request;
  const net=fetch(page?u.href:e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&(page||F.some(f=>u.href.endsWith(f)))){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,k)))}return r});
  const old=()=>caches.match(key,{cacheName:C});
  e.respondWith(page?Promise.race([net,new Promise(r=>setTimeout(r,2500))]).catch(()=>null).then(r=>r||old().then(o=>o||net)):old().then(o=>o||net));
  e.waitUntil(net.catch(()=>{}))});
// 手机页打开或切回来时会问「有没有新版」：有就先存好，再告诉页面
self.addEventListener('message',e=>{const v=e.data&&e.data.v,s=e.source;if(!v||!s)return;
  e.waitUntil(fetch('./',{cache:'no-cache'}).then(async r=>{if(!r.ok)return;const m=/name="tj-ver" content="([0-9]+)"/.exec(await r.clone().text());if(m&&+m[1]>v){await(await caches.open(C)).put('./',r);s.postMessage({nv:+m[1]})}}).catch(()=>{}))});
