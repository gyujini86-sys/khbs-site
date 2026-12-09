// 설치 가능 조건을 채우기 위한 최소 서비스 워커. 캐시하지 않고 항상 새 화면을 받는다.
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(){});
