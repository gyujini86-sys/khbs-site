// 앱 화면과 이미지를 폰에 보관해 두고 바로 띄운 뒤, 뒤에서 새 버전을 받아 다음에 열 때 쓴다. 서버 요청(다른 주소)은 건드리지 않는다.
var C="desk-v1";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(["./","logo.webp","bg.webp","manifest.webmanifest","icon-192.png"])}).catch(function(){}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==self.location.origin)return;
  var key=r.mode==="navigate"?self.registration.scope:r;
  e.respondWith(caches.open(C).then(function(c){return c.match(key).then(function(hit){
    var net=fetch(r.mode==="navigate"?new Request(self.registration.scope,{cache:"no-cache"}):r).then(function(res){if(res&&res.ok)c.put(key,res.clone());return res}).catch(function(){return hit||Response.error()});
    if(hit){e.waitUntil(net);return hit}
    return net;
  })}));
});
