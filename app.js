{
const $=i=>document.getElementById(i),stage=$('stage');
// Typographie française : apostrophes et espaces insécables
const fr=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';').replace(/'/g,'’').replace(/ ([:;?!»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g,'$1\u00a0').replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>');
const ago=at=>{const m=Math.max(1,Math.round((Date.now()/1000-at)/60));return m<60?`Il y a ${m}\u00a0min`:m<2880?`Il y a ${Math.round(m/60)}\u00a0h`:`Il y a ${Math.round(m/1440)}\u00a0jours`};

const SP={vote:4,bougie:0,paix:1,aide:2,desert:0,volcan:0,parl:5,auto:4,champ:3,foret:3,ia:4,mer:1,rail:5,hop:5,espace:4,japon:2,musee:0,usine:0,tempete:1,maison:3,ecole:2,justice:4,batterie:1,stade:4,cine:4,avion:5,mont:1,fleuve:2,ville:0};
// La photo du média recouvre le dessin ; si elle ne se charge pas, le dessin reste visible
const ph=(svg,img,c='')=>`<span class="ph ${c}">${svg}${img?`<img src="${fr(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:''}</span>`;
const themePic=(h,c)=>ph(pic(h.scene,SP[h.scene]+(h.r%5===4?2:0),h.r%2),h.img,c);
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const p=e.target.parentNode;e.target.remove();if(p?.matches('.mid>.ph'))p.remove()}},true);

// Mise en forme des données
const HUES={'Le Monde':'#24384f','Le Figaro':'#1d5fa8','Libération':'#c3122b','franceinfo':'#a87b00','Le Parisien':'#0d7fb8','BFM':'#0b4ea2','RFI':'#b5232c','France 24':'#0a86b8','20 Minutes':'#2465b5','Les Echos':'#a3312f','Ouest-France':'#c42a30','La Dépêche':'#b3282d','Actu.fr':'#c8472d','L\'Humanité':'#a81e2c','TF1 Info':'#26408f','France 3 Régions':'#1c6ec0','La Croix':'#2b6d8f','Mediapart':'#96272d'};
const hue=n=>HUES[n]||`hsl(${[...n].reduce((x,c)=>(x*31+c.charCodeAt(0))%360,7)} 38% 36%)`;
// Mémoire locale : onglet, thèmes déjà ouverts et réglages
let mem={tab:0,seen:[],known:false,look:'dark',cercles:true,flou:true,duree:0,size:1,start:-1,max:0,free:false,follow:[],hide:[],calm:[],lus:[],model:'best_match',off:[]};
try{const m=JSON.parse(localStorage.getItem('zoom-actu')||'{}');if(m.light&&!m.look)m.look='light';delete m.light;Object.assign(mem,m)}catch{}
const save=()=>{try{localStorage.setItem('zoom-actu',JSON.stringify(mem))}catch{}};
const GEAR=$('gear').innerHTML,VERSION=document.documentElement.dataset.version,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const norm=s=>' '+s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ',has=(s,L)=>{if(!L.length)return false;const n=norm(s);return L.some(k=>n.includes(norm(k).trimEnd()))};
// Applique les réglages : sources, articles payants, mots-clés, nombre de thèmes
const compose=()=>EDITION.tabs.map((t,ti)=>{
 const all=t.themes.map(h=>({...h,arts:h.arts.filter(x=>!mem.off.includes(x.site)&&!(mem.free&&x.acc===2)&&!has(x.title,mem.hide))})).filter(h=>h.arts.length&&!has(`${h.label} ${h.lead} ${h.sum}`,mem.hide)).map(h=>({...h,suivi:has(`${h.label} ${h.lead} ${h.sum} ${h.arts.map(x=>x.title).join(' ')}`,mem.follow)}));
 return{name:t.name,cut:t.themes.length-all.length,themes:all.filter((h,i)=>!mem.max||i<mem.max||h.suivi).map((h,r)=>({...h,fresh:h.fresh&&!mem.calm.includes(h.label),t:ti,r,key:h.label+EDITION.at,articles:h.arts.map((x,i)=>({...x,i,r,scene:h.scene}))}))}});
let tabs=compose();
const FREE='<span class="tag">Gratuit</span>',PAY='<span class="tag pay"><svg width="11" height="13" viewBox="0 0 11 13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="5.5" width="9" height="6.5" rx="1.5"/><path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2"/></svg>Parfois payant</span>';
// Vrai pictogramme du média ; l'initiale colorée ne sert que si l'image manque
const logo=a=>`<span class="logo" style="background:${hue(a.media)}">${fr(a.media.replace(/^(Le|La|Les|L') ?/,'')[0].toUpperCase())}${/^[a-z0-9.-]+$/.test(a.site)?`<img src="logos/${a.site}.png" alt="">`:''}</span>`;
document.addEventListener('load',e=>{if(e.target.parentNode?.className==='logo')e.target.parentNode.classList.add('ok')},true);
const src=a=>`<span class="src">${logo(a)}${fr(a.media)}</span>`;
const meta=a=>`<span class="meta"><span>${ago(a.at)}</span>${a.acc===1?FREE:a.acc===2?PAY:''}</span>`;
const arrow='<svg width="10" height="18" viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 8 8-8 8"/></svg>';


