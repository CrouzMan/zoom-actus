// Carte de pluie détaillée autour de la ville, sur 24 heures : images préparées chaque heure par outils/region.py (branche « pluie »).
// Deux vues : « Ma région » (ici) et « Europe » (pluie.js). Hors de la zone préparée, seule l'Europe s'affiche.
const RADAR=(()=>{
const SRC='https://raw.githubusercontent.com/CrouzMan/zoom-actus/pluie/',CALME=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=document.createElement('div');el.innerHTML='<div class="card seg vues" hidden><button data-vue="region">Ma région</button><button data-vue="europe">Europe</button></div><div class="lieu"></div>';
const vues=el.querySelector('.vues'),lieu=el.querySelector('.lieu'),R=document.createElement('div');R.className='carte region';
const JOUE='<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M4 2l10 6-10 6z"/></svg>',PAUSE='<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>';
const merc=f=>Math.log(Math.tan(Math.PI/4+f*Math.PI/360))*180/Math.PI,ech=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),nb=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:x<10?1:0});
let V=null,D=null,F=[],NG=[],G=[],vue='region',pos=0,min=0,play=false,vis=false,raf=0,last=0,lu=0,jet=0,cv,cx,im,px,sl,bt,qd,ici,cb,L,H,B;
try{vue=localStorage.getItem('zoom-pluie')||'region'}catch{}
// Couleurs, du bleu au violet, sur la même échelle que les images (logarithmique, en mm/h)
const PAL=[[.05,92,84,190,0],[.1,92,84,190,120],[.3,66,110,190,190],[.8,52,150,170,215],[2,70,190,125,230],[4,160,212,84,238],[8,240,214,70,245],[15,246,160,56,248],[30,226,78,70,250],[60,150,40,120,252]],LUT=new Uint32Array(256);
function palette(){const n=x=>Math.log(x/D.seuil)/Math.log(D.maxi/D.seuil)*D.pas6;for(let i=0;i<256;i++){if(!i)continue;let k=PAL.findIndex(s=>n(s[0])>=i);if(k<1)k=k?PAL.length-1:1;const a=PAL[k-1],b=PAL[k],f=Math.min(1,Math.max(0,(i-n(a[0]))/(n(b[0])-n(a[0])))),c=[1,2,3,4].map(j=>a[j]+(b[j]-a[j])*f);LUT[i]=(c[3]&255)<<24|(c[2]&255)<<16|(c[1]&255)<<8|c[0]&255}}
const mmh=v=>v<2?0:D.seuil*Math.pow(D.maxi/D.seuil,v/D.pas6);
const dedans=()=>{if(!D||!V)return false;const x=(V.lon-D.ouest)*100,y=(D.haut-merc(V.lat))*100;return x>40&&x<D.l-40&&y>40&&y<D.h-40};
function monte(){
 L=D.l;H=D.h;const X=(V.lon-D.ouest)*100,Y=(D.haut-merc(V.lat))*100,q=(s,x)=>Math.log(s/D.seuil)/Math.log(D.maxi/D.seuil)*100;
 const N=D.villes.filter(([n,x,y])=>n!==V.nom&&Math.hypot(x-X,y-Y)>17);
 R.innerHTML=`<div class="cadre"><svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="terre" d="${D.terre}"/><path class="riv" d="${D.riv}"/></svg><canvas width="${L*2}" height="${H*2}" role="img" aria-label="Carte animée des pluies prévues autour de ${ech(V.nom)}"></canvas><svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="depts" d="${D.dep}"/><path class="front" d="${D.terre}"/>${N.map(([n,x,y,g])=>`<circle cx="${x}" cy="${y}" r="2"/><text x="${g?x-5:x+5}" y="${y+4}"${g?' text-anchor="end"':''}>${ech(n)}</text>`).join('')}<circle class="halo" cx="${X}" cy="${Y}" r="9"/><circle class="moi" cx="${X}" cy="${Y}" r="4.800"/><text class="g" x="${X+10}" y="${Y+5}">${ech(V.nom)}</text></svg><p class="quand"></p><p class="ici"></p></div>
 <div class="cmd"><button data-pluie aria-label="Lecture"></button><div class="rail"><svg class="courbe" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"></svg><input type="range" min="0" step="0.1" value="0" aria-label="Heure de la prévision"><div class="hrs"></div></div></div>
 <div class="ech2"><i style="background:linear-gradient(90deg,${PAL.slice(1).map(c=>`rgb(${c[1]},${c[2]},${c[3]}) ${q(c[0]).toFixed(0)}%`).join()})"></i><span class="gr">${[.1,.5,2,8,30].map(s=>`<b style="left:${q(s).toFixed(1)}%">${nb(s)}</b>`).join('')}</span><small>mm/h</small></div>
 <p class="lo nr">Prévision de Météo-France, calculée à ${heure(D.run)}. Plus précise sur les 6 premières heures.</p>`;
 cv=R.querySelector('canvas');cx=cv.getContext('2d');im=cx.createImageData(L*2,H*2);px=new Uint32Array(im.data.buffer);B=new Uint8Array(L*H);sl=R.querySelector('input');bt=R.querySelector('button');qd=R.querySelector('.quand');ici=R.querySelector('.ici');cb=R.querySelector('.courbe');
 bt.onclick=()=>{if(F.length)lance(!play)};sl.oninput=()=>{lance(false);pos=Math.min(+sl.value,F.length-1);trace()};bouton()}
