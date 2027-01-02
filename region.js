// Cartes détaillées autour de la ville, sur 24 heures : pluie et vent, préparées chaque heure par outils/region.py (branche « pluie »).
// Le bouton « Europe », en bas à droite de la pluie, ouvre la carte large (pluie.js). Hors de la zone préparée, seule celle-ci s'affiche.
const RADAR=(()=>{
const SRC='https://raw.githubusercontent.com/CrouzMan/zoom-actus/pluie/',CALME=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=document.createElement('div');el.innerHTML='<div class="card seg vues" hidden><button data-vue="pluie">Pluie</button><button data-vue="vent">Vent</button></div><div class="lieu"></div>';
const vues=el.querySelector('.vues'),lieu=el.querySelector('.lieu');
const JOUE='<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M4 2l10 6-10 6z"/></svg>',PAUSE='<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>';
const merc=f=>Math.log(Math.tan(Math.PI/4+f*Math.PI/360))*180/Math.PI,ech=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),nb=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:x<10?1:0}),borne=(x,a,b)=>Math.min(b,Math.max(a,x));
const PAR={timeZone:'Europe/Paris'},jour=d=>d.toLocaleDateString('fr-FR',PAR),horloge=d=>{const s=d.toLocaleTimeString('fr-FR',{...PAR,hour:'numeric',minute:'2-digit'}).split(':');return+s[0]+' h'+(s[1]==='00'?'':' '+s[1])};
// Heure de la prévision ; le jour n'est rappelé que si ce n'est pas aujourd'hui
const quand=t=>{const d=new Date(t*1e3);return(jour(d)===jour(new Date())?'':d.toLocaleDateString('fr-FR',{...PAR,weekday:'short'})+' ')+horloge(d)};
let V=null,D=null,vue='pluie',europe=false,vis=false,lu=0,jet=0;
try{vue=localStorage.getItem('zoom-carte')==='vent'?'vent':'pluie'}catch{}
const place=d=>[(V.lon-d.ouest)*100,(d.haut-merc(V.lat))*100],dedans=()=>{if(!D||!V)return false;const[x,y]=place(D);return x>40&&x<D.l-40&&y>40&&y<D.h-40};
async function planche(nom,d,lit){const i=new Image();i.crossOrigin='anonymous';i.src=SRC+nom;await i.decode();const c=document.createElement('canvas');c.width=d.l*d.col;c.height=d.h*d.lig;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const o=[];
 for(let n=0;n<d.col*d.lig;n++){const a=lit(()=>x.getImageData(n%d.col*d.l,(n/d.col|0)*d.h,d.l,d.h).data,n);if(!a)break;o.push(a)}c.width=0;return o}
// Table de couleurs : [valeur, rouge, vert, bleu, opacité], placées par n()
const table=(P,n)=>{const T=new Uint32Array(256);for(let i=1;i<256;i++){let k=P.findIndex(s=>n(s[0])>=i);if(k<1)k=k?P.length-1:1;const a=P[k-1],b=P[k],f=borne((i-n(a[0]))/(n(b[0])-n(a[0])),0,1),c=[1,2,3,4].map(j=>a[j]+(b[j]-a[j])*f);T[i]=(c[3]&255)<<24|(c[2]&255)<<16|(c[1]&255)<<8|c[0]&255}return T};
// Agrandit deux fois en adoucissant, puis colore : les contours restent nets
function peint(B,L,H,T,px){for(let y=0,o=0;y<H*2;y++){const p=(y>>1)*L,q=borne((y>>1)+(y&1?1:-1),0,H-1)*L;
 for(let x=0;x<L;x++){const g=x?x-1:0,d=x<L-1?x+1:x,A=B[p+x]*3+B[q+x],G=B[p+g]*3+B[q+g],E=B[p+d]*3+B[q+d];px[o++]=T[A*3+G+8>>4];px[o++]=T[A*3+E+8>>4]}}}

