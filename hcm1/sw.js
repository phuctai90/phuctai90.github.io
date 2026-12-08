/* Bộ nhớ đệm khung app: có mạng thì luôn lấy bản mới nhất, mất mạng thì dùng bản đã lưu.
   Số liệu không đi qua đây (app tự lưu số liệu trên máy sau mỗi lần tải). */
var BAN = 'hcm1-v42';
var KHUNG = ['./', './index.html', './cauhinh.js', './manifest.webmanifest',
             './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png',
             './logo-tron.png', './logo-full.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(KHUNG); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== BAN && k.indexOf('hcm1-') === 0; })   /* chỉ xoá bộ nhớ cũ của app này, không đụng app khác cùng tên miền */.map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // gọi máy chủ dữ liệu: không can thiệp
  e.respondWith(fetch(e.request).then(function (r) {
    var c = r.clone(); caches.open(BAN).then(function (ca) { ca.put(e.request, c); });
    return r;
  }).catch(function () {
    return caches.match(e.request).then(function (m) { return m || caches.match('./index.html'); });
  }));
});