const quand=(o,s=EDITION.at)=>new Date(s*1000).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',...o}),EDIT=quand({hour:'2-digit',minute:'2-digit'});
let level=0,tab=mem.start>=0?mem.start:mem.tab;if(!(tab>=0&&tab<4))tab=0;
let theme=null,W=null,jour=0;
const MAJ=EDITION.maj||EDITION.at;$('day').textContent=quand({hour:'2-digit',minute:'2-digit'},MAJ);
const PASTILLE=h=>`<span class="past" role="button" data-calm="${fr(h.label)}" aria-label="Nouveau sujet, toucher pour retirer la marque"></span>`;
const code=x=>{let n=5381;for(const c of x.media+x.title)n=(n*33^c.charCodeAt(0))>>>0;return n.toString(36)};
const BADGE=h=>`<span class="new" role="button" data-calm="${fr(h.label)}" aria-label="Retirer la marque Nouveau sujet">Nouveau sujet<svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m1 1 7 7M8 1 1 8"/></svg></span>`;
$('tabs').innerHTML='<span class="pill" id="pill"></span>'+tabs.map((t,i)=>`<button role="tab" id="t${i}" aria-controls="l${i}" data-tab="${i}">${t.name}<span class="dot" title="Nouveau sujet"></span></button>`).join('')+'<button role="tab" id="t3" aria-controls="l3" data-tab="3" class="wt"></button>';
const BAS=`<div class="bas"><button data-set>${GEAR}Réglages</button><span>Zoom Actus v${VERSION}</span></div>`;
$('mtabs').innerHTML='<span class="pill"></span>'+[...tabs.map(t=>t.name),''].map((n,i)=>`<button tabindex="-1" class="${i===3?'wt':''}">${n}</button>`).join('');
const dots=()=>tabs.forEach((t,i)=>$('t'+i).querySelector('.dot').hidden=!t.themes.some(h=>h.fresh));
const lists=()=>{tabs.forEach((t,i)=>$('l'+i).innerHTML=(t.themes.length?t.themes.map(h=>`<button class="row${h.fresh?' fresh':''}${mem.seen.includes(h.key)?' seen':''}" style="--i:${Math.min(h.r,7)}" data-theme-id="${i}-${h.r}">${themePic(h)}<span class="ti">${fr(h.lead)}${h.suivi?'<small>Suivi</small>':''}</span><span class="num">${h.r+1}</span>${h.fresh?PASTILLE(h):''}</button>`).join(''):'<p class="note">Aucun thème à afficher avec tes réglages actuels.</p>')+(t.cut?`<p class="note">${t.cut} thème${t.cut>1?'s masqués':' masqué'} par tes réglages.</p>`:'')+`<p class="note">Édition rédigée le ${EDIT}, articles mis à jour le ${quand({hour:'2-digit',minute:'2-digit'},MAJ)}. Articles repérés par Google Actualités. Résumés rédigés par une IA (Claude) à partir de la presse : en cas de doute, l’article d’origine fait foi.</p>`+BAS);dots()};
lists();