// Une carte : fond, calque animé, curseur et légende. c décrit ce qui change entre pluie et vent
function carte(c){
 const R=document.createElement('div');R.className='carte region '+c.nom;let F=[],G=[],d=null,pos=0,min=0,play=false,raf=0,last=0,cv,cx,im,px,sl,bt,qd,ici,cb;
 const S={R,get n(){return F.length},get d(){return d}};
 function bouton(){bt.innerHTML=play?PAUSE:JOUE;bt.setAttribute('aria-label',play?'Pause':'Lecture')}
 function lance(x){play=x;bouton();relance()}
 function relance(){if(!raf&&F.length&&vis&&R.isConnected&&(play||c.vivant&&!CALME)){last=performance.now();raf=requestAnimationFrame(boucle)}}
 function boucle(n){raf=0;if(!vis||!R.isConnected||!F.length)return;const dt=Math.min(120,n-last);
  if(play&&dt>40){last=n;pos+=dt/640*3600/d.pas;if(pos>F.length-1+1)pos=min;const p=pos;pos=Math.min(p,F.length-1);trace();pos=p}else if(!play)last=n;
  c.vivant?.(n);if(play||c.vivant&&!CALME)raf=requestAnimationFrame(boucle)}
 function trace(){if(!F.length)return;const i=borne(Math.floor(pos),0,F.length-1),j=Math.min(F.length-1,i+1),f=pos-i;c.trace(F[i],F[j],f,{cx,im,px,d});
  const k=Math.round(pos*c.sub)/c.sub,a=G[Math.floor(k)],b=G[Math.ceil(k)]||a,r=a.map((x,q)=>x+(b[q]-x)*(k%1));
  qd.textContent=quand(d.debut+k*d.pas);ici.textContent=V.nom+' : '+c.dit(r);sl.value=pos;sl.style.setProperty('--p',(pos-min)/((d.n-1-min)||1)*100+'%');sl.setAttribute('aria-valuetext',qd.textContent+', '+ici.textContent)}
 // Petites barres au-dessus du curseur : ce qui attend la ville
 function courbe(){const n=d.n-1-min,w=100/n;let s='';for(let i=Math.ceil(min);i<F.length;i++){const h=c.barre(G[i]);if(h)s+=`<rect x="${((i-min-.5)*w).toFixed(2)}" y="${(30-h*30).toFixed(1)}" width="${(w*(c.sub>1?.8:1.03)).toFixed(2)}" height="${(h*30).toFixed(1)}"/>`}cb.innerHTML=s;
  const t0=d.debut+min*d.pas,t1=d.debut+(d.n-1)*d.pas;let t=`<b style="left:0">${horloge(new Date(t0*1e3))}</b>`;for(let x=Math.ceil(t0/3600)*3600;x<t1-3000;x+=3600){const h=horloge(new Date(x*1e3));if(parseInt(h)%6===0&&(x-t0)/(t1-t0)>.15)t+=`<b style="left:${((x-t0)/(t1-t0)*100).toFixed(1)}%">${h}</b>`}R.querySelector('.hrs').innerHTML=t;sl.min=min;sl.max=d.n-1;sl.step=.1}
 S.monte=(x,prem)=>{
  const ou=d&&F.length?d.debut+pos*d.pas:0;d=x;play=false;F=[];G=[];c.prepare(d);const{l:L,h:H}=D,[X,Y]=place(D),lg=c.legende;
  R.innerHTML=`<div class="cadre"><svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="terre" d="${D.terre}"/><path class="riv" d="${D.riv}"/></svg><canvas width="${d.l*2}" height="${d.h*2}" role="img" aria-label="${c.titre} autour de ${ech(V.nom)}"></canvas>${c.vivant?`<canvas class="flux" width="${L*2}" height="${H*2}" aria-hidden="true"></canvas>`:''}<svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="depts" d="${D.dep}"/><path class="front" d="${D.terre}"/>${D.villes.filter(([n,x,y])=>n!==V.nom&&Math.hypot(x-X,y-Y)>17).map(([n,x,y,g])=>`<circle cx="${x}" cy="${y}" r="2"/><text x="${g?x-5:x+5}" y="${y+4}"${g?' text-anchor="end"':''}>${ech(n)}</text>`).join('')}<circle class="halo" cx="${X}" cy="${Y}" r="9"/><circle class="moi" cx="${X}" cy="${Y}" r="4.800"/><text class="g" x="${X+10}" y="${Y+5}">${ech(V.nom)}</text></svg><p class="quand"></p><p class="ici"></p>${c.nom==='pluie'?'<button class="bvue" data-large>Europe</button>':''}</div>
  <div class="cmd"><button data-pluie></button><div class="rail"><svg class="courbe" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"></svg><input type="range" min="0" step="0.1" value="0" aria-label="Heure de la prévision"><div class="hrs"></div></div></div>
  <div class="ech2"><i style="background:linear-gradient(90deg,${c.pal.filter(s=>s[4]).map(s=>`rgb(${s[1]},${s[2]},${s[3]}) ${c.pc(s[0]).toFixed(0)}%`).join()})"></i><span class="gr">${lg.map(s=>`<b style="left:${c.pc(s).toFixed(1)}%">${nb(s)}</b>`).join('')}</span><small>${c.unite}</small></div><p class="lo nr">Prévision de Météo-France, calculée à ${horloge(new Date(d.run*1e3))}. ${c.note}</p>`;
  cv=R.querySelector('canvas');cx=cv.getContext('2d');im=cx.createImageData(d.l*2,d.h*2);px=new Uint32Array(im.data.buffer);sl=R.querySelector('input');bt=R.querySelector('[data-pluie]');qd=R.querySelector('.quand');ici=R.querySelector('.ici');cb=R.querySelector('.courbe');c.flux?.(R.querySelector('.flux'));
  bt.onclick=()=>lance(!play);sl.oninput=()=>{play=false;bouton();pos=Math.min(+sl.value,F.length-1);trace();relance()};const eu=R.querySelector('[data-large]');if(eu)eu.onclick=()=>{europe=true;montre()};
  bouton();S.ajoute(prem);min=borne(Math.round((Date.now()/1e3-d.debut)/d.pas*c.sub)/c.sub,0,d.n-3);pos=borne((ou-d.debut)/d.pas,min,F.length-1);courbe();trace();relance()};
 S.ajoute=o=>{const[X,Y]=place(D),x=Math.round(X*d.l/D.l),y=Math.round(Y*d.h/D.h);for(const a of o){F.push(a);G.push(c.ville(a,x,y,d.l))}};
 S.suite=o=>{S.ajoute(o);courbe()};S.relance=relance;S.vide=()=>{F=[];G=[];d=null;R.textContent=''};return S}

