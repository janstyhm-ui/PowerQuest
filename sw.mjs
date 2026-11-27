import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
  .map((entry) => `${entry.parentPath}/${entry.name}`.slice(5))
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(await readFile('dist/' + file))
const version = hash.digest('hex').slice(0, 16)
await writeFile(
  'dist/sw.js',
  `const namespace='powerquest:'+self.registration.scope+'|'
const cacheName=namespace+'${version}'
const files=${JSON.stringify(['./', ...files.map((f) => './' + f)])}
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(namespace)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())))
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')event.waitUntil(self.skipWaiting())})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith(caches.open(cacheName).then(async cache=>{
  const cached=await cache.match(req)
  if(cached)return cached
  if(req.mode==='navigate')return (await cache.match('./'))??fetch(req)
  return fetch(req)
 }))
})`,
)