const heure=t=>{const s=new Date(t*1e3).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'2-digit'}).split(':');return+s[0]+' h'+(s[1]==='00'?'':' '+s[1])};
function trace(){
 if(!F.length)return;const i=Math.min(F.length-1,Math.floor(pos)),j=Math.min(F.length-1,i+1),f=(pos-i)*256|0,a=F[i],b=F[j],W=L*2;
 for(let k=0;k<B.length;k++){const u=a[k];B[k]=u+((b[k]-u)*f>>8)}
 // Agrandissement adouci avant la mise en couleur : les contours restent nets
 for(let y=0,o=0;y<H*2;y++){const p=(y>>1)*L,q=Math.min(H-1,Math.max(0,(y>>1)+(y&1?1:-1)))*L;
  for(let x=0;x<L;x++){const g=x?x-1:0,d=x<L-1?x+1:x,A=B[p+x]*3+B[q+x],G1=B[p+g]*3+B[q+g],D1=B[p+d]*3+B[q+d];px[o++]=LUT[A*3+G1+8>>4];px[o++]=LUT[A*3+D1+8>>4]}}
 cx.putImageData(im,0,0);
 const n=NG[pos-i<.5?i:j];if(n){cx.strokeStyle='#fff';cx.lineWidth=2;cx.globalAlpha=.85;cx.beginPath();for(const k of n){if(B[k]<6)continue;const x=k%L*2,y=(k/L|0)*2;for(let r=0;r<3;r++){const c=Math.cos(r*Math.PI/3)*6,s=Math.sin(r*Math.PI/3)*6;cx.moveTo(x-c,y-s);cx.lineTo(x+c,y+s)}}cx.stroke();cx.globalAlpha=1}
 const t=D.debut+Math.round(pos)*D.pas,m=Math.round((t-Date.now()/1e3)/900)*15,d=new Date(t*1e3),r=G[Math.round(pos)]||0;
 qd.textContent=(m<15?'Maintenant':'Dans '+(m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'')))+' · '+(d.toDateString()===new Date().toDateString()?'':d.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'short'})+' ')+heure(t);
 ici.textContent=V.nom+(r<.1?' : pas de pluie':' : '+(r<2?'faible':r<8?'modérée':'forte')+', '+nb(r)+' mm/h');
 sl.value=pos;sl.style.setProperty('--p',(pos-min)/((D.n-1-min)||1)*100+'%')}
// Pluie prévue sur la ville, heure par heure, au-dessus du curseur
function courbe(){const n=D.n-1-min,w=100/n;let s='';for(let i=min;i<F.length;i++){const r=G[i];if(r<.1)continue;const h=3+27*Math.min(1,Math.log(r/.1)/Math.log(200));s+=`<rect x="${((i-min-.5)*w).toFixed(2)}" y="${(30-h).toFixed(1)}" width="${(w*1.03).toFixed(2)}" height="${h.toFixed(1)}"/>`}cb.innerHTML=s;
 let t='';for(let i=min+6;i<D.n-5;i++){const h=+new Date((D.debut+i*D.pas)*1e3).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'2-digit'}).replace(':00','').replace(/.*:.*/,'x');if(h%6===0)t+=`<b style="left:${((i-min)*w).toFixed(1)}%">${h} h</b>`}R.querySelector('.hrs').innerHTML='<b style="left:0">Maint.</b>'+t;
 sl.min=min;sl.max=D.n-1}
