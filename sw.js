'use strict';
/* 先用手机里存的，没存的才上网拿。新版本等所有页面都关了再换上。 */
const SHELL = 'blackout-shell-b1e229891874', VOICE = 'blackout-voice-f86a33586173', FILES = ["more3.js", "seeds.js", "post.js", "field.js", "exam-bank.js", "index.html", "manifest.webmanifest", "voice/index.js", "art.js", "game.js", "words.js", "texts.js", "more1.js", "more2.js", "phrases.js", "font/bitter-latin-500-normal.woff2", "font/bitter-latin-700-normal.woff2", "font/pixel-cjk.woff2", "font/pixel-latin.woff2", "icon/180.png", "icon/192.png", "icon/512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('blackout-') && k !== SHELL && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.cache === 'reload' && e.request.mode !== 'navigate') return;
  const q = e.request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : e.request.url;
  e.respondWith(caches.open(SHELL).then(c => c.match(q)).then(r => r || caches.open(VOICE).then(c => c.match(q))).then(r => r || fetch(e.request)));
});
