// Network first; falls back to the last saved copy of the app's own files when offline.
const CACHE='daycrew-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||Response.error())));
});
// Ask an open app screen whether that chat is already on screen, so live chats don't buzz.
const looking=(c,url)=>new Promise(ok=>{const m=new MessageChannel();m.port1.onmessage=e=>ok(e.data===true);setTimeout(()=>ok(false),400);c.postMessage({ask:url},[m.port2])});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil((async()=>{
    const open=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.visibilityState==='visible');
    if(d.url&&(await Promise.all(open.map(c=>looking(c,d.url)))).includes(true))return;
    await self.registration.showNotification(d.title||'Day Crew',{body:d.body||'',tag:d.tag||'daycrew',renotify:true,icon:'icon-192.png',data:{url:d.url||''}});
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=e.notification.data?.url||'';
  e.waitUntil((async()=>{
    const c=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>!c.url.includes('privacy.html'));
    if(c){c.postMessage({go:url});try{await c.focus();return}catch(x){}}
    await self.clients.openWindow('./'+url);
  })());
});