// Barres d'onglets (actualités et réglages) : même pastille, même sélection par appui maintenu
const TL={
 news:{box:$('tabs'),root:$('p1'),n:4,get:()=>tab,set(i,w){tab=i;mem.tab=i;save();stage.dataset.tab=i;show('t','l',4,i);pill(TL.news,w)}},
 menu:{box:$('mtabs'),root:$('menu'),n:4,cur:0,get:()=>TL.menu.cur,set(i,w){TL.menu.cur=i;$('menu').className=($('menu').classList.contains('held')?'held ':'')+'c'+i;[...$('mtabs').querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-selected',k===i));pill(TL.menu,w)}},
 set:{box:$('stabs'),root:$('set'),n:4,cur:0,get:()=>TL.set.cur,set(i,w){TL.set.cur=i;show('st','s',4,i);pill(TL.set,w)}}};
function show(t,l,n,i){for(let k=0;k<n;k++){$(l+k).hidden=k!==i;$(t+k).setAttribute('aria-selected',k===i);$(t+k).tabIndex=k===i?0:-1}}
function pill(T,wrap){const p=T.box.querySelector('.pill'),b=T.box.querySelectorAll('button')[T.get()];
 if(wrap){p.style.transition='none';p.style.transform=`translateX(${wrap>0?-140:stage.clientWidth}px)`;p.offsetWidth}
 p.style.cssText=`width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`}
for(const T of Object.values(TL)){new ResizeObserver(()=>pill(T)).observe(T.box);T.set(T.get())}
document.fonts?.ready.then(()=>{pill(TL.news);pill(TL.set)});
if(mem.known)$('hint').style.opacity=0;
stage.addEventListener('scroll',e=>{if(!mem.known&&level===0)$('hint').style.opacity=e.target.scrollTop>160?0:1},{capture:true,passive:true});

function fillTheme(h){
 if(theme===h)return;theme=h;const list=tabs[h.t].themes,nx=list[(h.r+1)%list.length];
 $('b2').textContent=mode==='ess'?'L’essentiel':tabs[h.t].name;$('p2').className='panel c'+h.t;$('n2').textContent=`${h.r+1} sur ${list.length}`;
 $('c2').innerHTML=`<div data-suite><div class="top2">${themePic(h,'hero')}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span></div>${h.fresh?`<p class="alert">${BADGE(h)}Apparu ces dernières 48 heures</p>`:''}<h2>${fr(h.lead)}</h2><p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul>${h.img&&h.credit?`<p class="credit">${h.illus?'Photo d’illustration':'Photo'} : ${h.lien?`<a href="${fr(h.lien)}" target="_blank" rel="noopener noreferrer">${fr(h.credit)}</a>`:fr(h.credit)}</p>`:''}</div><h3>${h.articles.length>1?h.articles.length+' articles':'Un article'} sur cette info</h3>${h.articles.map((a,i)=>`<button class="art${mem.lus.includes(code(a))?' lu':''}" style="--i:${i+1}" data-art="${i}" role="link">${src(a)}<span class="mid"><strong>${fr(a.title)}</strong>${a.img?`<span class="ph"><img src="${fr(a.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`:''}</span>${a.desc?`<span class="ds">${fr(a.desc)}</span>`:''}${meta(a)}${EDITION.maj&&a.at>EDITION.at&&!mem.lus.includes(code(a))?'<span class="past" title="Article arrivé depuis la rédaction des résumés"></span>':''}</button>`).join('')}${list.length>1?`<button class="next" data-next>${themePic(nx)}<span class="nt"><small>${nx.r?'Thème suivant':'Retour au premier thème'}</small><b>${nx.r+1}. ${fr(nx.label)}</b><span>${fr(nx.lead)}</span></span><span class="ng"><i>‹ Précédent</i><i>Suivant ›</i></span></button>`:''}${BAS}`;
 $('c2').scrollTop=0}
// « L'essentiel » : les trois premiers thèmes de chaque onglet, en une phrase
function fillEss(){
 const G=tabs.map((t,i)=>({t,i,L:t.themes.slice(0,3)})).filter(g=>g.L.length);
 $('ce').innerHTML=`<h2>L’essentiel en une minute</h2><p class="lo">Édition du ${EDIT}</p>${G.map(({t,i,L})=>`<section class="c${i}"><h3>${t.name}</h3>${L.map(h=>`<button class="es" data-es="${h.t}-${h.r}">${themePic(h)}<span class="ti">${fr(h.lead)}</span></button>`).join('')}</section>`).join('')}${W?`<section class="c3"><h3>Météo à Toulouse</h3><button class="es" data-es="wx">${WX.icon(W.days[0].kind)}<span class="ti">${WX.TXT[W.days[0].kind]}, de ${WX.deg(W.days[0].min)} à ${WX.deg(W.days[0].max)}. ${W.days[0].say}</span></button></section>`:''}`+BAS;
 $('ce').scrollTop=0}

// Météo
const age=()=>W?Date.now()-W.at:1/0;let wbusy=false;
function wdraw(){
 $('t3').innerHTML=W?`${WX.icon(W.days[0].kind)}${WX.deg(W.cur.temp)}`:WX.icon('part');$('t3').setAttribute('aria-label',W?`Météo à Toulouse : ${WX.TXT[W.days[0].kind]}, ${WX.deg(W.cur.temp)}`:'Météo à Toulouse');$('mtabs').lastChild.innerHTML=$('t3').innerHTML;pill(TL.news);pill(TL.menu);
 $('l3').innerHTML=(W?WX.home(W):`<div class="vide"><p>${wbusy?'Chargement de la météo…':'La météo est injoignable pour le moment.'}</p>${wbusy?'':'<button class="cta" data-wretry>Réessayer</button>'}</div>`)+BAS;$('carte')?.append(PLUIE.el);if(W&&W.days[jour])fillDay(jour)}
PLUIE.temp=t=>WX.temp(W,t);
async function wload(force){
 if(wbusy||!force&&age()<18e5)return;wbusy=true;if(!W)wdraw();const model=mem.model;
 try{const raw=await WX.load(model);W=WX.build(raw);try{localStorage.setItem('zoom-meteo',JSON.stringify(raw))}catch{}}catch{}
 wbusy=false;if(model!==mem.model)return wload(true);wdraw()}
let graphe='temp';
function fillDay(i){ // la frise des jours reste en place pendant qu'on y glisse le doigt
 jour=i;const c=$('cw2');if(!c.querySelector('.frise'))c.innerHTML='<div id="jh"></div><div class="frise" role="slider" tabindex="0" aria-label="Jour affiché" aria-valuemin="1"></div><div id="jb"></div>';
 const f=c.querySelector('.frise');if(f.dataset.at!=W.at){f.dataset.at=W.at;f.innerHTML=WX.frise(W);f.setAttribute('aria-valuemax',W.days.length)}
 $('jh').innerHTML=WX.haut(W,i,graphe);$('jb').innerHTML=WX.bas(W,i)+BAS;[...f.children].forEach((x,k)=>x.classList.toggle('on',k===i));f.setAttribute('aria-valuenow',i+1);f.setAttribute('aria-valuetext',W.days[i].long);$('nw').textContent=`${i+1} sur ${W.days.length}`}
{const c=$('cw2');let id=null;const va=e=>{const f=c.querySelector('.frise'),b=f.getBoundingClientRect(),n=W.days.length,k=Math.max(0,Math.min(n-1,Math.floor((e.clientX-b.left-4)/(b.width-8)*n)));if(k!==jour)fillDay(k)};
 c.addEventListener('pointerdown',e=>{if(!e.isPrimary||!e.target.closest('.frise'))return;id=e.pointerId;c.setPointerCapture(id);c.querySelector('.frise').classList.add('tenu');va(e)});
 c.addEventListener('pointermove',e=>{if(e.pointerId===id)va(e)});
 for(const t of['pointerup','pointercancel','lostpointercapture'])c.addEventListener(t,e=>{if(e.pointerId===id){id=null;c.querySelector('.frise')?.classList.remove('tenu')}})}
try{const raw=JSON.parse(localStorage.getItem('zoom-meteo'));if(raw&&Date.now()-raw.at<432e5)W=WX.build(raw)}catch{}
wdraw();wload();

// Navigation : trois piles de niveaux qui partent du même écran d'accueil
const STACK={news:['p1','p2'].map($),wx:['p1','w2'].map($),ess:['p1','e1','p2'].map($)};let mode='news',panels=STACK.news;
const org=[0,'50% 40%','50% 40%','50% 50%'],opener=[];
function use(k){if(mode===k)return;mode=k;panels=STACK[k];for(const el of Object.values(STACK).flat())if(!panels.includes(el)){el.style.opacity=0;el.inert=true}draw(level)}
// Plongée : la caméra fonce dans la photo du bloc, qui grandit jusqu'à devenir celle de la page. Les deux niveaux partagent la même caméra.
// Seules des transformations et des opacités sont animées : c'est ce que l'iPhone dessine sans saccade.
// VUE[i] = passage entre les niveaux i-1 et i : centre de départ a, centre d'arrivée b, grossissement S, titres t0 et t1
const VUE=[],DUREE=680,visible=r=>r.width>4&&r.bottom>50&&r.top<innerHeight-10;
let restes=[];const menage=()=>{restes.forEach(f=>f());restes=[]};
function source(i){ // l'élément du niveau i-1 d'où sort le niveau i
 const P=panels[i]?.id,R=$(panels[i-1].id);
 return P==='p2'&&theme?R.querySelector(`[data-${i>1?'es':'theme-id'}="${theme.t}-${theme.r}"]`):P==='w2'?R.querySelector(`[data-day="${jour}"]`):P==='e1'?document.querySelector('[data-home]'):opener[i]}
function cadre(i,src){
 if(i<1)return;menage();stage.classList.remove('anim','tap');
 const A=panels[i-1],B=panels[i],T=[A.style.transform,B?.style.transform],f=stage.getBoundingClientRect(),W=f.width,H=f.height,zone=r=>({x:r.left-f.left,y:r.top-f.top,w:r.width,h:r.height});
 A.style.transform='none';if(B)B.style.transform='none';
 const bloc=src||source(i);let e=bloc;
 if(e&&!src&&e.closest('.sc')&&!e.closest('[hidden]')&&!visible(e.getBoundingClientRect())){const c=e.closest('.sc'),u=e.getBoundingClientRect(),v=c.getBoundingClientRect();c.scrollTop+=(u.top+u.height/2-v.top-v.height/2)/(+mem.size||1)}
 e=e&&(e.querySelector('.ph,.wi,svg')||e);
 let r=e?.getBoundingClientRect();if(!r||!visible(r))r={left:W*.35+f.left,top:H*.35+f.top,width:W*.3,height:W*.2};
 const t=B?.querySelector('.hero,.wtop .wi')?.getBoundingClientRect(),ok=t&&visible(t),V=VUE[i]={a:[r.left+r.width/2-f.left,r.top+r.height/2-f.top],b:ok?[t.left+t.width/2-f.left,t.top+t.height/2-f.top]:[W/2,H*.4],S:Math.max(2.4,Math.min(5.5,(ok?t.width:W)/r.width))};
 const t0=B?.id==='p2'&&bloc?.querySelector('.ti'),t1=t0&&B.querySelector('h2');
 if(t0&&t1&&visible(t0.getBoundingClientRect())&&t1.getBoundingClientRect().top>f.top+40)Object.assign(V,{t0:{el:t0,...zone(t0.getBoundingClientRect())},t1:{el:t1,...zone(t1.getBoundingClientRect())}});
 A.style.transform=T[0];if(B)B.style.transform=T[1];draw(level);stage.offsetWidth}
// Fondus calés sur le mouvement : la page apparaît au début de la plongée et ne s'efface qu'à la fin du retour
function fondus(was,n){panels.forEach((el,i)=>{const[d,l]=n===was?[.2,0]:n>was?(i>=n?[.24,.08]:[.01,.68]):(i<=n?[.01,0]:[.24,.36]);el.style.setProperty('--od',d+'s');el.style.setProperty('--ol',l+'s')})}
const etat3=(V,e,avant)=>{const k=V.S**e,t=(k-1)/(V.S-1),c=avant?V.b:V.a,z=avant?k/V.S:k,q=[0,1].map(j=>V.a[j]+(V.b[j]-V.a[j])*t-c[j]*z);return`translate(${q[0].toFixed(2)}px,${q[1].toFixed(2)}px) scale(${z.toFixed(4)})`};
function draw(p){panels.forEach((el,i)=>{const d=Math.max(-1,Math.min(1,i-p)),s=el.style,V=VUE[d>0?i:i+1],e=d>0?1-d:-d;
 s.setProperty('--dim',d<0?-d*.35:0);
 s.transform=d&&V?etat3(V,e,d>0):'translate(0px,0px) scale(1)';
 s.opacity=!d?1:!V?0:d>0?Math.max(0,Math.min(1,e*3.2-.15)):e>=1?0:1})}
// Flou de vitesse : deux copies de la liste, presque transparentes, suivent la caméra avec un léger retard. Elles s'écartent surtout sur les bords.
function trainee(A,V,sens){
 if(!mem.flou||CALM||!V)return;const s=[...A.querySelectorAll('.sc')].find(x=>!x.hidden);if(!s)return;
 const G=[.26,.14].map((o,i)=>{const g=document.createElement('div'),c=s.cloneNode(true);g.className='panel fant';g.setAttribute('aria-hidden','true');g.inert=true;
  c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.querySelectorAll('.carte,.past').forEach(x=>x.remove());c.style.cssText=`position:absolute;left:0;right:0;top:${s.offsetTop}px;height:${s.offsetHeight}px`;
  g.style.cssText=`opacity:${o};--gl:${(i+1)*28}ms;transform:${etat3(V,sens>0?0:1)}`;g.append(c);A.after(g);c.scrollTop=s.scrollTop;return g});
 stage.offsetWidth;restes.push(()=>G.forEach(g=>g.remove()));
 return()=>{G.forEach(g=>{g.style.transform=etat3(V,sens>0?1:0);g.style.opacity=0});setTimeout(()=>G.forEach(g=>g.remove()),1200)}}
// Le titre du bloc glisse jusqu'à sa place dans la page, et inversement
function titre(V,sens,lag){
 if(CALM||!V?.t0)return;const{t0,t1}=V,z=+mem.size||1,g=document.createElement('div'),k=parseFloat(getComputedStyle(t0.el).fontSize)/parseFloat(getComputedStyle(t1.el).fontSize);
 g.className='vol';g.innerHTML=t1.el.innerHTML;g.style.cssText=`width:${t1.w/z}px;zoom:${z};${['fontSize','fontWeight','lineHeight','letterSpacing'].map(p=>p.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+':'+getComputedStyle(t1.el)[p]).join(';')}`;
 stage.append(g);t0.el.style.opacity=t1.el.style.opacity=0;
 const p=[{transform:`translate(${t0.x/z}px,${t0.y/z}px) scale(${k})`},{transform:`translate(${t1.x/z}px,${t1.y/z}px) scale(1)`}],fin=()=>{g.remove();t0.el.style.opacity=t1.el.style.opacity=''};
 restes.push(fin);g.animate(sens>0?p:p.reverse(),{duration:DUREE,delay:lag,easing:'cubic-bezier(.6,0,.2,1)',fill:'both'}).onfinish=fin}
// Rebond : la page dépasse d'un rien sa taille, puis se pose
function rebond(el,sens,lag){
 if(CALM)return;const w=stage.clientWidth/2,h=stage.clientHeight/2,q=s=>({scale:String(s),translate:`${(1-s)*w}px ${(1-s)*h}px`});
 el.animate([q(1),{...q(sens>0?1.026:.976),offset:.36},{...q(sens>0?.995:1.005),offset:.72},q(1)],{duration:460,delay:lag,easing:'ease-in-out'})}
// Onde sur l'eau : des anneaux de verre s'élargissent juste avant le zoom (ou se resserrent au retour)
function ring(o,out){if(CALM||!mem.cercles)return;const[x,y]=(o||'50% 50%').split(' '),f=[{transform:'scale(.06)',opacity:0},{transform:'scale(.35)',opacity:1,offset:.18},{transform:'scale(1)',opacity:0}];
 [[1,0],[.74,90],[.5,180]].forEach(([k,delay])=>{const r=document.createElement('i');r.className='ring';r.style.cssText=`left:${x};top:${y};--d:${Math.round(stage.clientHeight*1.5*k)}px`;stage.append(r);r.animate(out?[...f].reverse().map((x,i)=>({...x,offset:[0,.7,1][i]})):f,{duration:760,delay,easing:'cubic-bezier(.2,.6,.35,1)',fill:'backwards'}).onfinish=()=>r.remove()})}
function settle(n,focus,tap){
 const was=level;if(n<was&&(tap||!stage.classList.contains('suit')))cadre(was);stage.classList.remove('suit');menage();fondus(was,n);const V=VUE[Math.max(n,was)],bouge=n!==was,sens=n-was,lag=tap&&mem.cercles?130:0;stage.style.setProperty('--lag',lag+'ms');const suite=tap&&bouge&&trainee(panels[Math.min(n,was)],V,sens);stage.classList.toggle('tap',!!tap);stage.classList.add('anim');level=n;if(tap&&n!==was)ring(org[Math.max(n,was)],n<was);draw(n);suite&&suite();if(tap&&bouge)titre(V,sens,lag);if(bouge)rebond(panels[n],sens,lag+DUREE*(tap?.8:.5));
 panels.forEach((el,i)=>el.inert=i!==n);
 if(n>0){if(!mem.known){mem.known=true;$('hint').style.opacity=0}if(panels[n].id==='p2')mark();save()}
 if(focus)(n<was&&opener[n+1]?.isConnected?opener[n+1]:panels[n].querySelector('.back')||$('t'+tab)).focus({preventScroll:true})}
function mark(){if(!mem.seen.includes(theme.key))mem.seen=[...mem.seen,theme.key].slice(-150);document.querySelector(`[data-theme-id="${theme.t}-${theme.r}"]`)?.classList.add('seen')}
const at=()=>panels[level].id;
function prepare(el){ // remplit le niveau suivant à partir du bloc touché ; 'open' pour un article
 if(!el)return false;const D=el.dataset,P=at(),th=s=>{const[t,r]=s.split('-');fillTheme(tabs[t].themes[r])};let ok=true;
 if(P==='p1'&&D.themeId){{if(mode==='ess')theme=null;use('news')}th(D.themeId)}
 else if(P==='p1'&&'home'in D){use('ess');fillEss();wload()}
 else if(P==='p1'&&D.day&&W){use('wx');graphe='temp';fillDay(+D.day);$('cw2').scrollTop=0}
 else if(P==='e1'&&D.es&&D.es!=='wx'){theme=null;th(D.es)}
 else if(P==='p2'&&D.art)ok='open';
 else ok=false;
 if(ok){opener[level+1]=el;const b=el.getBoundingClientRect(),f=stage.getBoundingClientRect(),c=(a,z)=>Math.round(Math.max(0,Math.min(1,a/z))*100)+'%';org[level+1]=`${'home'in D?c(b.left+b.width/2-f.left,f.width):'50%'} ${c(b.top+b.height/2-f.top,f.height)}`;stage.classList.remove('anim','tap');cadre(level+1,'home'in D?null:el);draw(level)}
 return ok}
// Article : le zoom continue puis la page du média s'ouvre ; au retour, l'écran est remis en place
let vol=0;
function atterrir(){clearTimeout(vol);vol=0;busy=false;stage.classList.remove('anim','tap');draw(level)}
function launch(a,tap){
 if(busy)return;busy=true;fondus(level,level+1);stage.style.setProperty('--lag',tap&&mem.cercles?'130ms':'0ms');stage.classList.toggle('tap',!!tap);stage.classList.add('anim');if(tap)ring(org[level+1]);draw(level+1);toast(`Ouverture sur ${fr(a.media)}…`);
 if(!mem.lus.includes(code(a))){mem.lus=[...mem.lus,code(a)].slice(-500);save()}
 const b=$('c2').querySelector(`[data-art="${a.i}"]`);b?.classList.add('lu');b?.querySelector('.past')?.remove();
 try{sessionStorage.setItem('retour',theme.key)}catch{}
 setTimeout(()=>{location.href=a.url;vol=setTimeout(atterrir,1800)},CALM?0:tap?420:260)}
addEventListener('pageshow',e=>{if(e.persisted)atterrir()});
// Bloc « suivant » : change de thème ou de jour sans changer de niveau
let busy=false;
function go(s,k){
 if(busy)return;const el=panels[level].querySelector('.sc'),b=el.querySelector('.next'),P='perspective(900px) ',near={transform:P+'translateZ(420px) rotateY(16deg)',opacity:0},far={transform:P+'translateZ(-1100px) rotateY(-32deg)',opacity:0},cur={transform:el.style.transform||P+'translateZ(0) rotateY(0)',opacity:el.style.opacity||1};
 const swap=()=>{if(at()==='p2'){const L=tabs[theme.t].themes;fillTheme(L[(theme.r+s+L.length)%L.length]);mark();save()}else fillDay((jour+s+W.days.length)%W.days.length);el.scrollTop=0;el.style.transform=el.style.opacity='';busy=false};
 if(CALM)return swap();busy=true;if(!k)ring('50% 62%',s<0);
 el.animate([cur,s>0?near:far],{duration:210,delay:k?0:110,easing:'cubic-bezier(.5,0,.9,.6)',fill:'both'}).finished.then(x=>{swap();x.cancel();el.animate([s>0?far:near,{transform:P+'translateZ(0) rotateY(0)',opacity:1}],{duration:460,easing:'cubic-bezier(.16,1,.3,1)'})})}

// Marque « Nouveau sujet » : un toucher la retire, avec retour possible
let undo=null,tt=0;
function toast(s,f,n='Annuler'){undo=f;$('toast').innerHTML=`<span>${s}</span>${f?`<button data-undo>${n}</button>`:''}`;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),f?5000:2600)}
function calm(label){
 mem.calm=[...mem.calm,label].slice(-80);save();
 for(const h of tabs.flatMap(t=>t.themes))if(h.label===label){h.fresh=0;document.querySelector(`[data-theme-id="${h.t}-${h.r}"]`)?.classList.remove('fresh')}
 for(const b of[...document.querySelectorAll('[data-calm]')].filter(b=>b.dataset.calm===fr2(label))){const x=b.closest('.alert')||b;x.animate([{},{transform:'scale(.4)',opacity:0}],{duration:CALM?0:220,easing:'ease-in'}).onfinish=()=>x.remove()}
 dots();toast('Marque « Nouveau » retirée',()=>{mem.calm=mem.calm.filter(x=>x!==label);save();const cur=theme;tabs=compose();const st=[0,1,2].map(i=>$('l'+i).scrollTop);lists();st.forEach((y,i)=>$('l'+i).scrollTop=y);if(cur){theme=null;fillTheme(tabs[cur.t].themes[cur.r])}})}
const fr2=s=>{const t=document.createElement('i');t.innerHTML=fr(s);return t.textContent};

// Gestes
let g=null,mute=-1e9,timer=0;
// Appui maintenu : chaque pas de PAS px déplace la pastille, en boucle ; avant de lâcher, elle s'étire et tremble
const HOLD=330,PAS=38;
// La pastille seule oscille (le texte reste fixe), à peine, et de plus en plus vite près du point où elle lâche
for(const T of Object.values(TL)){const p=T.box.querySelector('.pill');if(!CALM){T.osc=p.animate([{translate:'calc(var(--drag,0px) - var(--amp,0px))'},{translate:'calc(var(--drag,0px) + var(--amp,0px))'}],{duration:260,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});T.osc.pause()}}
const strain=(T,m)=>{const a=Math.abs(m),f=Math.max(0,Math.min(1,(a/PAS-.2)/.75)),S=T.box.style;S.setProperty('--drag',(Math.sign(m)*1.5*(1-Math.exp(-a/16))).toFixed(1)+'px');S.setProperty('--amp',(f?.4+f*1.5:0).toFixed(2)+'px');T.osc?.updatePlaybackRate(1+f*f*6)};
function release(){clearTimeout(timer);for(const T of Object.values(TL)){T.root.classList.remove('held');strain(T,0);T.osc?.cancel()}}
function step(T,s){const to=T.get()+s,n=T.n;T.set((to+n)%n,to<0||to>=n?s:0)}
function hold(){
 if(!g||g.lock)return;const T=g.T=g.S?TL.set:level?TL.menu:TL.news;if(T===TL.menu)T.set(at()==='w2'?3:at()==='p2'?theme.t:tab);g.held=true;g.x=g.px;
 try{stage.setPointerCapture(g.id)}catch{}
 const b=[...T.box.querySelectorAll('button')].pop();T.box.style.setProperty('--k',Math.min(1.35,(stage.clientWidth-28)/(b.offsetLeft+b.offsetWidth)).toFixed(3));
 T.root.classList.add('held');T.osc?.play()}
stage.addEventListener('touchmove',e=>{if(g?.held&&e.cancelable)e.preventDefault()},{passive:false});
stage.addEventListener('contextmenu',e=>{if(g)e.preventDefault()});
const inSet=()=>$('set').classList.contains('open');
stage.addEventListener('pointerdown',e=>{
 release();g=null;if(!e.isPrimary||e.button||busy||e.target.closest('input:not([type=checkbox],[type=radio]),#toast,.frise,.cmd'))return;
 const S=inSet(),el=S?null:e.target.closest('[data-theme-id],[data-art],[data-es],[data-day],[data-next],[data-suite]');
 g={id:e.pointerId,x:e.clientX,y:e.clientY,el,S,T:S?TL.set:TL.news,nav:!!el&&'next'in el.dataset,lock:false,px:e.clientX,pt:e.timeStamp,v:0};
 if(e.target.closest('.sc'))timer=setTimeout(hold,HOLD)});
stage.addEventListener('pointermove',e=>{
 if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y,track=()=>{const dt=e.timeStamp-g.pt;if(dt>0){g.v=.6*(e.clientX-g.px)/dt+.4*g.v;g.px=e.clientX;g.pt=e.timeStamp}};
 if(g.held){track();const m=dx;if(Math.abs(m)>=PAS){const s=Math.sign(m);g.x+=s*PAS;g.moved=true;strain(g.T,0);step(g.T,s)}else strain(g.T,m);return}
 if(!g.lock){g.px=e.clientX;
  if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){g=null;release();return}
  if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.15)return;
  release();g.lock=true;g.x=e.clientX;if(g.el&&'suite'in g.el.dataset&&dx<0&&(at()==='w2'||tabs[theme.t].themes.length>1))g.nav=g.suite=true;g.fwd=!g.S&&!g.nav&&dx<0&&prepare(g.el);
  if(g.fwd||g.nav&&!g.suite)g.el?.classList.add('hold');
  if(!g.nav){stage.classList.remove('anim');if(!g.S){if(!g.fwd&&dx>0&&level)cadre(level);stage.classList.add('suit')}}
  if(g.nav)ring('50% 62%',dx>0);else if(g.fwd||!g.S&&dx>0&&level)ring(org[g.fwd?level+1:level],!g.fwd);
  try{stage.setPointerCapture(e.pointerId)}catch{}
  return}
 track();
 let q=-(e.clientX-g.x)/stage.clientWidth;
 if(g.S){g.q=Math.min(0,q);$('set').style.transform=`translateX(${-g.q*100}%)`;return}
 if(g.nav){if(g.suite)q=Math.max(0,q);g.q=q;const c=panels[level].querySelector('.sc');c.style.transform=`perspective(900px) translateZ(${q*(q>0?260:420)}px) rotateY(${q*22}deg)`;c.style.opacity=1-Math.min(1,Math.abs(q))*.5;return}
 const hi=g.fwd?1:0,lo=!g.fwd&&level>0?-1:0;
 if(q>hi)q=hi+(q-hi)*.12;if(q<lo)q=lo+(q-lo)*.12;
 g.q=q;draw(level+q)});
