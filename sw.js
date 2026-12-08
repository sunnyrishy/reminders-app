self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  const all = await self.clients.matchAll({type: 'window'});
  all.forEach(c => { try { c.navigate(c.url); } catch (_) {} });
})()));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request, {cache: 'reload'}).catch(() => fetch(e.request)));
});
self.addEventListener('push', e => {
  let d = {title: 'Reminder', body: ''};
  try { d = e.data.json(); } catch (_) {}
  try { if (self.navigator.setAppBadge) self.navigator.setAppBadge(1); } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, tag: d.tag || d.id, renotify: true, requireInteraction: true,
    data: {id: d.id}, icon: 'icon-192.png', badge: 'icon-192.png'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    const url = self.registration.scope + (id ? '?ack=' + id : '');
    if (all.length) { all[0].navigate(url); return all[0].focus(); }
    return self.clients.openWindow(url);
  })());
});
