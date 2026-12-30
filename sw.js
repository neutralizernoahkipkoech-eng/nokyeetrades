var CACHE="nokyee-v33";
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){e.waitUntil(clients.claim());});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  if(url.search.indexOf("code=")!==-1)return;
  e.respondWith(fetch(e.request).then(function(res){
    var copy=res.clone();
    caches.open(CACHE).then(function(c){c.put(e.request,copy);});
    return res;
  }).catch(function(){return caches.match(e.request);}));
});