function end(e,cancel){
 if(!g||e.pointerId!==g.id)return;const k=g;g=null;release();
 if(k.held){mute=e.timeStamp;const m=e.clientX-k.x;if(!cancel&&!k.moved&&Math.abs(m)>11&&Math.abs(k.v)>.25){step(k.T,Math.sign(m));k.moved=true}
  if(k.T===TL.menu&&k.moved&&!cancel){ring(org[level],true);TL.news.set(TL.menu.cur);settle(0);}return}
 if(!k.lock)return;
 mute=e.timeStamp;k.el?.classList.remove('hold');
 const v=e.timeStamp-k.pt>90?0:k.v,q=k.q||0;
 if(k.S){$('set').style.transform='';if(!cancel&&(q<-.3||q<-.04&&v>.35))closeSet();return}
 if(k.nav){if(!cancel&&(Math.abs(q)>.2||Math.abs(q)>.03&&v*q<-.01))go(q>0?1:-1,true);else{const c=panels[level].querySelector('.sc'),f=c.style.transform;c.style.transform=c.style.opacity='';if(f)c.animate([{transform:f},{transform:'perspective(900px) translateZ(0) rotateY(0)'}],{duration:300,easing:'cubic-bezier(.2,1.2,.4,1)'})}return}
 const plus=!cancel&&k.fwd&&(q>.3&&v<.25||q>.03&&v<-.35||k.fwd==='open'&&q>.16&&v<.1),moins=!cancel&&!k.fwd&&level>0&&(q<-.3&&v>-.25||q<-.03&&v>.35);
 if(plus&&k.fwd==='open')launch(theme.articles[k.el.dataset.art]);else settle(level+(plus?1:moins?-1:0))}