// Pluie : échelle logarithmique en mm/h, étoiles pour la neige
const PLUI=(()=>{let T,B,d;const pos=x=>Math.log(x/d.seuil)/Math.log(d.maxi/d.seuil),mmh=v=>v<2?0:d.seuil*Math.pow(d.maxi/d.seuil,v/d.pas6);
 return carte({nom:'pluie',titre:'Pluie prévue',unite:'mm/h',note:'Plus précise sur les 6 premières heures.',sub:1,legende:[.1,.5,2,8,30],pc:x=>pos(x)*100,
 pal:[[.05,92,84,190,0],[.1,92,84,190,120],[.3,66,110,190,190],[.8,52,150,170,215],[2,70,190,125,230],[4,160,212,84,238],[8,240,214,70,245],[15,246,160,56,248],[30,226,78,70,250],[60,150,40,120,252]],
 prepare(x){d=x;T=table(this.pal,v=>pos(v)*d.pas6);B=new Uint8Array(d.l*d.h)},
 ville:([a],X,Y,l)=>{let m=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)m+=mmh(a[(Y+y)*l+X+x]);return[m/9]},
 dit:([r])=>r<.1?'pas de pluie':(r<2?'faible ':r<8?'modérée ':'forte ')+nb(r)+' mm/h',barre:([r])=>r<.1?0:.1+.9*Math.min(1,Math.log(r/.1)/Math.log(200)),
 trace([a,n],[b,m],f,{cx,im,px}){const L=d.l,q=f*256|0;for(let k=0;k<B.length;k++){const u=a[k];B[k]=u+((b[k]-u)*q>>8)}peint(B,L,d.h,T,px);cx.putImageData(im,0,0);
  cx.strokeStyle='#fff';cx.lineWidth=2;cx.globalAlpha=.85;cx.beginPath();for(const k of f<.5?n:m){if(B[k]<6)continue;const x=k%L*2,y=(k/L|0)*2;for(let r=0;r<3;r++){const c=Math.cos(r*Math.PI/3)*6,s=Math.sin(r*Math.PI/3)*6;cx.moveTo(x-c,y-s);cx.lineTo(x+c,y+s)}}cx.stroke();cx.globalAlpha=1}})})();

