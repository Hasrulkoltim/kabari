// myQC service worker: hanya untuk menampilkan notifikasi HP dan membuka aplikasi saat notifikasi diketuk.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();const go=e.notification.tag==='qc-rem'?'./#input':'./#evaluasi';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(go).catch(()=>{});return c.focus()}}return self.clients.openWindow(go)}))});