stage.addEventListener('pointerup',e=>end(e));
stage.addEventListener('pointercancel',e=>end(e,true));
stage.addEventListener('click',e=>{
 if(e.detail&&e.timeStamp-mute<80){e.preventDefault();e.stopPropagation();return}
 if(e.target.closest('#set'))return;
 const c=e.target.closest('[data-calm]');if(c){e.preventDefault();e.stopPropagation();calm(c.dataset.calm);return}
 const kb=!e.detail,b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if('set'in D)openSet(b);
 else if('undo'in D){$('toast').classList.remove('on');undo?.()}
 else if('maj'in D)actualiser();
 else if(D.es==='wx'){settle(0,kb,true);TL.news.set(3)}
 else if(D.courbe){graphe=D.courbe;fillDay(jour)}
 else if('wretry'in D)wload(true);
 else if(D.tab)TL.news.set(+D.tab);
 else if('back'in D)settle(level-1,kb,true);
 else if('next'in D)go(1);
 else avance(b,kb)},true);
function avance(b,kb){const p=prepare(b);if(p==='open')launch(theme.articles[b.dataset.art],true);else if(p){b.offsetWidth;settle(level+1,kb,true)}}
addEventListener('keydown',e=>{
 const f=document.activeElement;if(f?.matches('input:not([type=checkbox],[type=radio])'))return;
 const T=f?.dataset.tab?TL.news:f?.dataset.stab?TL.set:null;
 if(T&&/^Arrow(Left|Right)$/.test(e.key)){step(T,e.key==='ArrowRight'?1:-1);T.box.querySelectorAll('button')[T.get()].focus();return}
 if(inSet()){if(e.key==='Escape')closeSet();return}
 if(f&&'next'in f.dataset&&/^Arrow(Left|Right)$/.test(e.key)){go(e.key==='ArrowRight'?1:-1);return}
 if(e.key==='ArrowRight')avance(f,true);
 else if((e.key==='ArrowLeft'||e.key==='Escape')&&level)settle(level-1,true,true)});