// Vent : la couleur montre les rafales, les filets suivent la direction et la force du vent moyen
const VENT=(()=>{let T,B,U,W,d,fx,g,P=[],l0=0;const MAX=130,N=520;
 const nait=p=>{p[0]=Math.random()*d.l;p[1]=Math.random()*d.h;p[2]=Math.random()*90;return p};
 function avance(k,coul){const L=d.l,z=fx.width/L;g.strokeStyle=coul;g.lineWidth=2.2;g.lineCap='round';for(const fort of[0,1]){g.globalAlpha=fort?.95:.6;g.beginPath();for(const p of P){const i=(p[1]|0)*L+(p[0]|0),u=U[i],v=W[i],s=Math.abs(u)+Math.abs(v);if((s>28?1:0)!==fort)continue;const x=p[0]+u*k,y=p[1]-v*k;g.moveTo(p[0]*z,p[1]*z);g.lineTo(x*z,y*z);p[0]=x;p[1]=y}g.stroke()}g.globalAlpha=1;for(const p of P)if(--p[2]<0||!(p[0]>=0&&p[0]<L&&p[1]>=0&&p[1]<d.h))nait(p)}
 const encre=()=>document.documentElement.classList.contains('light')?'#1b2536':'#fff';
 return carte({nom:'vent',titre:'Vent prévu',unite:'km/h',note:'La couleur montre les rafales, les filets le sens du vent.',sub:4,legende:[20,40,60,80,100,120],pc:x=>x/MAX*100,
 pal:[[1,92,84,190,150],[15,66,110,190,170],[30,52,150,170,190],[45,70,190,125,205],[60,200,212,80,220],[75,244,186,62,228],[90,236,110,60,235],[110,196,50,90,240],[130,130,40,130,245]],
 prepare(x){d=x;T=table(this.pal,v=>v);const n=d.l*d.h;B=new Uint8Array(n);U=new Float32Array(n);W=new Float32Array(n);P=Array.from({length:N},()=>nait([0,0,0]))},flux(c){fx=c;g=c.getContext('2d')},
 ville:(a,X,Y,l)=>{const i=Y*l+X;return[a[0][i]-128,a[1][i]-128,a[2][i]]},dit:([u,v,r])=>{const s=Math.round(Math.hypot(u,v));return`${s} km/h (rafales ${Math.round(Math.max(s,r))})`},barre:([,,r])=>Math.min(1,r/110),
 trace(a,b,f,{cx,im,px}){for(let k=0;k<B.length;k++){U[k]=a[0][k]+(b[0][k]-a[0][k])*f-128;W[k]=a[1][k]+(b[1][k]-a[1][k])*f-128;B[k]=a[2][k]+(b[2][k]-a[2][k])*f}peint(B,d.l,d.h,T,px);cx.putImageData(im,0,0);
  if(CALME){g.clearRect(0,0,fx.width,fx.height);P.forEach(nait);for(let i=0;i<14;i++)avance(.022,encre())}},
 vivant(n){const dt=Math.min(50,n-l0);if(dt<14)return;l0=n;g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${Math.pow(.9,dt/16).toFixed(3)})`;g.fillRect(0,0,fx.width,fx.height);g.globalCompositeOperation='source-over';avance(.0011*dt,encre())}})})();

const neige=(z,d)=>{const s=[];for(let y=8;y<d.h;y+=15)for(let w=8+(y%2)*7;w<d.l;w+=15)if(z[(y*d.l+w)*4+1]>127)s.push(y*d.l+w);return s};
const litPluie=(d,k)=>planche(`region-${d.debut}-${k}.webp`,d,(f,n)=>{if(k*d.col*d.lig+n>=d.n)return;const z=f(),a=new Uint8Array(d.l*d.h);for(let q=0;q<a.length;q++)a[q]=z[q*4];return[a,neige(z,d)]});
const litVent=(d,v)=>planche(`region-${d.debut}-v.webp`,v,(f,n)=>{if(n>=v.n)return;const z=f(),o=[0,1,2].map(()=>new Uint8Array(v.l*v.h));for(let q=0;q<o[0].length;q++)for(let c=0;c<3;c++)o[c][q]=z[q*4+c];return o});
async function charge(force){
 if(!force&&Date.now()-lu<(D&&!D.vent?6e4:6e5)&&(vue==='vent'&&D?.vent?VENT:PLUI).n)return;lu=Date.now();const j=++jet;
 try{const r=await fetch(SRC+'region.json?'+Math.floor(Date.now()/3e5));if(!r.ok)throw 0;const d=await r.json();if(j!==jet)return;if(Date.now()/1e3-d.debut>12*3600)throw 0;
  if(D?.debut!==d.debut||!D.vent!==!d.vent){D=d;if(!dedans()){montre();return}}
  // Chaque carte n'est téléchargée que si on la regarde ; l'ancienne reste affichée en attendant la nouvelle
  if(vue==='vent'&&d.vent){if(VENT.d?.cle!==d.debut){const p=await litVent(d,d.vent);if(j!==jet)return;VENT.monte({...d.vent,cle:d.debut},p)}}
  else if(PLUI.d?.debut!==d.debut||PLUI.n<d.n){const p=await litPluie(d,0);if(j!==jet)return;PLUI.monte(d,p);montre();for(let k=1;k*d.col*d.lig<d.n;k++){const o=await litPluie(d,k);if(j!==jet)return;PLUI.suite(o)}}
  montre()}catch{if(j===jet){lu=Date.now()-54e4;montre()}}}
function montre(){const ok=dedans()&&!!(PLUI.n||VENT.n),v=D?.vent?vue:'pluie',C=v==='vent'?VENT:PLUI;vues.hidden=!ok||!D.vent;for(const b of vues.children)b.setAttribute('aria-pressed',b.dataset.vue===v);
 retour.hidden=!ok;const x=!ok||v==='pluie'&&europe?PLUIE.el:C.n?C.R:null;if(x&&lieu.firstChild!==x)lieu.replaceChildren(x);C.relance()}
vues.onclick=e=>{const v=e.target.dataset?.vue;if(!v)return;vue=v;europe=false;try{localStorage.setItem('zoom-carte',v)}catch{}montre();charge()};
// Sur la carte d'Europe, le même bouton ramène à la région
const retour=document.createElement('button');retour.className='bvue';retour.textContent='Ma région';retour.hidden=true;retour.onclick=()=>{europe=false;montre();charge()};PLUIE.el.querySelector('.cadre').append(retour);
function ville(v){const neuve=V&&(V.lat!==v.lat||V.lon!==v.lon);V=v;PLUIE.ville(v);if(neuve){PLUI.vide();VENT.vide();D=null;lu=0;if(vis)charge(true)}montre()}
lieu.append(PLUIE.el);
new IntersectionObserver(E=>{vis=E[0].isIntersecting;if(vis){charge();PLUI.relance();VENT.relance()}},{rootMargin:'120px'}).observe(el);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis){charge();PLUI.relance();VENT.relance()}});
return{el,ville}})();
