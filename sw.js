const ROOT=new URL('./',self.location.href);
if (!['/hr-fluent/','/hr-fluent-staging/','/hr-fluent-dev/'].includes(ROOT.pathname)) throw Error('Unsupported deployment path');
const PREFIX='hrf-scope:'+encodeURIComponent(ROOT.pathname)+':';
const CACHE=PREFIX+'hr-fluent-v18-2-7-release-20261210';
const HOME=new URL('index.html',ROOT).href;
const BANK_LENGTHS=[7991568, 7997616, 7981776, 7993440, 7992720, 7986384, 7987248, 7995744, 7989984, 7996032, 4676400];
const CORE=['index.html','app-v18-2-7.js','update-v18-2-7.js','manifest.webmanifest','apple-touch-icon.png','hr-fluent-icon.svg','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
 const h=await c.match(HOME);
 if(!h)throw Error('deployment incomplete');
 const html=await h.text();
 if(!html.includes('name="hr-fluent-build" content="18.2.7"')||!html.includes('name="hr-fluent-build-id" content="hr-fluent-v18-2-7-release-20261210"'))throw Error('deployment incomplete or build mismatch');
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 if(u.pathname.endsWith('/version.json')||u.pathname.endsWith('/sw.js')||u.searchParams.has('check_build')){e.respondWith(fetch(r,{cache:'no-store'}));return}
 const bank=u.pathname.match(/\/audio-banks-v18\.2\.7\/bank-(\d+)\.txt$/);
 if(bank){e.respondWith((async()=>{const c=await caches.open(CACHE),key=new Request(u.href),i=Number(bank[1]);const cached=await c.match(key);if(cached)return cached;const res=await fetch(r);if(!res.ok)return res;const data=await res.clone().text();if(data.length!==BANK_LENGTHS[i])return new Response('Audio bank incomplete',{status:502});try{await c.put(key,res.clone())}catch(_){}return res;})());return;}
 if(r.mode==='navigate' &&(u.pathname===ROOT.pathname||u.pathname===new URL(HOME).pathname)){
  if(u.searchParams.has('hr_refresh')){e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>caches.open(CACHE).then(c=>c.match(HOME))));return}
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(!res.ok)throw Error('navigation HTTP '+res.status);return res}).catch(()=>caches.open(CACHE).then(c=>c.match(HOME))));return;
 }
 if(CORE.includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)));
});