draw(0);for(const el of Object.values(STACK).flat())if(el!==panels[0]){el.inert=true;el.style.opacity=0}

// Retour d'un article ouvert dans le même onglet : on retrouve le thème
try{const k=sessionStorage.getItem('retour');sessionStorage.removeItem('retour');const h=k&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&tabs.flatMap(t=>t.themes).find(h=>h.key===k);if(h){TL.news.set(h.t);fillTheme(h);settle(1);stage.classList.remove('anim')}}catch{}

// Réglages : Affichage, Actus, Météo, Sources
let from=null,avant='';
const today={};EDITION.tabs.forEach(t=>t.themes.forEach(h=>h.arts.forEach(x=>today[x.site]=(today[x.site]||0)+1)));
const count=()=>{const n=SOURCES.filter(s=>!mem.off.includes(s[1])).length;$('cnt').textContent=`${n} sources actives sur ${SOURCES.length}`;$('all').hidden=n===SOURCES.length};
const seg=(k,L)=>`<div class="card seg" style="grid-template-columns:repeat(${L.length>4?3:L.length},1fr)">${L.map(([v,n])=>`<button data-opt="${k}" data-val="${v}" aria-pressed="${String(mem[k])===String(v)}">${n}</button>`).join('')}</div>`;
const words=k=>`<div class="mots">${mem[k].map((w,i)=>`<button data-del="${k}" data-i="${i}" aria-label="Supprimer ${fr(w)}">${fr(w)}<i>×</i></button>`).join('')}</div>`;
const mots=(k,t,p,n)=>`<h3>${t}</h3><form class="card mot" data-k="${k}"><input type="text" aria-label="${t}" placeholder="${p}" maxlength="40" enterkeyhint="done" autocomplete="off"><button>Ajouter</button></form><div id="m-${k}">${words(k)}</div><p class="note">${n}</p>`;
function fillSet(){
 $('s0').innerHTML=`<h3>Apparence</h3>${seg('look',[['auto','Auto'],['dark','Sombre'],['light','Clair']])}<p class="note">Auto suit le réglage de ton iPhone.</p><h3>Animation du zoom</h3><div class="card">${[['cercles','Cercles sur l’eau'],['flou','Flou de vitesse']].map(([k,n])=>`<label class="so"><b>${n}</b><input type="checkbox" role="switch" data-sw="${k}"${mem[k]?' checked':''}></label>`).join('')}</div><p class="note">Si le zoom te semble saccadé, essaie sans les cercles.</p><h3>Taille du texte</h3>${seg('size',[[.92,'Petit'],[1,'Normal'],[1.12,'Grand'],[1.25,'Très grand']])}<p class="note">Tes choix sont enregistrés sur cet iPhone, sans compte.</p>`+BAS;
 $('s1').innerHTML=`<h3>Onglet à l’ouverture</h3>${seg('start',[[-1,'Dernier vu'],...tabs.map((t,i)=>[i,t.name]),[3,'Météo']])}<h3>Nombre de thèmes par onglet</h3>${seg('max',[[5,'5'],[10,'10'],[0,'Tous']])}<h3>Articles</h3><div class="card"><label class="so"><b>Masquer les « Parfois payant »</b><input type="checkbox" role="switch" data-sw="free"${mem.free?' checked':''}></label></div>${mots('follow','Mots-clés à suivre','Exemple : Airbus','Les thèmes concernés portent la mention « Suivi » et restent affichés même si tu limites le nombre de thèmes.')}${mots('hide','Mots-clés à masquer','Exemple : football','Les thèmes et articles concernés disparaissent.')}<h3>Bouton de mise à jour</h3>${cle()?'<div class="card"><div class="so"><b>Clé enregistrée</b><button class="lien" data-oubli>Supprimer</button></div></div>':`<form class="card mot" data-cle><input type="password" aria-label="Clé GitHub" placeholder="Coller la clé GitHub" autocomplete="off"><button>Enregistrer</button></form>`}<p class="note">Cette clé permet au bouton en haut à droite de lancer la mise à jour de l’édition. Elle reste sur cet iPhone et n’est envoyée qu’à GitHub. <a href="https://github.com/settings/personal-access-tokens/new?name=Zoom+Actus&description=Bouton+de+mise+a+jour&target_name=CrouzMan&expires_in=365&actions=write" target="_blank" rel="noopener noreferrer">Créer la clé</a></p>`+BAS;
 $('s2').innerHTML=`<h3>Modèle de prévision</h3><div class="card">${WX.MODELS.map(([v,n,d])=>`<label class="so"><span class="md"><b>${n}</b><small>${d}</small></span><input type="radio" name="model" data-model="${v}"${mem.model===v?' checked':''}></label>`).join('')}</div><p class="note">Quand un modèle ne va pas jusqu’au bout, le mode automatique prend le relais. Pour obtenir la météo, l’application interroge Open-Meteo, un service gratuit.</p>`+BAS;
 $('s3').innerHTML=`<div class="sh"><h3 id="cnt"></h3><button id="all">Tout réactiver</button></div><div class="card">${SOURCES.map(([n,s])=>`<label class="so">${logo({media:n,site:s})}<span class="md"><b>${fr(n)}</b>${today[s]?`<small>${today[s]} article${today[s]>1?'s':''} dans cette édition</small>`:''}</span><input type="checkbox" role="switch" data-site="${fr(s)}"${mem.off.includes(s)?'':' checked'}></label>`).join('')}</div><p class="note">Une source désactivée disparaît des articles proposés. Si un thème n’a plus aucun article, il est masqué. Les résumés, eux, ne changent pas.</p>`+BAS;count()}
