// Lecture sans connexion : garde la dernière édition complète sur l'iPhone (textes, dessins, logos, résumé audio).
// Avec du réseau, tout vient toujours du site ; la réserve ne sert que s'il ne répond pas.
const secours=new Set();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const reserve=async()=>{const k=(await caches.keys()).filter(k=>k.startsWith('zoom-'));for(const n of k){const c=await caches.open(n);if(await c.match('complet'))return c}return null};
async function garde(req){const c=await reserve(),u=new URL(req.url),r=c&&await c.match(req.mode==='navigate'?'./':u.pathname);if(!r)return null;
 const h=new Headers(r.headers);h.set('x-garde','1');return new Response(r.body,{status:200,headers:h})}
const limite=(p,ms)=>new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('lent')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);ko(x)})});
async function page(e){
 try{const r=await limite(fetch(e.request),6000);if(r.status<500)return r;throw 0}
 catch{const g=await garde(e.request);if(g){secours.add(e.resultingClientId);return g}return fetch(e.request)}}
async function fichier(e){
 if(secours.has(e.clientId)){const g=await garde(e.request);if(g)return g}
 try{return await fetch(e.request)}catch(x){const g=await garde(e.request);if(g)return g;throw x}}
async function police(req){const c=await caches.open('polices'),g=await c.match(req);if(g)return g;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(police(q));
 // Le son en direct et le contrôle de version ne passent jamais par ici
 if(u.origin!==location.origin||/\/(version\.json|audio\.mp3)$/.test(u.pathname))return;
 e.respondWith(q.mode==='navigate'?page(e):fichier(e))});
// L'application demande de garder son édition. La réserve précédente n'est effacée qu'une fois la nouvelle complète
async function range({id,fichiers,plus}){
 const nom='zoom-'+id,c=await caches.open(nom),base=self.registration.scope;
 const prend=async(f,q='')=>{const r=await fetch(base+f+(q?'?'+q:''));if(!r.ok)throw new Error(f);await c.put(new URL(f||'./',base).pathname===new URL(base).pathname?'./':new URL(f,base).pathname,r)};
 if(!await c.match('complet')){
  const r=await fetch(base+'?v='+id),t=await r.clone().text();if(!r.ok||!t.includes(`data-id="${id}"`))return caches.delete(nom);
  await c.put('./',r);await Promise.all(fichiers.map(f=>prend(f,f.endsWith('.js')?'v='+id:'')));await c.put('complet',new Response('1'));
  for(const k of await caches.keys())if(k.startsWith('zoom-')&&k!==nom)await caches.delete(k)}
 const P=new URL('audio.json',base).pathname,avant=await c.match(P).then(r=>r?.json()).catch(()=>null);
 await Promise.allSettled(plus.map(async f=>{if(f.startsWith('logos/')&&await c.match(new URL(f,base).pathname))return;await prend(f,f.startsWith('logos/')?'':String(Date.now()))}));
 const s=await c.match(P).then(r=>r?.json()).catch(()=>null);
 if(s?.id&&(s.id!==avant?.id||!await c.match(new URL('audio.mp3',base).pathname)))await prend('audio.mp3',s.id)}
let file=Promise.resolve();
self.addEventListener('message',e=>{if(e.data?.type==='garde')e.waitUntil(file=file.then(()=>range(e.data)).catch(()=>{}))});