function boucle(n){raf=0;if(!play||!vis||!F.length||vue!=='region')return;if(n-last>40){const dt=Math.min(120,n-last);last=n;pos+=dt/160;if(pos>F.length-1+5)pos=min;const p=pos;pos=Math.min(p,F.length-1);trace();pos=p}raf=requestAnimationFrame(boucle)}
function relance(){if(play&&!raf){last=performance.now();raf=requestAnimationFrame(boucle)}}
function bouton(){bt.innerHTML=play?PAUSE:JOUE;bt.setAttribute('aria-label',play?'Pause':'Lecture')}
function lance(x){play=x;bouton();relance()}
async function planche(k,d){const i=new Image();i.crossOrigin='anonymous';i.src=`${SRC}region-${d.debut}-${k}.webp`;await i.decode();const c=document.createElement('canvas');c.width=d.l*d.col;c.height=d.h*d.lig;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const o=[],g=d.col*d.lig;
 for(let n=0;n<g&&k*g+n<d.n;n++){const z=x.getImageData(n%d.col*d.l,(n/d.col|0)*d.h,d.l,d.h).data,a=new Uint8Array(d.l*d.h),s=[];for(let q=0;q<a.length;q++)a[q]=z[q*4];for(let y=8;y<d.h;y+=15)for(let w=8+(y%2)*7;w<d.l;w+=15)if(z[(y*d.l+w)*4+1]>127)s.push(y*d.l+w);o.push([a,s])}
 c.width=0;return o}
const ajoute=(o,d)=>{const X=Math.round((V.lon-d.ouest)*100),Y=Math.round((d.haut-merc(V.lat))*100);for(const[a,s]of o){F.push(a);NG.push(s);let m=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)m+=mmh(a[(Y+y)*d.l+X+x]);G.push(m/9)}};
async function charge(force){
 if(!force&&Date.now()-lu<6e5)return;lu=Date.now();const j=++jet;
 try{const r=await fetch(SRC+'region.json?'+Math.floor(Date.now()/3e5));if(!r.ok)throw 0;const d=await r.json();if(j!==jet)return;if(Date.now()/1e3-d.debut>12*3600)throw 0;
  if(D&&D.debut===d.debut&&F.length===d.n){montre();return}
  const p=await planche(0,d);if(j!==jet)return;const avant=D?.debut,ou=D&&F.length?D.debut+pos*D.pas:0,lisait=play;D=d;F=[];NG=[];G=[];palette();montre();if(!dedans())return;
  monte();ajoute(p,d);min=Math.max(0,Math.min(d.n-8,Math.round((Date.now()/1e3-d.debut)/d.pas)));pos=avant&&!lisait?Math.min(F.length-1,Math.max(min,(ou-d.debut)/d.pas)):min;
  courbe();trace();lance(avant?lisait:!CALME);
  for(let k=1;k*d.col*d.lig<d.n;k++){const o=await planche(k,d);if(j!==jet)return;ajoute(o,d);courbe();if(min>=F.length-25)trace()}
 }catch{lu=Date.now()-54e4;if(!F.length)montre()}}
// Choix de la vue
function montre(){const ok=dedans(),v=ok?vue:'europe';vues.hidden=!ok;for(const b of vues.children)b.setAttribute('aria-pressed',b.dataset.vue===v);const x=v==='region'?R:PLUIE.el;if(lieu.firstChild!==x)lieu.replaceChildren(x);relance()}
vues.onclick=e=>{const v=e.target.dataset?.vue;if(!v)return;vue=v;try{localStorage.setItem('zoom-pluie',v)}catch{}montre()};
function ville(v){const neuve=V&&(V.lat!==v.lat||V.lon!==v.lon);V=v;PLUIE.ville(v);if(neuve&&D){D=null;F=[];if(vis)charge(true)}montre()}
lieu.append(PLUIE.el);
new IntersectionObserver(E=>{vis=E[0].isIntersecting;if(vis){charge();relance()}}).observe(el);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis)charge()});
return{el,ville}})();