const etat=()=>JSON.stringify([mem.off,mem.free,mem.follow,mem.hide,mem.max]);
function openSet(b,t){
 if(inSet()){TL.set.set(0);return}
 if(t!=null)TL.set.set(t);
 from=b;avant=etat();fillSet();for(let i=0;i<4;i++)$('s'+i).scrollTop=0;
 $('set').inert=false;$('set').classList.add('open');panels[level].inert=true;pill(TL.set);$('set').querySelector('[data-close]').focus({preventScroll:true})}
function closeSet(){
 $('set').classList.remove('open');$('set').inert=true;panels[level].inert=false;
 if(avant!==etat()){const k=theme?.key;tabs=compose();theme=null;lists();if(at()==='e1')fillEss();else if(at()==='p2'){const h=tabs.flatMap(t=>t.themes).find(h=>h.key===k);if(h)fillTheme(h);else settle(0)}}
 (from?.isConnected?from:$('t'+tab)).focus({preventScroll:true})}
const sys=matchMedia('(prefers-color-scheme:light)');
function paint(){const l=mem.look==='light'||mem.look==='auto'&&sys.matches;document.documentElement.classList.toggle('light',l);document.querySelector('[name=theme-color]').content=l?'#f2f2f6':'#12131c';stage.style.setProperty('--fz',mem.size);pill(TL.news);pill(TL.set)}
paint();sys.addEventListener('change',paint);
$('set').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if('close'in D)closeSet();
 else if('set'in D){TL.set.set(0);$('s0').scrollTop=0}
 else if('oubli'in D){cle('');fillSet()}
 else if(D.stab)TL.set.set(+D.stab);
 else if(D.opt){mem[D.opt]=isNaN(D.val)?D.val:+D.val;save();paint();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(D.del){mem[D.del].splice(+D.i,1);save();$('m-'+D.del).innerHTML=words(D.del)}
 else if(b.id==='all'){mem.off=[];save();$('s3').querySelectorAll('[data-site]').forEach(x=>x.checked=true);count()}});
