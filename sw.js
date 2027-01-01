const token='bd7adeed7e4b',prefix='takanoshiro-home-v1:',bucket=prefix+token
const root=self.registration.scope
const files=['','index.html','crest.png','manifest.webmanifest','edition-'+token+'.bin']
const baseOf=f=>new URL(f,root).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(bucket)
 await Promise.all(files.map(async f=>{
  let request=new Request(baseOf(f),{cache:'reload'}),r=await fetch(request)
  if(!r.ok)throw Error('incomplete')
  if((!f||f==='index.html')&&!(await r.clone().text()).includes("const build='"+token+"'"))throw Error('edition')
  await c.put(request,r)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 let list=(await caches.keys()).filter(t=>t.startsWith(prefix)&&t!==bucket)
 for(let name of list.slice(0,-1))await caches.delete(name)
})()))
self.addEventListener('fetch',e=>{
 const req=e.request, url=new URL(req.url)
 if(req.method!=='GET'||!url.href.startsWith(root)||url.search)return
 const key=url.href.split('#')[0]
 if(!files.map(baseOf).includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(bucket)
  let r=await c.match(key)
  if(r)return r
  return fetch(req)
 })())
})

