// Cartes des lieux : un seul fond (monde.json, ou cartes/<département>.json) téléchargé une fois, gardé sur le téléphone, et dessiné à la demande.
// Tracés : Natural Earth (domaine public) et IGN (Licence ouverte). Plan des rues d'un quartier : IGN, carreaux gardés eux aussi.
const PLAN=(()=>{
 const borne=(x,a,b)=>Math.min(b,Math.max(a,x)),fr=t=>String(t).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
 const V=1,memo={},R=Math.PI/180,KM=6371; // V : à augmenter si un fond déjà publié change
 async function garde(u){ // d'abord la réserve du téléphone, le réseau seulement la première fois
  let c=null;try{c=await caches.open('fonds');const m=await c.match(u);if(m)return m}catch{}
  const r=await fetch(u);if(!r.ok)throw new Error(u);try{await c?.put(u,r.clone())}catch{}return r}
 const fond=f=>memo[f]||=garde(f+'.json?v='+V).then(r=>r.json()).then(lire).catch(e=>{delete memo[f];throw e});
 function lire(F){const[sx,sy]=F.t.scale,[tx,ty]=F.t.translate,A=F.arcs.map(a=>{let x=0,y=0;return a.map(([u,v])=>[(x+=u)*sx+tx,(y+=v)*sy+ty])});
  for(const p of F.pays)p.r=p.p.map(P=>P.map(r=>r.flatMap(i=>i>=0?A[i]:A[~i].slice().reverse())));return F}
 // Projections, en kilomètres : équivalente et centrée sur le sujet pour le monde, Mercator pour un département
 function centree(l0,p0){const s0=Math.sin(p0*R),c0=Math.cos(p0*R);return(l,p)=>{const d=(l-l0)*R,s=Math.sin(p*R),c=Math.cos(p*R),z=s0*s+c0*c*Math.cos(d);if(z<-.4)return null;const k=KM*Math.sqrt(2/(1+z));return[k*c*Math.sin(d),-k*(c0*s-s0*c*Math.cos(d))]}}
 const merc=p0=>{const k=KM*Math.cos(p0*R);return(l,p)=>[k*l*R,-k*Math.asinh(Math.tan(p*R))]};
 const plate=(l,p)=>[l*111,-p*111*(1+.0016*Math.abs(p))];
 const boite=L=>{let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const q of L)if(q){if(q[0]<a)a=q[0];if(q[0]>c)c=q[0];if(q[1]<b)b=q[1];if(q[1]>d)d=q[1]}return[a,b,c,d]};
 const uni=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],cote=b=>Math.max(b[2]-b[0],b[3]-b[1]),mil=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
 const aire=L=>{let s=0;for(let i=0,j=L.length-1;i<L.length;j=i++)if(L[i]&&L[j])s+=L[j][0]*L[i][1]-L[i][0]*L[j][1];return Math.abs(s/2)};
 // Le cœur d'un pays : sa plus grande terre et les îles proches, sans les territoires lointains
 function coeur(p,P){const Q=p.r.map(a=>{const L=a[0].map(q=>P(q[0],q[1]));return{a:aire(L),b:boite(L)}}).sort((a,b)=>b.a-a.a),T=Q[0],m=mil(T.b),d=Math.max(cote(T.b),60)*.85;
  return Q.filter(q=>q.a>T.a*.015&&Math.hypot(mil(q.b)[0]-m[0],mil(q.b)[1]-m[1])<d).reduce((b,q)=>uni(b,q.b),T.b)}
 const grand=p=>p.g||=(()=>{const L=p.r.map(a=>a[0]).sort((a,b)=>aire(b)-aire(a))[0];return mil(boite(L))})();
 // Cadre : proportions de l'écran autour d'une boîte, en kilomètres
 const cadre=(b,l,h,marge,mini)=>{const[x,y]=mil(b),e=Math.max((b[2]-b[0])/l,(b[3]-b[1])/h)*marge,k=1/Math.max(e,mini/l);return{k,x:l/2-x*k,y:h/2-y*k,l,h}};
 const trace=(p,P,C,pas=.55)=>{let s='';for(const a of p.r)for(const r of a){const L=[];let u=-1e9,v=0;for(const q of r){const z=P(q[0],q[1]);if(!z)continue;const x=z[0]*C.k+C.x,y=z[1]*C.k+C.y;if(Math.abs(x-u)+Math.abs(y-v)<pas)continue;L.push([u=x,v=y])}
   if(L.length<3)continue;const b=boite(L);if(b[2]<-20||b[0]>C.l+20||b[3]<-20||b[1]>C.h+20)continue;s+='M'+L.map(q=>borne(q[0],-3e3,3e3).toFixed(1)+' '+borne(q[1],-3e3,3e3).toFixed(1)).join('L')+'Z'}return s};
 const cx=document.createElement('canvas').getContext('2d');
 const large=(t,z,g)=>{cx.font=`${g} ${z}px Figtree,sans-serif`;return cx.measureText(t).width};
 // Étiquettes : chacune cherche sa place, sans en recouvrir une autre
 function pose(C){const B=[];return{B,libre:b=>b[0]>=5&&b[1]>=5&&b[2]<=C.l-5&&b[3]<=C.h-5&&!B.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]),prend:b=>B.push(b)}}
 const texte=(t,x,y,c,z,a='middle')=>`<text class="${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font-size:${z}px" text-anchor="${a}">${fr(t)}</text>`;
 function ville(E,C,n,x,y,c,z,rayon,force){const w=large(n,z,c.includes('vv')?800:600),h=z*.95,d=rayon+7;
  for(const[a,bx,by]of[['start',x+d,y],['end',x-d,y],['middle',x,y-d-h/2],['middle',x,y+d+h/2],['start',x+d*.8,y-d],['start',x+d*.8,y+d],['end',x-d*.8,y-d],['end',x-d*.8,y+d]]){
   const g=a==='start'?bx:a==='end'?bx-w:bx-w/2,b=[g-2,by-h/2-1,g+w+2,by+h/2+1];if(E.libre(b)){E.prend(b);return texte(n,bx,by+z*.34,c,z,a)}}
  return force?texte(n,borne(x,w/2+6,C.l-w/2-6),y-d-2,c,z):''}
 // Nom d'un territoire : à l'endroit où il est le plus large dans le cadre
 function nom(E,C,d,n,c,z,force){const p=new Path2D(d),M=9,l=Math.ceil(C.l/M),h=Math.ceil(C.h/M),G=[];for(let j=0;j<h;j++){G[j]=[];for(let i=0;i<l;i++)G[j][i]=cx.isPointInPath(p,(i+.5)*M,(j+.5)*M,'evenodd')}
  const w=large(n,z,700),S=[];for(let j=0;j<h;j++)for(let i=0;i<l;i++)if(G[j][i]){let a=i,b=i,t=j,u=j;while(a>0&&G[j][a-1])a--;while(b<l-1&&G[j][b+1])b++;while(t>0&&G[t-1][i])t--;while(u<h-1&&G[u+1][i])u++;
   S.push({x:(i+.5)*M,y:(j+.5)*M,s:Math.min((i-a+.5)*M,(b-i+.5)*M)+Math.min(Math.min(j-t,u-j)*M,z*2.2)*1.2,t:(b-a+1)*M})}
  S.sort((a,b)=>b.s-a.s);for(const q of S.slice(0,160)){if(!force&&q.t<w*.72)continue;const b=[q.x-w/2-3,q.y-z*.6,q.x+w/2+3,q.y+z*.6];if(E.libre(b)){E.prend(b);return texte(n,q.x,q.y+z*.34,c,z)}}
  if(force){const b=boite([...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]])),x=mil(b)[0];for(const y of[b[1]-z,b[3]+z,b[1]-2.2*z,b[3]+2.2*z]){const X=borne(x,w/2+8,C.l-w/2-8),q=[X-w/2-3,y-z*.6,X+w/2+3,y+z*.6];if(E.libre(q)){E.prend(q);return texte(n,X,y+z*.34,c,z)}}}
  return''}
 const vue=(C,s,t)=>`<svg viewBox="0 0 ${C.l} ${C.h}" role="img" aria-label="${fr(t)}">${s}</svg>`;
 const rond=(x,y)=>`<circle class="phalo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13"/><circle class="pvil" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`;
 const capitale=(x,y)=>`<rect class="pc" x="${(x-3.5).toFixed(1)}" y="${(y-3.5).toFixed(1)}" width="7" height="7" rx="1.500"/>`;

 async function monde(K,l,h){
  const F=await fond('monde'),T=K.p.map(a=>F.pays.find(p=>p.a===a)).filter(Boolean),S=new Map(T.map((p,i)=>[p,i])),VL=K.v||[];
  let P=centree(...grand(T[0])),b=coeur(T[0],P);const t0=Math.max(cote(b),350);for(const v of VL){const q=P(v[1+1],v[1]);if(q&&Math.hypot(q[0]-mil(b)[0],q[1]-mil(b)[1])<t0*3)b=uni(b,[...q,...q])}
  const loin=[];for(const p of T.slice(1)){const u=uni(b,coeur(p,P));if(cote(u)<=Math.min(Math.max(t0*2.7,1500),7500))b=u}
  const t=cote(b),C=cadre(b,l,h,t<1500?1.75:t<3500?1.45:1.18,420);
  const D=F.pays.map(p=>[p,trace(p,P,C)]).filter(x=>x[1]);
  for(const p of T.slice(1)){const d=D.find(x=>x[0]===p)?.[1];let n=0;if(d){const z=new Path2D(d);for(let y=10;y<h;y+=14)for(let x=10;x<l;x+=14)n+=cx.isPointInPath(z,x,y,'evenodd')}if(n<3)loin.push(p)}
  const cl=p=>S.has(p)?`pa p${S.get(p)}${T.length>1?'':' seul'}`:'pa';
  let s=D.filter(x=>!S.has(x[0])).concat(D.filter(x=>S.has(x[0]))).map(([p,d])=>`<path class="${cl(p)}" fill-rule="evenodd" d="${d}"/>`).join('');
  const E=pose(C),xy=(la,lo)=>{const q=P(lo,la);return q&&[q[0]*C.k+C.x,q[1]*C.k+C.y]},dans=q=>q&&q[0]>8&&q[0]<l-8&&q[1]>8&&q[1]<h-8,pts=[],L=[];
  for(const v of VL){const q=xy(v[1],v[2]);if(dans(q)){pts.push([v[0],q,1]);E.prend([q[0]-9,q[1]-9,q[0]+9,q[1]+9])}}
  for(const p of T){const c=p.a==='PSX'?0:F.cap[p.a],q=c&&xy(c[1],c[2]);if(dans(q)&&!pts.some(z=>z[2]&&(Math.hypot(z[1][0]-q[0],z[1][1]-q[1])<5||z[0]===c[0]))){pts.push([c[0],q,0]);E.prend([q[0]-5,q[1]-5,q[0]+5,q[1]+5])}}
  for(const[n,q,f]of pts)if(f)L.push(ville(E,C,n,q[0],q[1],'vv',17,9,1));
  for(const p of T){const d=D.find(x=>x[0]===p)?.[1];if(d&&!loin.includes(p))L.push(nom(E,C,d,p.n,'np',T.length>2?17:19,1))}
  for(const[n,q,f]of pts)if(!f)L.push(ville(E,C,n,q[0],q[1],'vc',14,5,0));
  for(const[p,d]of D.filter(x=>!S.has(x[0])).sort((a,b)=>b[1].length-a[1].length).slice(0,26))L.push(nom(E,C,d,p.n,'nv',13,0));
  s+=pts.map(([,q,f])=>f?rond(...q):capitale(...q)).join('')+L.join('');
  // Pays trop éloigné pour tenir dans le cadre : un petit planisphère les montre ensemble
  let m='';if(loin.length){const W={k:l/(360*111),x:l/2,y:0,l,h:Math.round(l*.43)};W.y=W.h*.6;
   m=`<p class="pm">Les deux pays dans le monde</p>`.replace('Les deux pays',T.length>2?'Les pays concernés':'Les deux pays')+vue(W,F.pays.map(p=>[p,trace(p,plate,W,.9)]).filter(x=>x[1]).map(([p,d])=>`<path class="${cl(p)}" fill-rule="evenodd" d="${d}"/>`).join(''),'Planisphère')}
  return{t:T.map(p=>p.n).join(', '),g:vue(C,s,'Carte : '+T.map(p=>p.n).concat(VL.map(v=>v[0])).join(', '))+m,leg:T.length>1?T.map((p,i)=>[i,p.n]):[],cap:pts.some(x=>!x[2]),note:T.some(p=>p.a==='ISR'||p.a==='PSX')?'Le statut de Jérusalem est disputé.':T.some(p=>p.a==='SAH')?'Le statut du Sahara occidental est disputé.':'',src:'Natural Earth'}}

 async function local(K,l,h,nomV){
  const F=await fond('cartes/'+K.d),chef=F.pays.find(p=>p.n===nomV),la=(chef||F.pays[0]).r[0][0][0][1],P=merc(la),box=p=>boite(p.r.flatMap(a=>a[0]).map(q=>P(q[0],q[1])));
  if(K.q)return rues(K,l,h,F,chef,P);
  const T=K.c.map(c=>F.pays.find(p=>p.a===c[0])).filter(Boolean),S=new Set(T);if(!T.length)throw new Error('lieu');
  let b=T.map(box).reduce(uni);const v=chef&&box(chef),tout=F.pays.map(box).reduce(uni);
  const pres=v&&Math.hypot(mil(v)[0]-mil(b)[0],mil(v)[1]-mil(b)[1])<32;b=pres?uni(b,v):tout;
  const C=cadre(b,l,h,pres?1.25:1.06,26),E=pose(C),L=[];
  const D=F.pays.map(p=>[p,trace(p,P,C,.5)]).filter(x=>x[1]),d=p=>D.find(x=>x[0]===p)?.[1];
  let s=D.filter(x=>!S.has(x[0])).concat(D.filter(x=>S.has(x[0]))).map(([p,z])=>`<path class="pa co${S.has(p)?' p0':p===chef?' chef':''}" d="${z}"/>`).join('');
  if(pres){for(const p of T)L.push(nom(E,C,d(p),p.n,'np',18,1));if(chef&&!S.has(chef))L.push(nom(E,C,d(chef),chef.n,'nc',16,1));
   for(const[p,z]of D.filter(x=>!S.has(x[0])&&x[0]!==chef).sort((a,b)=>(b[0].h||0)-(a[0].h||0)).slice(0,30))L.push(nom(E,C,z,p.n,'nv',13,0))}
  else{const m=p=>{const q=mil(box(p));return[q[0]*C.k+C.x,q[1]*C.k+C.y]},X=T.map(p=>[p,m(p)]),c=chef&&m(chef);for(const[,q]of X)E.prend([q[0]-9,q[1]-9,q[0]+9,q[1]+9]);if(c)E.prend([c[0]-5,c[1]-5,c[0]+5,c[1]+5]);
   for(const[p,q]of X){s+=rond(...q);L.push(ville(E,C,p.n,q[0],q[1],'vv',17,9,1))}if(c&&!S.has(chef)){s+=capitale(...c);L.push(ville(E,C,chef.n,c[0],c[1],'vc',15,5,1))}
   for(const p of F.pays.filter(p=>!S.has(p)&&p!==chef&&p.h>7000).sort((a,b)=>b.h-a.h).slice(0,7)){const q=m(p);L.push(ville(E,C,p.n,q[0],q[1],'nv',13,1,0))}}
  return{t:T.map(p=>p.n).join(', '),g:vue(C,s+L.join(''),'Carte : '+T.map(p=>p.n).join(', ')),leg:[],src:'IGN'}}

 // Quartier : plan des rues de l'IGN, du centre-ville au quartier
 async function rues(K,l,h,F,chef,P){
  const[n,la,lo]=K.q,c=chef?mil(boite(chef.r[0][0])):[lo,la],q=P(lo,la),z=P(...c),b=uni([...q,...q],[...z,...z]),C=cadre(b,l,h,1.7,6.5),N=8192,k=KM*Math.cos(chef?chef.r[0][0][0][1]*R:la*R)*2*Math.PI/N,cote=k*C.k;
  const col=x=>((x-C.x)/C.k)/k+N/2,lig=y=>((y-C.y)/C.k)/k+N/2,J=[];for(let i=Math.floor(col(0));i<=col(l);i++)for(let j=Math.floor(lig(0));j<=lig(h);j++)J.push([i,j]);
  const im=await Promise.all(J.map(async([i,j])=>{try{const r=await garde(`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX=13&TILEROW=${j}&TILECOL=${i}`);return`<image href="${URL.createObjectURL(await r.blob())}" x="${((i-N/2)*k*C.k+C.x).toFixed(2)}" y="${((j-N/2)*k*C.k+C.y).toFixed(2)}" width="${(cote+.4).toFixed(2)}" height="${(cote+.4).toFixed(2)}"/>`}catch{return''}}));
  const X=q[0]*C.k+C.x,Y=q[1]*C.k+C.y,r=Math.max(26,.75*C.k),E=pose(C);E.prend([X-r,Y-r*.5,X+r,Y+r*.5]);
  const w=large(n,18,800)+22,y=Y-r-22>8?Y-r-22:Y+r+22,x=borne(X,w/2+8,l-w/2-8);
  return{t:n,g:vue(C,(chef&&!im.some(Boolean)?`<path class="pa p0 seul" d="${trace(chef,P,C)}"/>`:'')+`<g class="ign">${im.join('')}</g><circle class="pzon" cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${r.toFixed(1)}"/><rect class="pruban" x="${(x-w/2).toFixed(1)}" y="${(y-15).toFixed(1)}" width="${w.toFixed(1)}" height="30" rx="15"/>${texte(n,x,y+6.2,'nr',18)}`,'Plan : '+n),leg:[],src:'IGN'}}
 return{dessine:(K,l,h,v)=>K.d?local(K,l,h,v):monde(K,l,h),avance:K=>{fond('monde').catch(()=>{});if(K)fond('cartes/'+K).catch(()=>{})}}})();
