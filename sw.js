const ROOT=new URL('./',self.location.href);
if (!['/hr-fluent/','/hr-fluent-staging/','/hr-fluent-dev/'].includes(ROOT.pathname)) throw Error('Unsupported deployment path');
const PREFIX='hrf-scope:'+encodeURIComponent(ROOT.pathname)+':';
const CACHE=PREFIX+'hr-fluent-v18-2-5-release-20261210';
const HOME=new URL('index.html',ROOT).href;
const CORE=['index.html','app-v18-2.js?v=18.2.5','update-v18-2.js?v=18.2.5','manifest.webmanifest','apple-touch-icon.png','hr-fluent-icon.svg','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
 const h=await c.match(HOME);
 if(!h)throw Error('deployment incomplete');
 const html=await h.text();
 if(!html.includes('name="hr-fluent-build" content="18.2.5"')||!html.includes('name="hr-fluent-build-id" content="hr-fluent-v18-2-5-release-20261210"'))throw Error('deployment incomplete or build mismatch');
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
async function fluentAudioResponse(req,cacheName){
 const cache=await caches.open(cacheName),url=new URL(req.url),key=new Request(url.href);let res=await cache.match(key);
 if(!res){res=await fetch(key);if(!res.ok||res.status!==200)return res;const type=res.headers.get('Content-Type')||'';if(type.includes('text/html'))return new Response('Audio asset missing',{status:404});try{await cache.put(key,res.clone())}catch(e){}}
 const range=req.headers.get('Range');if(!range)return res;
 const buf=await res.arrayBuffer(),size=buf.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 if(u.pathname.startsWith(new URL('audio/',ROOT).pathname)&&u.pathname.endsWith('.mp3')){e.respondWith(fluentAudioResponse(r,CACHE));return;}
 if(u.pathname.endsWith('/version.json')||u.pathname.endsWith('/sw.js')||u.searchParams.has('check_build')){e.respondWith(fetch(r,{cache:'no-store'}));return}
 if(r.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===new URL(HOME).pathname)){
  if(u.searchParams.has('hr_refresh')){e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>caches.open(CACHE).then(c=>c.match(HOME))));return}
  e.respondWith(caches.open(CACHE).then(async c=>await c.match(HOME)||fetch(r)));return;
 }
 if(CORE.includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)));
});
