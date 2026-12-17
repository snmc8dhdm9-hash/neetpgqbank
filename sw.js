const BUILD='5-78fd4303349e',base=new URL('./',self.location.href),prefix='study-hub-'+encodeURIComponent(base.pathname)+'-',CACHE=prefix+BUILD,index=new URL('index.html',base).href
const local=['index.html','icon.png','manifest.webmanifest'].map(x=>new URL(x,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 const r=await fetch(index,{cache:'reload'})
 if(!r.ok||!r.headers.get('Content-Type')?.includes('text/html')||!(await r.clone().text()).includes('data-build="'+BUILD+'"'))throw Error('Waiting for a matching update')
 await cache.put(index,r)
 await Promise.all(local.slice(1).map(async url=>{try{const asset=await fetch(url,{cache:'reload'});if(asset.ok)await cache.put(url,asset)}catch{}}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==CACHE)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==base.origin||!url.href.startsWith(base.href))return
 const documentURL=url.pathname===base.pathname||url.pathname===new URL(index).pathname
 if(!documentURL&&!local.includes(url.href))return
 event.respondWith((async()=>{
  const c=await caches.open(CACHE),cached=await c.match(documentURL?index:req)
  if(cached&&req.cache!=='reload'&&req.cache!=='no-store')return cached
  try{const r=await fetch(req);return r.ok?r:cached||r}catch{return cached||Response.error()}
 })())
})