$('set').addEventListener('submit',e=>{e.preventDefault();if('cle'in e.target.dataset){const v=e.target.querySelector('input').value.trim();if(!/^(github_pat_|gh[a-z]_)\w+$/.test(v))return toast('Cette clé ne ressemble pas à une clé GitHub');cle(v);const y=$('s1').scrollTop;fillSet();$('s1').scrollTop=y;return toast('Clé enregistrée')}const k=e.target.dataset.k,i=e.target.querySelector('input'),w=i.value.trim();if(norm(w).trim()&&!mem[k].some(x=>norm(x)===norm(w))){mem[k].push(w);save();$('m-'+k).innerHTML=words(k)}i.value=''});
$('set').addEventListener('change',e=>{const D=e.target.dataset;
 if(D.site){mem.off=mem.off.filter(x=>x!==D.site);if(!e.target.checked)mem.off.push(D.site);save();count()}
 else if(D.sw){mem[D.sw]=e.target.checked;save()}
 else if(D.model){mem.model=D.model;save();wload(true)}});

// Bouton de mise à jour : lance la collecte sur GitHub, puis attend que la nouvelle version soit en ligne
function cle(v){try{if(v===undefined)return localStorage.getItem('zoom-cle')||'';v?localStorage.setItem('zoom-cle',v):localStorage.removeItem('zoom-cle')}catch{}return''}
// Le bouton lance GitHub (articles, 1 minute), qui réveille Claude (thèmes et résumés, environ 5 minutes)
const LIMITE=18e5;let attente=0,tic=0;
const JOUR=$('day').textContent;
const tourne=x=>{$('maj').classList.toggle('on',x);$('maj').setAttribute('aria-label',x?'Mise à jour en cours':'Mettre à jour l’édition');clearInterval(tic);tic=0;if(!x)$('day').textContent=JOUR};
const marque=v=>{try{v?localStorage.setItem('zoom-maj',v):localStorage.removeItem('zoom-maj')}catch{}};
async function enLigne(){try{return await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json()}catch{return null}}
// Pourcentage restant : estimé d'après la durée de la dernière mise à jour (5 minutes au départ)
const reste=ms=>{const d=mem.duree||3e5,x=ms/d;return Math.max(1,Math.round(x<.9?100-100*x:10*Math.exp(-(x-.9)/.35)))};
function compte(t0){const f=()=>$('day').textContent=`Mise à jour · ${reste(Date.now()-t0)} %`;f();clearInterval(tic);tic=setInterval(f,1000)}
function fini(s){clearTimeout(attente);attente=0;marque('');tourne(false);if(s)toast(s)}
const affiche=(id,s)=>{const f=()=>location.replace('./?v='+id);if(id===ID)return toast(s);level||inSet()||s!=='Nouvelle édition prête'?toast(s,f,'Afficher'):f()};
function guette(t0){if(!tic){tourne(true);compte(t0)}clearTimeout(attente);attente=setTimeout(async()=>{
 const V=await enLigne();
 if(V?.at*1000>t0){mem.duree=Math.max(12e4,Math.min(15e5,Date.now()-t0));save();fini();return affiche(V.id,'Nouvelle édition prête')}
 if(V?.le*1000>t0+5000&&V.claude&&V.claude!=='oui'){fini();return affiche(V.id,V.claude==='cle'?'Articles à jour. Il manque la clé Claude pour les thèmes.':'Articles à jour, mais Claude n’a pas pu être lancé')}
 if(Date.now()-t0>LIMITE){fini();return affiche(V?.id||ID,'Articles à jour, mais Claude n’a pas terminé l’édition')}
 guette(t0)},document.hidden?2e4:8000)}
async function actualiser(){
 if(attente||$('maj').classList.contains('on'))return toast('Mise à jour en cours : thèmes, résumés et articles');
 tourne(true);wload(true);const k=cle();
 if(!k){const r=await check(true);if(r!=='maj'){fini();toast(r==='ok'?'Rien de plus récent. Pour lancer une mise à jour, ajoute ta clé.':'Connexion impossible',r==='ok'?()=>{openSet($('maj'),1);$('s1').scrollTop=1e5}:null,'Ajouter')}return}
 try{const t0=Date.now(),R=await fetch('https://api.github.com/repos/CrouzMan/zoom-actus/actions/workflows/actus.yml/dispatches',{method:'POST',headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github+json'},body:'{"ref":"main","inputs":{"edition":"oui"}}'});
  if(!R.ok)return fini(R.status===401?'Clé refusée ou expirée : remplace-la dans les réglages':R.status===403||R.status===404?'Cette clé n’a pas l’autorisation « Actions » sur zoom-actus':'GitHub ne répond pas, réessaie plus tard');
  marque(String(t0));toast('Mise à jour lancée : articles, puis thèmes et résumés');compte(t0);guette(t0)}catch{fini('Connexion impossible')}}
{let t=0;try{t=+localStorage.getItem('zoom-maj')||0}catch{}if(t&&Date.now()-t<LIMITE&&EDITION.at*1000<t)guette(t);else marque('')}

// Mise à jour : compare l'empreinte de la page à celle du site et recharge si elle a changé
const ID=document.documentElement.dataset.id;
async function check(force){
 if(attente&&!force)return'ok';
 try{const{id}=await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json();if(!id||id===ID)return'ok';
  if(!force&&(sessionStorage.getItem('maj')===id||level||g||inSet()))return'ok';
  sessionStorage.setItem('maj',id);location.replace('./?v='+id);return'maj'}catch{return'non'}}
if(ID!=='__'+'ID__')check();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wload();if(ID!=='__'+'ID__')check()}});
}
