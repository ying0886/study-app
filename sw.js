/* sw.js —— 线上拆分版 Service Worker（build-online.mjs 把 8387b77b 换成构建版本号；勿手改部署目录里的副本）
   策略：
     · assets/ 与 data/ 下都是带内容哈希的文件名 → cache-first（取过一次就永远命中，发新版换文件名）
     · 导航请求（study.html）→ network-first，2 秒没回就先用缓存顶上（同时后台继续拉新版并写回缓存）
     · update.json → 不拦截，始终走网络（更新检查不能被旧缓存骗）
     · 激活时清掉旧版本缓存。 */
var CACHE = "study-8387b77b";
var CACHE_PREFIX = "study-";

self.addEventListener("install", function (e) {
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  var scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;
  var rel = url.pathname.slice(scopePath.length);

  /* 带哈希的资源：缓存优先 */
  if (rel.indexOf("assets/") === 0 || rel.indexOf("data/") === 0) {
    e.respondWith(caches.open(CACHE).then(function (cache) {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }

  /* 更新清单：永远走网络 */
  if (rel === "update.json") return;

  /* 页面导航（study.html）：网络优先，2 秒超时回退缓存 */
  if (req.mode === "navigate" || rel === "" || rel === "study.html" || rel === "index.html") {
    e.respondWith(caches.open(CACHE).then(function (cache) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(function () { return null; });
      var timer = new Promise(function (resolve) {
        setTimeout(function () {
          cache.match(req).then(function (hit) { resolve(hit || null); });
        }, 2000);
      });
      return Promise.race([net, timer]).then(function (r) {
        if (r) return r;
        return net.then(function (r2) { return r2 || cache.match(req); });
      }).then(function (r3) {
        return r3 || new Response("离线了，请联网后再打开一次。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      });
    }));
  }
});
