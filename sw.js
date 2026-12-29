// مسودة service worker محلية — دورة تطوير ثانية في حلقة 2026-11-30_0429 (مشتقة من قائمة ملفات المصدر الحقيقي، لم تُختبر بالتشغيل)
// المشروع: nile-civilization-ar | الكاش: nile-civilization-ar-v3 | CORE من لقطة المصدر الحقيقي (sources/nile-civilization-ar/) فقط
const CACHE = 'nile-civilization-ar-v5-fdee9dd4-3d29';
const PREFIX = 'nile-civilization-ar-';
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
const CORE = ['./', './index.html', './three.min.js', './scene3d.js', '../shared3d/pack.js', './feat.js', './game.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).catch(() => caches.match('./index.html')))); });
// offline fallback: عند فشل الشبكة يُقدَّم index.html من الكاش إن وُجد (offline)
