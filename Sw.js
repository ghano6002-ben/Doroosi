const C='duroosi-final-v1';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function slice(req,res){
 const buf=await res.arrayBuffer(),n=buf.byteLength;
 const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range'))||[];
 let s=m[1]?+m[1]:0,e=m[2]?+m[2]:n-1;
 if(!m[1]&&m[2]){s=n-+m[2];e=n-1}
 e=Math.min(e,n-1);
 return new Response(buf.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{
  'Content-Type':res.headers.get('Content-Type')||'audio/mpeg',
  'Content-Range':`bytes ${s}-${e}/${n}`,'Content-Length':String(e-s+1)}});
}
async function handle(req){
 const cache=await caches.open(C);
 let hit=await cache.match(req.url,{ignoreSearch:true});
 if(!hit){
  try{
   const res=await fetch(req.url);
   if(res.ok){await cache.put(req.url,res.clone());hit=res}
   else return res;
  }catch(err){return Response.error()}
 }
 return req.headers.has('range')?slice(req,hit):hit;
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(handle(r));
});
