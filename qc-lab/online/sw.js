// onlab service worker: menerima notifikasi push (walau aplikasi ditutup) dan membuka aplikasi saat diketuk. (v2: badge monokrom)
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let m={};try{m=e.data?e.data.json():{}}catch(_){m={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(m.title||'onlab',{body:m.body||'',tag:m.tag||'qc',renotify:true,icon:'icons/icon-192.png',badge:'icons/badge-96.png',data:{go:m.go||'beranda'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{};
  const go='./#'+(d.go||(e.notification.tag==='qc-rem'?'input':'evaluasi'));
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(go).catch(()=>{});return c.focus()}}return self.clients.openWindow(go)}))});
