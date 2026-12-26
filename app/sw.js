var C="fr-app-ba822edcd327",F=["./","manifest.webmanifest","icon-192.png","icon-512.png","lib/firebase-app-compat.js?v=803ea567","lib/firebase-auth-compat.js?v=803ea567","lib/firebase-firestore-compat.js?v=803ea567","lib/jspdf.umd.min.js?v=803ea567"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("fr-app-")===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  var home=new URL("./",self.location).pathname;
  if(e.request.mode==="navigate"){if(u.pathname!==home&&u.pathname!==home+"index.html")return;e.respondWith(caches.match("./",{cacheName:C}).then(function(old){
    if(!old)return fetch(e.request,{cache:"no-cache"});
    /* Opens at once from this phone and looks for a newer page behind it. Only a real page of this app is kept, never a wifi login page. */
    e.waitUntil(fetch("./",{cache:"no-cache"}).then(function(r){if(!r.ok||r.redirected)return;return r.clone().text().then(function(t){if(/<meta name="ver" content="[0-9a-f]{12}">/.test(t)&&/<\/html>\s*$/.test(t))return caches.open(C).then(function(x){return x.put("./",r)})})}).catch(function(){}));
    return old}));return}
  e.respondWith(caches.match(e.request,{cacheName:C,ignoreSearch:u.pathname.indexOf("/lib/")<0}).then(function(m){return m||fetch(e.request)}))});
