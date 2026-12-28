var C="fr-app-da99ba891379",F=["./","manifest.webmanifest","icon-192.png","icon-512.png","lib/firebase-app-compat.js?v=803ea567","lib/firebase-auth-compat.js?v=803ea567","lib/firebase-firestore-compat.js?v=803ea567","lib/jspdf.umd.min.js?v=803ea567"];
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
/* Reminders of the first week. The server sends one word, the sentences are here. */
var T={save:["Save your first phone","It takes 1 minute. Take any phone from your shop.","add"],job:["Write your first repair job","It takes 1 minute: name, phone and the problem.","job"],share:["Share your phone with customers","One tap, and it is on WhatsApp with photo and price.","share"],help:["Need help to start?","Write to us in the app. We answer you there.","help"]};
self.addEventListener("push",function(e){var k="";try{k=e.data.json().k}catch(x){}if(!Object.prototype.hasOwnProperty.call(T,k))k="help";
  e.waitUntil(caches.open("fr-push").then(function(c){return c.match("nd-state")}).then(function(r){return r?r.json():{}}).catch(function(){return {}}).then(function(s){if(s.saved&&k==="save")k=s.shared?"help":"share";if(s.saved&&k==="job"||s.shared&&k==="share")k="help";var t=T[k];return self.registration.showNotification(t[0],{body:t[1],icon:"icon-192.png",badge:"badge.png",tag:"fr-first",data:{go:t[2]}})}))});
self.addEventListener("notificationclick",function(e){e.notification.close();var g=(e.notification.data||{}).go||"",home=new URL("./",self.location).href;if(!/^(add|share|help|job)$/.test(g))g="";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){var c=l.filter(function(c){return c.url.split(/[?#]/)[0]===home})[0];if(c)return c.focus().then(function(){c.postMessage({go:g})});return self.clients.openWindow(home+(g?"#go-"+g:""))}))});
