// Carte animée des précipitations : images horaires préparées par outils/pluie.py, colorées et fondues entre elles ici
const PLUIE=(()=>{
const{l:L,h:H,terre,front,villes}=CARTE,el=document.createElement('div');el.className='carte';
const gros={Paris:1,Londres:1,Madrid:1,Rome:1,Berlin:1},gauche={Bruxelles:1,Toulouse:1};
// Même projection que outils/pluie.py. La ville du lecteur est mise en avant ; les voisines trop proches s'effacent
const merc=f=>Math.log(Math.tan(Math.PI/4+f*Math.PI/360)),MN=merc(54.5),MS=merc(33.5);
function ville(v){const X=Math.round((v.lon+13)/33*L*10)/10,Y=Math.round((MN-merc(v.lat))/(MN-MS)*H*10)/10;
 el.querySelector('.noms').innerHTML=villes.filter(([n,x,y])=>n!==v.nom&&!(Math.abs(x-X)<46&&Math.abs(y-Y)<11)&&Math.hypot(x-X,y-Y)>15).map(([n,x,y])=>`<circle cx="${x}" cy="${y}" r="1.900"/><text class="${gros[n]?'g':''}" x="${x+(gauche[n]?-4:4)}" y="${y+(n==='Barcelone'?9:-2)}" ${gauche[n]?'text-anchor="end"':''}>${n}</text>`).join('')+`<circle class="halo" cx="${X}" cy="${Y}" r="8"/><circle class="moi" cx="${X}" cy="${Y}" r="4.200"/><text class="g" x="${X-9}" y="${Y+4}" text-anchor="end"></text>`;el.querySelector('.noms').lastChild.textContent=v.nom}
el.innerHTML=`<div class="cadre"><svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="terre" d="${terre}"/></svg><canvas width="${L}" height="${H}" role="img" aria-label="Carte animée des précipitations prévues"></canvas><svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="front" d="${front}"/><g class="noms"></g></svg><p class="quand"></p><p class="att">Chargement de la carte…</p></div>
<div class="cmd"><button data-pluie aria-label="Lecture"></button><input type="range" min="0" step="0.05" value="0" aria-label="Heure de la prévision"></div><div class="ech"><span>faible</span><i></i><span>forte</span></div>`;
const cv=el.querySelector('canvas'),cx=cv.getContext('2d'),sl=el.querySelector('input'),bt=el.querySelector('button'),qd=el.querySelector('.quand'),att=el.querySelector('.att');
// Palette : transparent, bleu clair, bleu, violet, rose, orangé
const S=[[0,150,205,245,0],[.1,150,205,245,0],[.24,150,205,245,150],[.45,78,152,246,225],[.62,84,104,238,235],[.76,170,98,216,240],[.9,226,96,150,245],[1,250,176,72,250]],LUT=new Uint8ClampedArray(1024);
for(let i=0;i<256;i++){const v=i/255,k=Math.max(1,S.findIndex(s=>s[0]>=v)),[a,b]=[S[k-1],S[k]],f=(v-a[0])/(b[0]-a[0]);for(let c=0;c<4;c++)LUT[i*4+c]=a[c+1]+(b[c+1]-a[c+1])*f}
let D=null,F=null,pos=0,min=0,play=false,vis=false,raf=0,last=0,lu=0,out=cx.createImageData(L,H);
function trace(){
 if(!F)return;const i=Math.min(D.n-1,Math.floor(pos)),j=Math.min(D.n-1,i+1),f=pos-i,A=F[i],B=F[j],o=out.data;
 for(let k=0,q=0;k<A.length;k++,q+=4){const v=(A[k]+(B[k]-A[k])*f|0)*4;o[q]=LUT[v];o[q+1]=LUT[v+1];o[q+2]=LUT[v+2];o[q+3]=LUT[v+3]}
 cx.putImageData(out,0,0);
 const t=(D.debut+Math.round(pos)*3600)*1e3,h=Math.round((t-Date.now())/36e5),d=new Date(t);
 qd.textContent=(h<=0?'Maintenant':`Dans ${h} heure${h>1?'s':''}`)+` · ${d.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'short'})} ${+d.toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).slice(11,13)} h`;
 sl.value=pos;sl.style.setProperty('--p',(pos-min)/((D.n-1-min)||1)*100+'%')}
function boucle(n){raf=0;if(!play||!vis||!F)return;if(n-last>45){const dt=Math.min(120,n-last);last=n;pos+=dt/480;if(pos>D.n-1+2)pos=min;const p=pos;pos=Math.min(p,D.n-1);trace();pos=p}raf=requestAnimationFrame(boucle)}
function lance(x){play=x;bt.innerHTML=x?'<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>':'<svg width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M4 2l10 6-10 6z"/></svg>';bt.setAttribute('aria-label',x?'Pause':'Lecture');if(x&&!raf){last=performance.now();raf=requestAnimationFrame(boucle)}}
async function charge(){
 if(Date.now()-lu<18e5)return;lu=Date.now();
 try{const r=await fetch('pluie.json',{cache:'no-cache'});if(!r.ok)throw 0;const d=await r.json();if(D&&D.debut===d.debut){trace();return}
  const im=new Image();im.src=`pluie.png?${d.debut}`;await im.decode();const c=document.createElement('canvas');c.width=L;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),N=[];
  for(let i=0;i<d.n;i++){x.drawImage(im,0,-i*H);const z=x.getImageData(0,0,L,H).data,g=new Uint8Array(L*H);for(let k=0;k<g.length;k++)g[k]=z[k*4];N.push(g)}
  D=d;F=N;min=Math.max(0,Math.min(D.n-2,Math.floor((Date.now()/1e3-D.debut)/3600)));pos=min;sl.min=min;sl.max=D.n-1;att.hidden=true;trace();lance(!matchMedia('(prefers-reduced-motion:reduce)').matches)}
 catch{lu=0;if(!F){att.hidden=false;att.textContent='La carte est indisponible pour le moment.'}}}
bt.onclick=()=>{if(F)lance(!play)};
sl.oninput=()=>{lance(false);pos=+sl.value;trace()};
new IntersectionObserver(E=>{vis=E[0].isIntersecting;if(vis){charge();if(play&&!raf){last=performance.now();raf=requestAnimationFrame(boucle)}}}).observe(el);
lance(false);return{el,charge,ville}})();
