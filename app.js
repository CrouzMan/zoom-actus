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
// Trois façons d'utiliser l'application : lecteur (par défaut) ; propriétaire (clé GitHub présente, ou sept touches sur le numéro de version) ;
// mode test : le propriétaire voit l'application comme un nouveau lecteur, avec une mémoire à part
const lit=k=>{try{return localStorage.getItem(k)||''}catch{return''}},ecrit=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}};
const TEST=!!lit('zoom-test'),MEMO=TEST?'zoom-essai':'zoom-actu',DEV=()=>!TEST&&!!(lit('zoom-cle')||lit('zoom-dev'));
// Mémoire locale : onglet, thèmes déjà ouverts et réglages
let mem={tab:0,seen:[],known:false,look:'dark',tourne:'carte',pince:true,gl:0,vu:0,duree:0,size:1,start:-1,court:7,haut:true,free:false,follow:[],hide:[],calm:[],lus:[],model:'best_match',off:[],ouvre:'safari',suivis:[],vus:null,ville:null,vit:1,tuto:0};let NEUVE=true;
try{const t=localStorage.getItem(MEMO),m=JSON.parse(t||'{}');NEUVE=!t;if(m.light&&!m.look)m.look='light';delete m.light;if(m.max)m.court=m.max;delete m.max;Object.assign(mem,m)}catch{}
// Ville du troisième onglet et de la météo. Les lecteurs d'avant la v2.6 gardent Toulouse ; les nouveaux choisissent
const TLS={code:'31555',nom:'Toulouse',lat:43.6045,lon:1.444,dep:'31',departement:'Haute-Garonne'},EV=EDITION.ville||TLS;if(!mem.ville&&!NEUVE)mem.ville=TLS;
let V=mem.ville||TLS;WX.lieu(V);RADAR.ville(V);
const deV=n=>/^Le /.test(n)?'du '+n.slice(3):/^Les /.test(n)?'des '+n.slice(4):/^[AEIOUYÉÈÊÎÂ]/.test(n)?'d’'+n:'de '+n;let attente=0;
const aVille=n=>/^Le /.test(n)?'au '+n.slice(3):/^Les /.test(n)?'aux '+n.slice(4):'à '+n,court=n=>n.replace(/^Saint(e?)-/,'St$1-'),lettres=s=>s.normalize('NFD').replace(/œ/g,'oe').toLowerCase().replace(/[^a-z]/g,''),ailleurs=()=>V.code!==EV.code;
const save=()=>{try{localStorage.setItem(MEMO,JSON.stringify(mem))}catch{}};
if(!mem.vus){mem.vus={};for(const k of mem.seen){const m=k.match(/^(.+?)(\d{10})$/);if(m)mem.vus[m[1]]=Math.max(mem.vus[m[1]]||0,+m[2])}}
// Ce qui était déjà lu en arrivant : l'ordre des listes ne bouge pas pendant la lecture, même au retour d'un article
let VUS0={...mem.vus};
try{const s=JSON.parse(sessionStorage.getItem('vus0')||'null');if(s&&s.at===EDITION.at&&performance.getEntriesByType('navigation')[0]?.type==='back_forward')VUS0=s.v;else sessionStorage.setItem('vus0',JSON.stringify({at:EDITION.at,v:VUS0}))}catch{}
const GEAR=$('gear').innerHTML,VERSION=document.documentElement.dataset.version,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const norm=s=>' '+s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ',has=(s,L)=>{if(!L.length)return false;const n=norm(s);return L.some(k=>n.includes(norm(k).trimEnd()))};
// Applique les réglages : sources, articles payants, mots-clés, nombre de thèmes. Les thèmes déjà lus et sans nouveauté passent en bas
const DOS=EDITION.dossiers||{},suit=n=>mem.suivis.some(x=>x.n===n);
const garde=L=>L.filter(x=>!mem.off.includes(x.site)&&!(mem.free&&x.acc===2)&&!has(x.title,mem.hide));
// Un sujet suivi reçoit son dossier : plus d'articles, puis ceux des sujets voisins à la suite
function dossier(h){
 const D=suit(h.label)&&DOS[h.label],vu=new Set(),L=[...h.arts,...D?garde(D.arts):[]].filter(a=>!vu.has(a.url)&&!vu.has(a.title)&&vu.add(a.url)&&vu.add(a.title));if(D)L.sort((a,b)=>b.at-a.at);
 h.nb=L.length;h.dos=D||null;h.autour=D?D.voisins.map(v=>{const A=garde(v.arts).filter(a=>!vu.has(a.url)&&!vu.has(a.title)&&vu.add(a.url)&&vu.add(a.title)),de=L.length;L.push(...A);return{...v,de,a:L.length}}):[];
 h.articles=L.map((x,i)=>({...x,i,r:h.r,scene:h.scene}));return h}
const neuves=h=>(h.neuf||[]).filter(x=>x[0]>(VUS0[h.label]||0));
const compose=()=>EDITION.tabs.map((t,ti)=>{
 if(ti===2&&ailleurs())return{name:V.nom,cut:0,themes:[],attend:true};
 const all=t.themes.map(h=>({...h,arts:garde(h.arts)})).filter(h=>h.arts.length&&!has(`${h.label} ${h.lead} ${h.sum}`,mem.hide)).map((h,rang)=>({...h,rang,etoile:suit(h.label),suivi:suit(h.label)||has(`${h.label} ${h.lead} ${h.sum} ${h.arts.map(x=>x.title).join(' ')}`,mem.follow)})),L=[];
 all.map(h=>({...h,du:h.label in VUS0&&neuves(h).length>0,calme:h.label in VUS0&&!neuves(h).length})).sort((a,b)=>a.calme-b.calme||a.rang-b.rang).forEach((h,r)=>L.push(dossier({...h,L,fresh:h.fresh&&!mem.calm.includes(h.label),t:ti,r,key:h.label+EDITION.at})));
 return{name:t.name,cut:t.themes.length-all.length,themes:L}});
let tabs=compose();
const lu=h=>h.calme||mem.vus[h.label]>=EDITION.at;
// Sujets suivis : le thème du jour s'il existe, sinon le dossier tenu par Claude, sinon ce qu'on en savait
function suivisL(){const L=[];mem.suivis.forEach((s,r)=>{
 const h=tabs.flatMap(t=>t.themes).find(h=>h.label===s.n),D=DOS[s.n];
 L.push(h?{...h,L,r}:dossier({label:s.n,lead:D?.titre||s.lead,sum:D?.resume||'Ce sujet n’est plus dans l’édition du jour. Il reviendra ici dès qu’il y aura du nouveau.',pts:[],scene:D?.decor||s.scene,carte:D?.carte,img:D?.img||s.img,credit:D?.credit,arts:[],neuf:[],fil:s.fil||[],hors:true,etoile:true,L,r,t:s.t,key:s.n+EDITION.at}))});return L}
const FREE='<span class="tag">Gratuit</span>',PAY='<span class="tag pay"><svg width="11" height="13" viewBox="0 0 11 13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="5.5" width="9" height="6.5" rx="1.5"/><path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2"/></svg>Parfois payant</span>';
// Vrai pictogramme du média ; l'initiale colorée ne sert que si l'image manque
const logo=a=>`<span class="logo" style="background:${hue(a.media)}">${fr(a.media.replace(/^(Le|La|Les|L') ?/,'')[0].toUpperCase())}${/^[a-z0-9.-]+$/.test(a.site)?`<img src="logos/${a.site}.png" alt="">`:''}</span>`;
document.addEventListener('load',e=>{if(e.target.parentNode?.className==='logo')e.target.parentNode.classList.add('ok')},true);
const src=a=>`<span class="src">${logo(a)}${fr(a.media)}</span>`;
const meta=a=>`<span class="meta"><span>${ago(a.at)}</span>${a.acc===1?FREE:a.acc===2?PAY:''}</span>`;
const arrow='<svg width="10" height="18" viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 8 8-8 8"/></svg>';


const quand=(o,s=EDITION.at)=>new Date(s*1000).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',...o}),EDIT=quand({hour:'2-digit',minute:'2-digit'});
let VIS=null,level=0,tab=mem.start>=0?mem.start:mem.tab;if(!(tab>=0&&tab<4))tab=0;
let theme=null,W=null,jour=0;
const MAJ=EDITION.maj||EDITION.at;$('day').textContent=quand({hour:'2-digit',minute:'2-digit'},MAJ);
const PASTILLE=h=>`<span class="past" role="button" data-calm="${fr(h.label)}" aria-label="Nouveau sujet, toucher pour retirer la marque"></span>`;
const code=x=>{let n=5381;for(const c of x.media+x.title)n=(n*33^c.charCodeAt(0))>>>0;return n.toString(36)};
const BADGE=h=>`<span class="new" role="button" data-calm="${fr(h.label)}" aria-label="Retirer la marque Nouveau sujet">Nouveau sujet<svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m1 1 7 7M8 1 1 8"/></svg></span>`;
$('tabs').innerHTML='<span class="pill" id="pill"></span>'+tabs.map((t,i)=>`<button role="tab" id="t${i}" aria-controls="l${i}" data-tab="${i}"${i===2?' class="vl"':''}><span class="no">${fr(t.name)}</span><span class="dot" title="Nouveau sujet"></span></button>`).join('')+'<button role="tab" id="t3" aria-controls="l3" data-tab="3" class="wt"></button>';
const BAS=`<div class="bas"><button data-set>${GEAR}Réglages</button><span>Zoom Actus v${VERSION}</span></div>`;
const dots=()=>tabs.forEach((t,i)=>$('t'+i).querySelector('.dot').hidden=!t.themes.some(h=>h.fresh));
const ETOILE='<svg class="et" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.900l-5.400 3 1.100-6.100L3.200 9.600l6.100-.8z"/></svg>';
const bloc=()=>{const L=suivisL(),n=L.filter(h=>!lu(h)&&!h.hors).length;return L.length?`<button class="mes" data-suivis>${ETOILE}<span class="ti">Dossiers à suivre<small>${L.length>1?L.length+' sujets':fr(L[0].label)}${n?`, ${n>1?n+' avec du neuf':'du neuf'}`:', tout est lu'}</small></span>${arrow}</button>`:''};
// Prochaine édition, à l'heure de Paris
const suivante=()=>{const[h,m]=new Date().toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).split(':').map(Number),x=h+m/60;return x<6.75?'vers 7 h':x<11.75?'vers 11 h 45':x<17.75?'vers 18 h':'demain vers 7 h'};
const fin=i=>{const T=tabs[i].themes,n=T.filter(h=>!lu(h)).length;return n?`<span class="ti"><b>Encore ${n} sujet${n>1?'s':''} à lire</b></span><button data-toutlu="${i}">Tout marquer lu</button>`:`<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="m7.800 12.300 2.900 2.900 5.600-6.200"/></svg><span class="ti"><b>Tu es à jour</b><small>Prochaine édition ${suivante()}.</small></span>`};
// « Du neuf » disparaît dès que l'actualité est lue
const etiq=h=>{const L=[h.suivi?(h.etoile?ETOILE:'')+'Suivi':'',h.du&&!lu(h)?'Du neuf':''].filter(Boolean);return L.length?`<small>${L.join(' · ')}</small>`:''};
// Listes courtes : les premiers sujets, puis le reste à la demande. plus : ce que le lecteur a déplié
const plus={},suite=(k,t,n)=>`<button class="suite" data-suite="${k}"><b>${t}</b><small>${n} sujet${n>1?'s':''}</small></button>`;
const ligne=(h,i)=>`<button class="row${h.fresh?' fresh':''}${lu(h)?' seen':''}" style="--i:${Math.min(h.r,7)}" data-theme-id="${i}-${h.r}" data-nom="${fr(h.label)}">${themePic(h)}<span class="ti">${fr(h.lead)}${etiq(h)}</span><span class="num">${h.r+1}</span>${h.fresh?PASTILLE(h):''}</button>`;
// Ville différente de celle de l'édition : les principaux titres du quotidien régional, sans résumé
let LOC=null,locEtat='';
const attend=()=>{const d=LOC?.dep===V.dep&&LOC,A=d?garde(d.arts):[];return(cle()&&DEV()?`<div class="prepa"><p>${attente?`L’édition ${fr(deV(V.nom))} se prépare. Compte environ 10 minutes.`:`L’édition complète parle encore ${fr(deV(EV.nom))}.`}</p>${attente?'':`<button data-prepare>Préparer ${fr(V.nom)}</button>`}</div>`:'')+(A.length?`<h3 class="une">À la une ${fr(/^[AEIOU]/.test(d.journal)?'d’'+d.journal:/^Les? /.test(d.journal)?deV(d.journal):'de '+d.journal)}</h3>${A.map((a,i)=>`<button class="art${mem.lus.includes(code(a))?' lu':''}" data-loc="${d.arts.indexOf(a)}" role="link">${src(a)}<span class="mid"><strong>${fr(a.title)}</strong>${a.img?`<span class="ph"><img src="${fr(a.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`:''}</span>${a.desc?`<span class="ds">${fr(a.desc)}</span>`:''}${meta(a)}</button>`).join('')}`:`<div class="vide"><p>${locEtat==='non'?'Les titres de ta région sont injoignables pour le moment.':'Chargement des titres de ta région…'}</p>${locEtat==='non'?'<button class="cta" data-relocal>Réessayer</button>':''}</div>`)};
let locLe=0;async function local(force){if(!ailleurs()||!force&&LOC?.dep===V.dep&&Date.now()-locLe<9e5)return;const dep=V.dep;locEtat='';
 try{const r=await fetch('local/'+dep+'.json?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(dep!==V.dep)return;LOC={...j,dep,arts:j.arts.map(a=>({acc:2,...a}))};locLe=Date.now()}catch{if(dep!==V.dep)return;locEtat='non'}
 if(LOC?.dep===dep)locEtat='';refait(true)}
const lists=()=>{tabs.forEach((t,i)=>{const A=t.themes.filter(h=>!h.calme),B=t.themes.filter(h=>h.calme),l=h=>ligne(h,i),R=mem.court&&!plus['s'+i]?A.filter((h,k)=>k>=mem.court&&!h.suivi):[],V=R.length>2?A.filter(h=>!R.includes(h)):A;
 $('l'+i).innerHTML=`<div class="blocs">${bandeau()+bloc()}</div>`+(t.themes.length?V.map(l).join('')+(V.length<A.length?suite('s'+i,'Voir la suite',R.length):'')+`<div class="ajour" data-fin="${i}">${fin(i)}</div>`+(B.length?plus['d'+i]?`<h3 class="deja">Déjà lus, rien de neuf</h3>${B.map(l).join('')}`:suite('d'+i,'Déjà lus, rien de neuf',B.length):''):(t.attend?attend():'<p class="note">Aucune actualité à afficher avec tes réglages actuels.</p>'))+(t.cut?`<p class="note">${t.cut} sujet${t.cut>1?'s masqués':' masqué'} par tes réglages.</p>`:'')+`<p class="note">Édition rédigée le ${EDIT}, articles mis à jour le ${quand({hour:'2-digit',minute:'2-digit'},MAJ)}. Résumés rédigés par une intelligence artificielle à partir de la presse : en cas de doute, l’article d’origine fait foi.</p>`+BAS});dots()};
// Après une lecture : lignes grisées, compte restant et bloc « À suivre »
function compteur(){for(const t of tabs)for(const h of t.themes){const e=document.querySelector(`[data-theme-id="${h.t}-${h.r}"]`);if(!e)continue;e.classList.toggle('seen',!!lu(h));const s=e.querySelector('.ti small');if(s)s.outerHTML=etiq(h)}document.querySelectorAll('[data-fin]').forEach(e=>e.innerHTML=fin(+e.dataset.fin));document.querySelectorAll('.blocs').forEach(e=>e.innerHTML=bandeau()+bloc())}
// Tout marquer lu : plus aucune marque de nouveauté dans l'onglet, ni dans les dossiers suivis, listes et cartes comprises
function toutLu(i){
 const v={...mem.vus},c=mem.calm,z=VUS0,L=[...tabs[i].themes,...suivisL().filter(h=>!h.hors)],pose=(x,y,w)=>{mem.vus=x;mem.calm=y;VUS0=w;save();try{sessionStorage.setItem('vus0',JSON.stringify({at:EDITION.at,v:w}))}catch{}refait()};
 const x={...v},w={...z};for(const h of L){x[h.label]=EDITION.at;w[h.label]=EDITION.at}
 pose(x,[...new Set([...c,...L.filter(h=>h.fresh).map(h=>h.label)])].slice(-80),w);$('l'+i).scrollTop=0;
 toast('Tout est marqué comme lu',()=>pose(v,c,z))}
// Recalcule tout sans perdre la place dans les listes
function refait(garde){const st=[0,1,2].map(i=>$('l'+i).scrollTop);if(!garde)tabs=compose();lists();st.forEach((y,i)=>$('l'+i).scrollTop=y)}
const retrouve=h=>(mode==='suivi'?suivisL():tabs[h.t].themes).find(x=>x.label===h.label);

// Barres d'onglets (actualités et réglages) : même pastille, même glissement
const TL={
 news:{box:$('tabs'),l:'l',n:4,boucle:true,get:()=>tab,set(i){tab=i;mem.tab=i;save();stage.dataset.tab=i;show('t','l',4,i);pill(TL.news)}},
 set:{box:$('stabs'),l:'s',n:4,cur:0,get:()=>TL.set.cur,set(i){TL.set.cur=i;show('st','s',4,i);pill(TL.set)}}};
function show(t,l,n,i){for(let k=0;k<n;k++){$(l+k).hidden=k!==i;$(t+k).setAttribute('aria-selected',k===i);$(t+k).tabIndex=k===i?0:-1}}
function pill(T){const p=T.box.querySelector('.pill'),b=T.box.querySelectorAll('button')[T.get()];
 p.style.cssText=`width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`}
for(const T of Object.values(TL)){new ResizeObserver(()=>pill(T)).observe(T.box);T.set(T.get())}
document.fonts?.ready.then(()=>{pill(TL.news);pill(TL.set)});
if(mem.known)$('hint').style.opacity=0;
stage.addEventListener('scroll',e=>{if(!mem.known&&!level)$('hint').style.opacity=e.target.scrollTop>160?0:1},{capture:true,passive:true});

// Chaque carte (news, jour) existe en double : la seconde sert à montrer la voisine pendant le geste
const TAMPON={};for(const k of['p2','w2']){const c=$(k).cloneNode(true);c.removeAttribute('id');$(k).after(c);TAMPON[k]=c}
const PICCARTE='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m3 6.500 6-2.500 6 2.500 6-2.500v13.500l-6 2.500-6-2.500-6 2.500zM9 4v13.500M15 6.500V20"/></svg>';
function fillTheme(h){theme=h;rendT($('p2'),h)}
function rendT(P,h){
 const list=h.L,nx=list[h.r+1],c=P.querySelector('.sc'),D=h.dos;
 P.querySelector('.back span').textContent=mode==='ess'?'L’essentiel':mode==='suivi'?'Dossiers':tabs[h.t].name;P.className='panel fiche th c'+h.t;P.querySelector('.nav p').textContent=`${h.r+1} sur ${list.length}`;
 const b=P.querySelector('[data-suivre]'),on=suit(h.label);b.innerHTML=ETOILE+(on?'Suivi':'Suivre');b.setAttribute('aria-pressed',on);
 const art=a=>`<button class="art${mem.lus.includes(code(a))?' lu':''}" style="--i:${Math.min(a.i+1,8)}" data-art="${a.i}" role="link">${src(a)}<span class="mid"><strong>${fr(a.title)}</strong>${a.img?`<span class="ph"><img src="${fr(a.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`:''}</span>${a.desc?`<span class="ds">${fr(a.desc)}</span>`:''}${meta(a)}${EDITION.maj&&a.at>EDITION.at&&!mem.lus.includes(code(a))?'<span class="past" title="Article arrivé depuis la rédaction des résumés"></span>':''}</button>`;
 const N=neuves(h).filter(x=>x[1]!==h.lead).slice(-3).reverse(),der=(h.neuf||[]).length>1&&h.neuf.at(-1)[0]===EDITION.at&&h.neuf.at(-1)[1]!==h.lead?[h.neuf.at(-1)]:[],Q=h.du?N:h.label in VUS0||h.fresh?[]:der;
 const jr=t=>new Date(t).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'short',day:'numeric',month:'short'}),fil=D?D.faits.map(([d,x])=>[jr(d+'T12:00Z'),x]):h.fil.slice(-3).map(([t,x])=>[jr(t*1000),x]);
 const som=D?`<nav class="som" aria-label="Sommaire du dossier">${[['chif','Chiffres',D.chiffres?.length],['comp','Comprendre',D.comprendre?.length],['fil','Le fil',fil.length],['dit','Qui dit quoi',D.positions?.length],['suite','À surveiller',D.suite.length],['arts','Articles',h.nb]].filter(x=>x[2]).map(([k,t])=>`<button data-aller="${k}">${t}</button>`).join('')}</nav>`:'';
 c.innerHTML=`<div><div class="top2">${themePic(h,'hero')}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span>${h.carte?`<button class="bplan" data-plan aria-label="Voir la carte">${PICCARTE}Carte</button>`:''}</div>${h.fresh?`<p class="alert">${BADGE(h)}Apparu ces dernières 48 heures</p>`:''}<h2>${fr(h.lead)}</h2>${D?som:''}${Q.length?`<div class="quoi"><b>${h.du?'Depuis ta dernière lecture':'Nouveau dans cette édition'}</b>${Q.map(x=>`<p>${fr(x[1])}${Q.length>1?` <small>${quand({hour:'2-digit',minute:'2-digit'},x[0])}</small>`:''}</p>`).join('')}</div>`:''}<p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul>${h.img&&h.credit?`<p class="credit">${h.illus?'Photo d’illustration':'Photo'} : ${h.lien?`<a href="${fr(h.lien)}" target="_blank" rel="noopener noreferrer">${fr(h.credit)}</a>`:fr(h.credit)}</p>`:''}</div>${on&&!D?`<p class="attente">${ETOILE}<span>${cle()?'Zoom Actus prépare ton dossier sur ce sujet : les chiffres clés, ce qu’il faut comprendre, le fil des événements et les sujets voisins. Il arrivera avec la prochaine édition, '+suivante()+'.':'Sujet suivi. Il reste en haut de tes listes, même quand il quitte la une.'}</span></p>`:''}${D?.chiffres?.length?`<h3 data-s="chif">En chiffres</h3><div class="chif">${D.chiffres.map(x=>`<div><b>${fr(x.valeur)}</b><p>${fr(x.texte)}</p><small>${fr(x.source)}</small></div>`).join('')}</div>`:''}${D?.comprendre?.length?`<h3 data-s="comp">Comprendre</h3>${D.comprendre.map(x=>`<div class="angle"><b>${fr(x.question)}</b><p>${fr(x.texte)}</p><small>${fr(x.source)}</small></div>`).join('')}`:''}${fil.length?`<h3 data-s="fil">${D?'Le fil du sujet':'Les jours précédents'}</h3><ol class="fil">${fil.map(([d,x])=>`<li><small>${d}</small>${fr(x)}</li>`).join('')}</ol>`:''}${D?`${D.positions?.length?`<h3 data-s="dit">Qui dit quoi</h3><dl class="dit">${D.positions.map(x=>`<div><dt>${fr(x.nom)}</dt><dd>${fr(x.texte)}<small>${fr(x.source)}</small></dd></div>`).join('')}</dl>`:''}${D.suite.length?`<h3 data-s="suite">À surveiller</h3><ul class="pts">${D.suite.map(x=>`<li>${fr(x)}</li>`).join('')}</ul>`:''}`:''}${h.nb?`<h3 data-s="arts">${h.nb>1?h.nb+' articles':'Un article'} sur cette info</h3>`:''}${h.articles.slice(0,h.nb).map(art).join('')}${h.autour.map((v,i)=>`${i?'':'<h3>Autour du sujet</h3>'}<div class="angle"><b>${fr(v.nom)}</b><p>${fr(v.texte)}</p></div>${h.articles.slice(v.de,v.a).map(art).join('')}`).join('')}${nx?`<button class="next" data-next>${themePic(nx)}<span class="nt"><small>${mode==='suivi'?'Sujet suivant':'Actualité suivante'}</small><b>${nx.r+1}. ${fr(nx.label)}</b><span>${fr(nx.lead)}</span></span><span class="ng"><i>‹ Précédent</i><i>Suivant ›</i></span></button>`:''}${BAS}`;
 c.scrollTop=0}
// Liste des sujets suivis, dans la même carte que L'essentiel
function fillSuivis(){
 const L=suivisL();$('ce').innerHTML=`<h2>Dossiers à suivre</h2><p class="lo">${L.length?'Tes sujets, même quand ils quittent la une.':'Aucun sujet suivi. Ouvre une actualité et touche « Suivre », en haut à droite.'}</p><div class="suivis">${L.map(h=>`<button class="es c${h.t}" data-mien="${h.r}">${themePic(h)}<span class="ti">${fr(h.lead)}<small>${fr(h.label)}${h.hors?'':lu(h)?' · lu':' · du neuf'}${h.dos?' · dossier':''}</small></span></button>`).join('')}</div>`+BAS;$('ce').scrollTop=0}
// Suivre ou ne plus suivre : gardé sur l'iPhone, et transmis à Claude par GitHub si la clé est là
let envoiT=0;
async function envoie(){
 clearTimeout(envoiT);const k=cle();if(!k||!mem.envoi)return;const L=JSON.stringify(mem.suivis.map(x=>x.n));
 try{const R=await fetch('https://api.github.com/repos/CrouzMan/zoom-actus/actions/workflows/suivis.yml/dispatches',{method:'POST',keepalive:true,headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github+json'},body:JSON.stringify({ref:'main',inputs:{sujets:L}})});if(R.ok&&L===JSON.stringify(mem.suivis.map(x=>x.n))){mem.envoi=false;save()}}catch{}}
// Vérifie la clé auprès de GitHub. S'il y a des sujets suivis, ils partent en même temps
async function verifie(){
 const k=cle();if(!k)return;toast('Vérification de la clé…');const n=mem.suivis.length,B='https://api.github.com/repos/CrouzMan/zoom-actus',H={Authorization:'Bearer '+k,Accept:'application/vnd.github+json'};
 try{const R=n?await fetch(B+'/actions/workflows/suivis.yml/dispatches',{method:'POST',headers:H,body:JSON.stringify({ref:'main',inputs:{sujets:JSON.stringify(mem.suivis.map(x=>x.n))}})}):await fetch(B,{headers:H});
  if(R.ok&&n){mem.envoi=false;save()}
  toast(R.ok?n?`Clé acceptée, ${n>1?n+' sujets transmis':'sujet transmis'}`:'Clé reconnue par GitHub':R.status===401?'Clé refusée ou expirée : crée-en une nouvelle':R.status===403||R.status===404?'Clé sans l’autorisation « Actions » sur zoom-actus : à refaire':'GitHub ne répond pas, réessaie plus tard')}catch{toast('Connexion impossible')}}
function suivre(h,on=!suit(h.label)){
 if(on&&mem.suivis.length>=5)return toast('Cinq sujets suivis au maximum : retires-en un d’abord');
 const y=panels[level].querySelector('.sc').scrollTop,avant=mem.suivis;
 mem.suivis=on?[...avant,{n:h.label,t:h.t,lead:h.lead,scene:h.scene,img:h.img,fil:h.fil}]:avant.filter(x=>x.n!==h.label);mem.envoi=true;save();clearTimeout(envoiT);envoiT=setTimeout(envoie,3000);
 refait();const x=retrouve(h);if(x)fillTheme(x);else theme={...h,L:[h],r:0,etoile:false},rendT($('p2'),theme);panels[level].querySelector('.sc').scrollTop=y;if(mode==='suivi')fillSuivis();
 const b=$('p2').querySelector('[data-suivre] svg');if(on&&!CALM)b.animate([{transform:'scale(.4) rotate(-40deg)'},{transform:'scale(1.35)'},{transform:'none'}],{duration:480,easing:'ease-out'});
 toast(on?'Sujet suivi : retrouve-le en haut des listes':'Sujet retiré des dossiers à suivre',on?null:()=>{mem.suivis=avant;mem.envoi=true;save();clearTimeout(envoiT);envoiT=setTimeout(envoie,3000);refait();if(mode==='suivi')fillSuivis();if(at()==='p2'&&theme?.label===h.label)fillTheme(retrouve(h)||theme)})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)envoie()});
// Résumé audio de l'édition. Le fichier est fabriqué par GitHub ; s'il manque, la voix du téléphone lit le même texte
const son=(()=>{
 const X=EDITION.audio,T=X?.textes||[],saut=()=>ailleurs()&&X?.local||null,cache=i=>{const z=saut();return!!z&&i>=z[0]&&i<z[1]},a=new Audio(),P=window.speechSynthesis,mn=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
 let info=null,on=false,k=0,jeton=0,tire=false;const moins=()=>{const z=saut();return z&&info&&a.currentTime<info.debuts[z[0]]?info.debuts[z[1]]-info.debuts[z[0]]:0};a.preload='none';
 // Vitesse de lecture : le fichier ne change pas, c'est l'iPhone qui lit plus vite, sans changer la hauteur de la voix
 const VIT=[1,1.15,1.3,1.5],dit=v=>'×'+String(v).replace('.',',');const regle=()=>{a.defaultPlaybackRate=a.playbackRate=mem.vit;a.preservesPitch=true};regle();
 const vite=v=>{mem.vit=+v;save();regle();dessine();if(on&&!info)parle(k)};
 // Le son arrive quelques minutes après les textes : on le cherche au démarrage, puis à chaque ouverture du résumé
 let vu=0;const cherche=()=>{if(!X||info||Date.now()-vu<2e4)return;vu=Date.now();fetch('audio.json?'+X.id+'-'+vu).then(async r=>{const j=r.ok?await r.json():null,garde=r.headers.get('x-garde')&&await(await caches.match('./audio.mp3',{ignoreSearch:true}))?.blob();if(j?.id===X.id&&!on&&!info&&(garde||!r.headers.get('x-garde'))){info=j;k=0;a.src=garde?URL.createObjectURL(garde):'audio.mp3?'+X.id;regle()}dessine()}).catch(()=>{})};cherche();
 const ici=()=>info?Math.max(0,info.debuts.findLastIndex(d=>d<=a.currentTime+.05)):k;
 const ICO=j=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${j?'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z':'M7 3.800v16.400a1 1 0 0 0 1.500.9l13-8.200a1 1 0 0 0 0-1.800l-13-8.200a1 1 0 0 0-1.500.9z'}"/></svg>`;
 function dessine(){const e=$('son');if(!e)return;const b=e.querySelector('[data-son]'),r=e.querySelector('input'),v=info?a.currentTime/info.duree:k/T.length;
  if(b.dataset.j!==String(on)){b.dataset.j=on;b.innerHTML=ICO(on);b.setAttribute('aria-label',on?'Pause':'Écouter le résumé')}
  if(!tire){r.value=v*1000;r.style.setProperty('--p',v*100+'%')}
  e.querySelector('.nson').hidden=!!info;
  e.querySelector('.tps').textContent=info?mn(Math.max(0,info.duree-a.currentTime-moins())/mem.vit):'2 min';e.querySelectorAll('[data-vite]').forEach(z=>z.setAttribute('aria-pressed',+z.dataset.vite===mem.vit));const i=on||v>0?ici():-1;e.querySelectorAll('[data-para]').forEach((x,j)=>x.classList.toggle('dit-la',j===i))}
 function parle(i){while(cache(i))i++;if(!P)return toast('La lecture audio n’est pas disponible');const j=++jeton;k=i;on=true;P.cancel();const u=new SpeechSynthesisUtterance(T[i]);u.lang='fr-FR';u.rate=mem.vit;u.onend=()=>{if(j===jeton&&on)i+1<T.length?parle(i+1):(on=false,k=0,dessine())};P.speak(u);dessine()}
 function joue(){if(!info)return parle(k);on=true;dessine();a.play().then(carte).catch(e=>{on=false;dessine();if(e.name!=='AbortError')toast('Le son n’a pas pu démarrer, réessaie')})}
 function pause(){on=false;jeton++;info?a.pause():P?.cancel();dessine()}
 // Commandes sur l'écran verrouillé
 function carte(){const M=navigator.mediaSession;if(!M||!window.MediaMetadata)return;M.metadata=new MediaMetadata({title:'L’essentiel en 2 minutes',artist:'Zoom Actus',album:EDIT,artwork:[{src:'icone-512.png',sizes:'512x512',type:'image/png'}]});
  for(const[n,f]of[['play',joue],['pause',pause],['nexttrack',()=>va(Math.min(T.length-1,ici()+1))],['previoustrack',()=>va(Math.max(0,ici()-1))]])try{M.setActionHandler(n,f)}catch{}}
 function va(i){if(info){a.currentTime=info.debuts[i]+.01;joue()}else parle(i)}
 a.addEventListener('timeupdate',()=>{const z=saut();if(z&&info&&a.currentTime>info.debuts[z[0]]-.2&&a.currentTime<info.debuts[z[1]]-.1)a.currentTime=info.debuts[z[1]];dessine()});a.addEventListener('pause',()=>{if(on&&!a.seeking){on=false;dessine()}});a.addEventListener('play',()=>{on=true;dessine()});a.addEventListener('ended',()=>{on=false;a.currentTime=0;dessine()});
 stage.addEventListener('input',e=>{if(!e.target.matches('#son input'))return;tire=true;e.target.style.setProperty('--p',e.target.value/10+'%');if(!info)return;$('son').querySelector('.tps').textContent=mn(info.duree*(1-e.target.value/1000)/mem.vit)});
 stage.addEventListener('change',e=>{if(!e.target.matches('#son input'))return;tire=false;const v=e.target.value/1000;if(info){a.currentTime=Math.min(info.duree-.1,v*info.duree);dessine()}else{k=Math.min(T.length-1,Math.floor(v*T.length));on?parle(k):dessine()}});
 return{va,vite,bascule:()=>on?pause():joue(),html:()=>{setTimeout(dessine);cherche();return T.length?`<div class="son" id="son"><div class="cmd"><button data-son aria-label="Écouter le résumé">${ICO(false)}</button><input type="range" min="0" max="1000" value="0" aria-label="Position dans le résumé audio"><span class="tps"></span></div><div class="vits" role="group" aria-label="Vitesse de lecture"><span>Vitesse</span>${VIT.map(v=>`<button data-vite="${v}">${dit(v)}</button>`).join('')}</div><p class="nson" hidden>Le résumé audio arrive dans quelques minutes. En attendant, ton téléphone lit le texte.</p><details class="av"><summary>Lire le texte</summary>${T.map((t,i)=>cache(i)?'':`<button data-para="${i}">${fr(t)}</button>`).join('')}<p class="nson">Voix de synthèse, d’après le corpus CML-TTS (licence CC BY 4.0).</p></details></div>`:''}}})();
// « L'essentiel » : les trois premiers thèmes de chaque onglet, en une phrase
function fillEss(){
 const G=tabs.map((t,i)=>({t,i,L:[...t.themes].sort((a,b)=>a.rang-b.rang).slice(0,3)})).filter(g=>g.L.length);
 $('ce').innerHTML=`<h2>L’essentiel en 2 minutes</h2><p class="lo">Édition du ${EDIT}</p>${son.html()}${G.map(({t,i,L})=>`<section class="c${i}"><h3>${t.name}</h3>${L.map(h=>`<button class="es" data-es="${h.t}-${h.r}">${themePic(h)}<span class="ti">${fr(h.lead)}</span></button>`).join('')}</section>`).join('')}${W?`<section class="c3"><h3>Météo ${fr(aVille(V.nom))}</h3><button class="es" data-es="wx">${WX.icon(W.days[0].kind)}<span class="ti">${WX.TXT[W.days[0].kind]}, de ${WX.deg(W.days[0].min)} à ${WX.deg(W.days[0].max)}. ${W.days[0].say}</span></button></section>`:''}`+BAS;
 $('ce').scrollTop=0}

// Météo
// Vigilance Météo-France : 2 jaune, 3 orange, 4 rouge. Un relevé de plus de 15 heures n'est plus affiché
let VIG=null;const NIV=['','','jaune','orange','rouge'],alertes=()=>VIG&&Date.now()/1000-VIG.le<54e3?(VIG.zones?VIG.zones[lettres(V.departement)]||[]:VIG.alertes).filter(a=>a.a>Date.now()/1000):null;
const quandV=a=>{const J=t=>new Date(t*1000).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),n=Date.now()/1000,j=t=>J(t)===J(n)?'':J(t)===J(n+86400)?' demain':' '+new Date(t*1000).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'long'}),h=t=>new Date(t*1000).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'2-digit'}).replace(/^0?(\d+):(\d+)$/,(_,x,m)=>x==='0'&&m==='00'?'minuit':x+' h'+(m==='00'?'':' '+m));
 // minuit appartient à la journée qui se termine
 if(a.de>n&&h(a.de)==='minuit'&&h(a.a)==='minuit'&&J(a.de)===J(a.a-60))return`${j(a.de).trim()}, toute la journée`;
 return a.de>n?`${j(a.de)||' aujourd’hui'}, de ${h(a.de)} à ${h(a.a)}${J(a.de)===J(a.a-60)?'':j(a.a-60)||' aujourd’hui'}`.trim():`en cours, jusqu’à${j(a.a-60)} ${h(a.a)}`};
const lienV=()=>'https://vigilance.meteofrance.fr/fr/'+V.departement.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,'-');
const vigi=(L,b)=>`<${b?'button data-vig':'a href="'+lienV()+'" target="_blank" rel="noopener noreferrer"'} class="vig v${L[0].c}"><svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3 2.500 21h21zM13 10v5M13 18v.1"/></svg><span class="ti">Vigilance ${NIV[L[0].c]}, ${fr(V.departement)}${L.map(a=>`<small><b>${a.p}</b>${a.c<L[0].c?` (${NIV[a.c]})`:''} : ${quandV(a)}</small>`).join('')}</span></${b?'button':'a'}>`;
// Sur les onglets d'actualités, seulement l'orange et le rouge
const bandeau=()=>{const L=(alertes()||[]).filter(a=>a.c>2);return L.length?vigi(L,1):''};
const etatV=()=>{const L=alertes();return L?.length?vigi(L):`<p class="rasv">${L?`<i></i>Vigilance : rien à signaler, ${fr(V.departement)}`:`<i class="q"></i>Vigilance indisponible, voir <a href="${lienV()}" target="_blank" rel="noopener noreferrer">Météo-France</a>`}</p>`};
async function vload(){try{const r=await fetch('vigilance.json?'+Date.now(),{cache:'no-store'});if(r.ok)VIG=await r.json()}catch{}
 document.querySelectorAll('.blocs').forEach(e=>e.innerHTML=bandeau()+bloc());const e=$('vigi');if(e)e.innerHTML=etatV()}
const age=()=>W?Date.now()-W.at:1/0;let wbusy=false;
function wdraw(){
 $('t3').innerHTML=W?`${WX.icon(W.days[0].kind)}${WX.deg(W.cur.temp)}`:WX.icon('part');$('t3').setAttribute('aria-label',`Météo ${aVille(V.nom)}${W?` : ${WX.TXT[W.days[0].kind]}, ${WX.deg(W.cur.temp)}`:''}`);pill(TL.news);
 $('l3').innerHTML=(W?WX.home(W,P15):`<div class="vide"><p>${wbusy?'Chargement de la météo…':'La météo est injoignable pour le moment.'}</p>${wbusy?'':'<button class="cta" data-wretry>Réessayer</button>'}</div>`)+BAS;$('carte')?.append(RADAR.el);{const e=$('vigi');if(e)e.innerHTML=etatV()}ajuste();if(W&&W.days[jour])fillDay(jour)}
// La date du jour occupe toute la largeur
function ajuste(){const e=$('dj');if(!e)return;e.style.fontSize='20px';const w=e.firstChild.getBoundingClientRect().width,L=e.getBoundingClientRect().width;if(w)e.style.fontSize=Math.min(27,Math.floor(200*L/w-.5)/10)+'px'}
new ResizeObserver(ajuste).observe(stage);document.fonts?.ready.then(ajuste);
async function wload(force){
 averses();if(wbusy||!force&&age()<18e5)return;wbusy=true;if(!W)wdraw();const model=mem.model,lieu=V.code;
 try{const raw=await WX.load(model);if(lieu!==V.code)throw 0;W=WX.build(raw);try{localStorage.setItem('zoom-meteo',JSON.stringify({...raw,ville:lieu}))}catch{}}catch{}
 wbusy=false;if(model!==mem.model||lieu!==V.code)return wload(true);wdraw()}
// Pluie dans l'heure : relevé à part, au quart d'heure ; en cas de panne, la ligne n'apparaît pas
let P15=null,le15=0;async function averses(){if(Date.now()-le15<6e5)return;le15=Date.now();try{P15=await WX.averses();if(W)wdraw()}catch{le15=0}}
let graphe='temp';
function fillDay(i){jour=i;rendJ($('w2'),i)}
function rendJ(P,i){ // la frise des jours reste en place pendant qu'on y glisse le doigt
 const c=P.querySelector('.sc');if(!c.querySelector('.frise'))c.innerHTML='<div class="jh"></div><div class="frise" role="slider" tabindex="0" aria-label="Jour affiché" aria-valuemin="1"></div><div class="jb"></div>';
 const f=c.querySelector('.frise');if(f.dataset.at!=W.at){f.dataset.at=W.at;f.innerHTML=WX.frise(W);f.setAttribute('aria-valuemax',W.days.length)}
 c.firstChild.innerHTML=WX.haut(W,i,graphe);c.lastChild.innerHTML=WX.bas(W,i)+BAS;[...f.children].forEach((x,k)=>x.classList.toggle('on',k===i));f.setAttribute('aria-valuenow',i+1);f.setAttribute('aria-valuetext',W.days[i].long);P.querySelector('.nav p').textContent=`${i+1} sur ${W.days.length}`}
{let f=null,id=null;const va=e=>{const b=f.getBoundingClientRect(),n=W.days.length,k=Math.max(0,Math.min(n-1,Math.floor((e.clientX-b.left-4)/(b.width-8)*n)));if(k!==jour)fillDay(k)};
 stage.addEventListener('pointerdown',e=>{const x=e.isPrimary&&e.target.closest('#w2 .frise');if(!x)return;solde();f=x;id=e.pointerId;stage.setPointerCapture(id);f.classList.add('tenu');va(e)});
 stage.addEventListener('pointermove',e=>{if(f&&e.pointerId===id)va(e)});
 for(const t of['pointerup','pointercancel'])stage.addEventListener(t,e=>{if(f&&e.pointerId===id){f.classList.remove('tenu');f=null}})}
try{const raw=JSON.parse(localStorage.getItem('zoom-meteo'));if(raw&&Date.now()-raw.at<432e5&&(raw.ville||TLS.code)===V.code)W=WX.build(raw)}catch{}
lists();wdraw();wload();vload();local();

// Navigation : trois piles de niveaux qui partent du même écran d'accueil. Les niveaux 2 et 3 sont des cartes posées sur la liste.
const STACK={news:['p1','p2'].map($),wx:['p1','w2'].map($),ess:['p1','e1','p2'].map($),suivi:['p1','e1','p2'].map($)};let mode='news',panels=STACK.news;
const FICHES=[$('e1'),$('p2'),$('w2'),TAMPON.p2,TAMPON.w2],opener=[],at=()=>panels[level].id,voile=el=>el.querySelector('.voile'),borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const voit=(el,x)=>el.style.visibility=x?'visible':'hidden';
// Ressort : position au cours du temps, de a vers b, avec la vitesse v du doigt. k = raideur, z = amorti (plus petit = plus de rebond)
function ressort(a,b,v=0,k=170,z=.74){
 const w=Math.sqrt(k),d=w*Math.sqrt(1-z*z),A=a-b,B=(v+z*w*A)/d;
 return{T:borne(Math.log((Math.abs(A)+Math.abs(B)+1e-6)/.0015)/(z*w),.2,1.15),f:t=>b+Math.exp(-z*w*t)*(A*Math.cos(d*t)+B*Math.sin(d*t))}}
// Chaque mouvement est calculé d'avance puis confié à l'iPhone (transformations et opacités seulement) : pas de saccade si la page travaille
let anims=[],clore=null,cours=null;
function joue(el,r,css){const n=Math.ceil(r.T*50),F=Array.from({length:n+1},(_,i)=>css(i===n?r.f(9):r.f(r.T*i/n))),a=el.animate(F,{duration:CALM?1:r.T*1000});anims.push(a);return a}
// Termine tout de suite le mouvement en cours : on peut enchaîner les gestes sans attendre
function solde(){clearTimeout(astuceT);const L=anims,f=clore;anims=[];clore=cours=null;L.forEach(a=>{a.onfinish=null;a.cancel()});f?.()}
const aLaFin=(a,f)=>{clore=f;a.onfinish=()=>{if(clore===f){clore=cours=null;anims=[];f()}}};

// Ouverture et fermeture. y : 0 = carte en place, 1 = carte sous l'écran ; s : rétrécissement du pincement
const fiche=(y,s=0)=>`perspective(1200px) translate3d(0,${(y*104).toFixed(3)}%,0) rotateX(${(borne(y,-.2)*24).toFixed(3)}deg) scale(${((1-.05*borne(y))*(1-s)).toFixed(4)})`;
const fond=t=>`scale(${(1-.07*t).toFixed(4)})`;
function pose(i,y,s=0){const A=panels[i-1],B=panels[i];voit(B,true);A.classList.add('recul');B.style.transform=fiche(y,s);A.style.transform=fond(1-borne(y,-.3));voile(A).style.opacity=.6*(1-borne(y))}
function repos(){ // état stable du niveau courant
 for(const el of FICHES){const i=panels.indexOf(el),la=i>0&&i<=level;voit(el,la);el.style.zIndex=el===panels[level]?3:1;el.style.transform=la?i<level?fond(1):fiche(0):fiche(1);voile(el).style.opacity=i>0&&i<level?.6:0;el.inert=i!==level;el.classList.remove('page')}
 const p=$('p1');p.inert=level>0;p.classList.toggle('recul',level>0);p.style.transform=level?fond(1):'none';voile(p).style.opacity=level?.6:0}
function use(k){if(mode===k)return;mode=k;panels=STACK[k]}
function aller(n,o={}){
 const was=level,i=Math.max(was,n),ferme=n<i,y0=o.y??(n>was?1:0);if(o.y==null)solde();
 if(!i)return;const A=panels[i-1],B=panels[i],s0=o.s||0;level=n;
 const fin=()=>{repos();if(n>was&&o.astuce!==0)astuceT=setTimeout(astuce,120)};
 if(n!==was||y0){if(ferme&&n<i-1)for(let k=n+1;k<i;k++)voit(panels[k],false);const F=ferme?panels[n]:A;
  voit(B,true);B.style.zIndex=3;F.classList.add('recul');
  if(o.sec)fin();else{
   const r=ressort(y0,ferme?1:0,o.v||0,ferme?150:165,ferme?.95:.72),r2=ressort(1-y0,ferme?0:1,-(o.v||0)*.5,ferme?210:170,ferme?.5:.72);
   B.style.transform=fiche(ferme?1:0);F.style.transform=ferme?'none':fond(1);voile(F).style.opacity=ferme?0:.6;
   const a=joue(B,r,y=>({transform:fiche(y,s0&&(ferme?s0:s0*borne(y/y0)))}));joue(F,r2,t=>({transform:fond(t)}));joue(voile(F),r2,t=>({opacity:.6*borne(t)}));
   const t0=performance.now();aLaFin(ferme?anims[1]:a,fin);cours=()=>({i,y:r.f(Math.min(r.T,(performance.now()-t0)/1000))})}}
 panels.forEach((el,k)=>el.inert=k!==n);
 if(n>was){if(!mem.known&&!VIS){mem.known=true;$('hint').style.opacity=0}if(at()==='p2'&&!VIS)mark();save()}
 if(o.focus)(n<was&&opener[n+1]?.isConnected?opener[n+1]:panels[n].querySelector('.back')||$('t'+tab)).focus({preventScroll:true});
 if(n<was)montre()}
// Au retour, la liste montre la dernière news lue
function montre(){const q=()=>at()==='p1'&&mode==='news'&&theme?document.querySelector(`[data-theme-id="${theme.t}-${theme.r}"]`):null;
 if(at()==='p1'&&mode==='news'&&theme&&tabs[theme.t].themes[theme.r]?.label===theme.label&&!q()){plus[(theme.calme?'d':'s')+theme.t]=true;refait(true)}
 const e=q(),c=e?.closest('.sc');if(!e||c.hidden)return;
 const u=e.offsetTop,h=c.clientHeight;if(u<c.scrollTop||u+e.offsetHeight>c.scrollTop+h)c.scrollTop=u-h/2+e.offsetHeight/2}
function mark(){delete mem.vus[theme.label];mem.vus[theme.label]=EDITION.at;const K=Object.keys(mem.vus);if(K.length>250)delete mem.vus[K[0]];mem.seen=[];compteur();if(mode==='suivi'&&at()==='p2')document.querySelectorAll('[data-mien]').forEach(b=>{const h=suivisL()[b.dataset.mien];if(h&&!h.hors&&lu(h))b.querySelector('small').textContent=`${fr2(h.label)} · lu${h.dos?' · dossier':''}`})}
function prepare(el){ // remplit le niveau suivant à partir du bloc touché ; 'open' pour un article
 if(!el)return false;const D=el.dataset,P=at(),th=s=>{const[t,r]=s.split('-');fillTheme(tabs[t].themes[r])};
 if(P==='p2'&&D.art)return'open';solde();
 if(P==='p1'&&D.themeId){use('news');th(D.themeId)}
 else if(P==='p1'&&'home'in D){use('ess');fillEss();wload()}
 else if(P==='p1'&&'suivis'in D){use('suivi');fillSuivis()}
 else if(P==='e1'&&D.mien)fillTheme(suivisL()[D.mien]);
 else if(P==='p1'&&D.day&&W){use('wx');graphe='temp';fillDay(+D.day);$('w2').querySelector('.sc').scrollTop=0}
 else if(P==='e1'&&D.es&&D.es!=='wx')th(D.es);
 else return false;
 opener[level+1]=el;return true}
// Article : la carte avance vers nous puis la page du média s'ouvre ; au retour, l'écran est remis en place
// En plein écran (icône de l'écran d'accueil), l'adresse « x-safari-https » demande à l'iPhone d'ouvrir l'article dans le vrai Safari
let vol=0,busy=false;const PLEIN=navigator.standalone===true;
// En plein écran, l'iPhone annonce une page moins haute que l'écran et laisse une bande vide en bas. On prend la vraie hauteur ;
// si le bas se retrouvait coupé, le réglage « Utiliser tout l'écran » revient à un simple fondu
// Safari peut aussi agrandir toute la page (115 %, par exemple) : la hauteur de l'écran est ramenée à cette échelle, sinon le bas est coupé
let bande=false;function fondu(){const r=document.documentElement,p=innerHeight>innerWidth,z=borne(innerWidth/screen.width,.3,3),H=Math.round(screen.height*z);if(PLEIN&&p&&H-innerHeight>20)bande=true;r.style.setProperty('--H',H+'px');r.classList.toggle('haut',bande&&p&&mem.haut);r.classList.toggle('fondu',bande&&p&&!mem.haut)}
fondu();addEventListener('resize',fondu);addEventListener('scroll',()=>{if(bande&&!document.activeElement?.matches('input'))scrollTo(0,0)});
function atterrir(){clearTimeout(vol);vol=0;busy=false;solde();repos()}
function launch(a,el){
 if(busy)return;solde();busy=true;toast(`Ouverture sur ${fr(a.media)}…`);const P=panels[level];
 if(!CALM){anims.push(P.animate([{},{transform:'scale(1.05)'}],{duration:260,easing:'ease-in',fill:'forwards'}),voile(P).animate([{},{opacity:.6}],{duration:260,fill:'forwards'}))}
 if(!mem.lus.includes(code(a))){mem.lus=[...mem.lus,code(a)].slice(-500);save()}
 const b=el||P.querySelector(`[data-art="${a.i}"]`);b?.classList.add('lu');b?.querySelector('.past')?.remove();
 if(PLEIN&&mem.ouvre==='safari'){setTimeout(()=>{location.href='x-safari-'+a.url;vol=setTimeout(()=>{atterrir();if(!document.hidden)toast('Safari ne s’est pas ouvert ?',()=>{location.href=a.url},'Ouvrir ici')},1800)},CALM?0:260);return}
 try{sessionStorage.setItem('retour',el?'':theme.key)}catch{}
 setTimeout(()=>{location.href=a.url;vol=setTimeout(atterrir,1800)},CALM?0:260)}
addEventListener('pageshow',e=>{if(e.persisted)atterrir()});
// Safari a pris la main : on remet l'écran en place tout de suite, sans message au retour
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vol&&PLEIN)atterrir()});

// D'une news à l'autre, d'un jour à l'autre. t : 0 = carte du dessus en place, 1 = carte partie à gauche
const HAUT={
 carte:t=>`perspective(1100px) translate3d(${(-t*122).toFixed(3)}%,${(Math.abs(t)*3).toFixed(3)}%,0) rotateY(${(borne(t,-.3)*30).toFixed(3)}deg) rotateZ(${(-t*9).toFixed(3)}deg)`,
 page:t=>t<0?`translate3d(${(-t*100).toFixed(3)}%,0,0)`:`perspective(1700px) translateX(-50%) rotateY(${(-t*96).toFixed(3)}deg) skewY(${(-Math.sin(Math.PI*borne(t))*5).toFixed(3)}deg) translateX(50%)`};
const BAS2={carte:t=>`translate3d(0,${((1-t)*2.5).toFixed(3)}%,0) scale(${(1-.09*(1-t)).toFixed(4)})`,page:()=>'none'};
const style2=()=>HAUT[mem.tourne]?mem.tourne:'carte';
let N=null;
const voisin=s=>at()==='p2'?theme.L[theme.r+s]:at()==='w2'&&W.days[jour+s]?jour+s:undefined;
function debutN(s){
 const P=at(),n=voisin(s),C=panels[level],B=TAMPON[P],m=style2();
 if(N)voit(N.B,false);
 if(n==null){N={s,C,B,m,bout:true};C.style.zIndex=3;return}
 if(P==='p2')rendT(B,n);else{rendJ(B,n);B.querySelector('.sc').scrollTop=C.querySelector('.sc').scrollTop}
 const H=s>0?C:B,L=s>0?B:C;H.style.zIndex=3;L.style.zIndex=2;C.style.transform='none';voit(B,true);
 for(const e of[H,L])e.classList.toggle('page',m==='page'&&e===H);
 N={s,n,P,C,B,H,L,m};poseN(s>0?0:1)}
function poseN(t){const{H,L,C,m,bout}=N;if(bout){C.style.transform=HAUT.carte(t);return}
 H.style.transform=HAUT[m](t);L.style.transform=BAS2[m](t);voile(H).style.opacity=m==='page'?.7*borne(t):0;voile(L).style.opacity=.45*(1-borne(t))}
function finN(ok,t,v){ // t : position au lâcher, v : vitesse en largeurs par seconde
 const X=N;N=null;const{s,n,P,C,B,H,L,m,bout}=X;
 if(bout){const r=ressort(t,0,v,260,.55);C.style.transform=fiche(0);aLaFin(joue(C,r,x=>({transform:HAUT.carte(x)})),repos);return}
 const but=ok===s>0?1:0,r=ressort(t,but,v,m==='page'?120:150,but?.98:m==='page'?.9:.72),r2=ressort(t,but,v,190,.55);
 if(ok){echange(P);if(P==='p2'){theme=n;if(!VIS)mark()}else jour=n;mem.gl=(mem.gl||0)+(X.geste?1:0);save()}
 H.style.transform=HAUT[m](but);L.style.transform=BAS2[m](but);
 const a=joue(H,r,x=>({transform:HAUT[m](x)}));joue(L,r2,x=>({transform:BAS2[m](x)}));joue(voile(L),r2,x=>({opacity:.45*(1-borne(x))}));if(m==='page')joue(voile(H),r,x=>({opacity:.7*borne(x)}));
 voile(L).style.opacity=0;voile(H).style.opacity=0;panels.forEach((el,k)=>el.inert=k!==level);TAMPON[P].inert=true;aLaFin(a,repos)}
// La carte voisine devient la carte courante : elle reprend son nom et sa place dans les piles
function echange(P){const A=$(P),B=TAMPON[P];A.removeAttribute('id');B.id=P;TAMPON[P]=A;for(const L of Object.values(STACK)){const k=L.indexOf(A);if(k>0)L[k]=B}}
function go(s){if(busy||!level)return;solde();if(voisin(s)==null)return;debutN(s);finN(true,s>0?0:1,0)}
// Premières ouvertures : la carte se décale un peu et une main montre le geste
let astuceT=0;
function astuce(){
 if(VIS||CALM||g||anims.length||!level||(mem.gl||0)>2||(mem.vu||0)>7||inSet())return;const s=voisin(1)!=null?1:-1;if(voisin(s)==null)return;
 mem.vu=(mem.vu||0)+1;save();const C=panels[level],B=TAMPON[at()];if(at()==='p2')rendT(B,voisin(s));else rendJ(B,voisin(s));
 voit(B,true);B.style.zIndex=2;B.style.transform='none';voile(B).style.opacity=.3;$('geste').lastChild.textContent=at()==='p2'?'Glisse pour changer d’actualité':'Glisse pour changer de jour';$('geste').classList.add('on');
 const a=C.animate([0,.1,.1,0,-.07,-.07,0].map((t,i)=>({transform:HAUT.carte(t),offset:[0,.2,.32,.52,.7,.8,1][i],easing:'ease-in-out'})),{duration:1900});anims.push(a);
 aLaFin(a,()=>{$('geste').classList.remove('on');repos()})}

// Onglets (accueil et réglages) : les listes glissent côte à côte et la pastille suit
const liste=(T,k)=>$(T.l+k);
function poseT(T,q){
 const i=T.get(),s=Math.sign(q),j=voisinT(T,i,s),C=liste(T,i),B=s&&liste(T,j);C.style.transform=`translate3d(${-q*100}%,0,0)`;
 for(let k=0;k<T.n;k++)if(k!==i&&k!==j){liste(T,k).hidden=true;liste(T,k).style.transform=''}
 if(B){B.hidden=false;B.style.transform=`translate3d(${(s-q)*100}%,0,0)`}
 const b=T.box.querySelectorAll('button');if(s&&j!==i+s&&b[j])return tourP(T,b[i],b[j],s,Math.abs(q));jumeau(T)?.remove();
 const x=b[i],y=b[i+s]||x,f=Math.abs(q),p=T.box.querySelector('.pill'),m=(a,z)=>a+(z-a)*f;
 p.style.cssText=`transition:none;width:${m(x.offsetWidth,y.offsetWidth)}px;transform:translateX(${m(x.offsetLeft,y.offsetLeft)-(y===x?q*-30:0)}px)`}
// Boucle : après le dernier onglet vient le premier. La pastille sort d'un côté pendant que sa jumelle entre de l'autre
const voisinT=(T,i,s)=>T.boucle?(i+s+T.n)%T.n:i+s,jumeau=T=>T.box.querySelector('.pill.bis');
const coins=(T,x,y,s)=>{const L=T.box.offsetWidth+8;return{x0:x.offsetLeft,x1:s>0?L:-x.offsetWidth-8,y0:s>0?-y.offsetWidth-8:L,y1:y.offsetLeft}};
function tourP(T,x,y,s,f){const p=T.box.querySelector('.pill:not(.bis)');let z=jumeau(T);if(!z){z=p.cloneNode();z.removeAttribute('id');z.classList.add('bis');p.after(z)}
 const c=coins(T,x,y,s);p.style.cssText=`transition:none;width:${x.offsetWidth}px;transform:translateX(${c.x0+(c.x1-c.x0)*f}px)`;z.style.cssText=`transition:none;width:${y.offsetWidth}px;transform:translateX(${c.y0+(c.y1-c.y0)*f}px)`}
function finP2(T,x,y,s,f,but){ // termine le tour : la pastille qui reste est toujours la principale
 tourP(T,x,y,s,f);const p=T.box.querySelector('.pill:not(.bis)'),z=jumeau(T),c=coins(T,x,y,s),t=(a,b)=>`translateX(${a+(b-a)*but}px)`,o={duration:CALM?1:330,easing:'cubic-bezier(.2,.9,.3,1)'};
 const A=p.animate([{transform:p.style.transform},{transform:t(c.x0,c.x1)}],o),B=z.animate([{transform:z.style.transform},{transform:t(c.y0,c.y1)}],o);p.style.transform=t(c.x0,c.x1);z.style.transform=t(c.y0,c.y1);
 (but?B:A).onfinish=()=>{jumeau(T)?.remove();pill(T);p.style.transition='none';p.offsetWidth;p.style.transition='';};void A}
function vaT(T,k,q=0,v=0,sens=0){ // q : décalage déjà fait par le doigt ; sens : imposé pour passer du dernier onglet au premier
 const i=T.get();if(!q)solde();if(k===i&&!q)return;const s=sens||Math.sign(q)||Math.sign(k-i),j=voisinT(T,i,s),A=liste(T,i),B=k===i?liste(T,j):liste(T,k),x0=k===i?q:q-s,tour=T.boucle&&j!==i+s&&(k===j||k===i),b=T.box.querySelectorAll('button');
 T.set(k);if(tour)finP2(T,b[i],b[j],s,Math.abs(q),k===i?0:1);const C=liste(T,k),O=k===i?B:A,r=ressort(x0,0,v,210,.82);C.style.transform='';
 const a=joue(C,r,x=>({transform:`translate3d(${-x*100}%,0,0)`}));
 if(O){O.hidden=false;O.style.transform=`translate3d(${(k===i?s:-s)*100}%,0,0)`;joue(O,r,x=>({transform:`translate3d(${((k===i?s:-s)-x)*100}%,0,0)`}))}
 aLaFin(a,()=>{if(O){O.hidden=true;O.style.transform=''}})}

// Marque « Nouveau sujet » : un toucher la retire, avec retour possible
let undo=null,tt=0;
function toast(s,f,n='Annuler'){undo=f;$('toast').innerHTML=`<span>${s}</span>${f?`<button data-undo>${n}</button>`:''}`;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),f?5000:2600)}
function calm(label){
 mem.calm=[...mem.calm,label].slice(-80);save();
 for(const h of tabs.flatMap(t=>t.themes))if(h.label===label){h.fresh=0;document.querySelector(`[data-theme-id="${h.t}-${h.r}"]`)?.classList.remove('fresh')}
 for(const b of[...document.querySelectorAll('[data-calm]')].filter(b=>b.dataset.calm===fr2(label))){const x=b.closest('.alert')||b;x.animate([{},{transform:'scale(.4)',opacity:0}],{duration:CALM?0:220,easing:'ease-in'}).onfinish=()=>x.remove()}
 dots();toast('Marque « Nouveau » retirée',()=>{mem.calm=mem.calm.filter(x=>x!==label);save();refait();const x=theme&&retrouve(theme);if(x&&at()==='p2')fillTheme(x)})}
const fr2=s=>{const t=document.createElement('i');t.innerHTML=fr(s);return t.textContent};

// Gestes : sur le côté = aller au voisin ; vers le bas, en haut du texte ou par la poignée = fermer la carte ; pincer = fermer aussi
let g=null,mute=-1e9,pince=null;
const inSet=()=>$('set').classList.contains('open');
stage.addEventListener('contextmenu',e=>{if(g)e.preventDefault()});
stage.addEventListener('pointerdown',e=>{
 if($('geste').classList.contains('on'))solde();
 if(!e.isPrimary)return;g=null;if(e.button||busy||pince||e.target.closest('input:not([type=checkbox],[type=radio]),#toast,.frise,.cmd'))return;
 const S=inSet(),R=S?$('set'):panels[level],sc=e.target.closest('.sc');
 g={id:e.pointerId,x:e.clientX,y:e.clientY,S,tire:(S||level>0)&&R.contains(e.target)&&(!sc||sc.scrollTop<=0),lock:'',px:e.clientX,py:e.clientY,pt:e.timeStamp,vx:0,vy:0}});
stage.addEventListener('pointermove',e=>{
 if(!g||e.pointerId!==g.id)return;
 const dt=e.timeStamp-g.pt;if(dt>0){g.vx=.6*(e.clientX-g.px)/dt+.4*g.vx;g.vy=.6*(e.clientY-g.py)/dt+.4*g.vy;g.px=e.clientX;g.py=e.clientY;g.pt=e.timeStamp}
 const dx=e.clientX-g.x,dy=e.clientY-g.y,L=stage.clientWidth,H=stage.clientHeight;
 if(!g.lock){
  if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
  if(VIS&&VIS.geste!==(Math.abs(dx)>Math.abs(dy)*.8?'cote':'bas')){g=null;return}
  if(Math.abs(dx)>Math.abs(dy)*.8){if(!g.S&&at()==='e1'){g=null;return}solde();g.lock=g.S||!level?'T':'N';g.T=g.S?TL.set:TL.news}
  else if(dy>0&&g.tire){if(!g.S){const c=cours?.();solde();if(c&&c.i===level&&c.y>0)g.y0=c.y}g.lock=g.S?'SY':'Y'}
  else{g=null;return}
  g.x=e.clientX;g.y=e.clientY;try{stage.setPointerCapture(e.pointerId)}catch{}
  return}
 if(g.lock==='T'){let q=-dx/L;const i=g.T.get(),k=voisinT(g.T,i,Math.sign(q));if(k<0||k>=g.T.n)q*=.2;g.q=borne(q,-1,1);poseT(g.T,g.q)}
 else if(g.lock==='N'){let q=borne(-dx/L*1.05,-1,1);const s=q<0?-1:1;if(!N||N.s!==s&&Math.abs(q)>.01)debutN(s);if(!N)return;if(N.s!==s)q=0;g.q=q;if(N.bout)g.t=q*.18;else g.t=N.s>0?q:1+q;poseN(g.t)}
 else if(g.lock==='Y'){let y=dy/H+(g.y0||0);if(y<0)y*=.15;g.q=y;pose(level,y)}
 else{g.q=Math.max(0,dy/H);$('set').style.cssText=`transition:none;transform:translateY(${g.q*H}px)`}});
function end(e,annule){
 if(!g||e.pointerId!==g.id)return;const k=g;g=null;if(!k.lock)return;mute=e.timeStamp;
 const tard=e.timeStamp-k.pt>90,vx=tard?0:k.vx,vy=tard?0:k.vy,L=stage.clientWidth,H=stage.clientHeight,q=k.q||0;
 // Un déplacement de 12 % suffit, ou un petit coup rapide ; repartir en arrière annule
 const part=(q,v)=>!annule&&q!==0&&(v*Math.sign(q)>-.15)&&(Math.abs(q)>.12||Math.abs(q)*L>6&&v*Math.sign(q)>.12);
 if(k.lock==='T'){if(!q)return poseT(k.T,0);const i=k.T.get(),j=voisinT(k.T,i,Math.sign(q));vaT(k.T,j>=0&&j<k.T.n&&part(q,-vx)?j:i,q,-vx*1000/L)}
 else if(k.lock==='N'){if(!N)return repos();N.geste=true;finN(!N.bout&&part(q,-vx),k.t,-vx*1000/L*(N.bout?.18:1))}
 else if(k.lock==='Y')aller(!annule&&vy>-.2&&(q>.14||q>.015&&vy>.4)?level-1:level,{y:q,v:vy*1000/H,astuce:0});
 else{const f=!annule&&vy>-.2&&(q>.14||q>.015&&vy>.4);$('set').offsetWidth;$('set').style.cssText='';if(f)closeSet()}}
stage.addEventListener('pointerup',e=>end(e));
stage.addEventListener('pointercancel',e=>end(e,true));
// Pincement : la carte rétrécit entre les doigts
const ecart=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
stage.addEventListener('touchstart',e=>{
 if(e.touches.length!==2||VIS||!mem.pince||!level||inSet()||busy)return;
 if(g?.lock)end({pointerId:g.id,timeStamp:e.timeStamp},true);g=null;solde();pince={d:ecart(e.touches),s:0}},{passive:true});
stage.addEventListener('touchmove',e=>{
 if(pince&&e.touches.length>1){if(e.cancelable)e.preventDefault();const s=borne((1-ecart(e.touches)/pince.d)*.6,0,.6);pince.s=s;pose(level,s*.48,s);return}
 if((g?.lock||pince)&&e.cancelable)e.preventDefault()},{passive:false});
const finP=(e,annule)=>{if(!pince||e.touches.length>1)return;const{s}=pince;if(s!=null){pince.s=null;if(s)aller(!annule&&s>.12?level-1:level,{y:s*.48,s,astuce:0});else repos()}if(!e.touches.length){pince=null;mute=e.timeStamp}};
stage.addEventListener('touchend',e=>finP(e));stage.addEventListener('touchcancel',e=>finP(e,true));
stage.addEventListener('gesturestart',e=>{if(mem.pince&&level)e.preventDefault()});
stage.addEventListener('click',e=>{
 if(e.detail&&e.timeStamp-mute<80){e.preventDefault();e.stopPropagation();return}
 if(e.target.closest('#set,#ville,#tuto,#test,#plan'))return;
 if(VIS&&!VIS.clic(e)){e.preventDefault();e.stopPropagation();return}
 const c=e.target.closest('[data-calm]');if(c){e.preventDefault();e.stopPropagation();calm(c.dataset.calm);return}
 const focus=!e.detail,b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if('set'in D)openSet(b);
 else if('undo'in D){$('toast').classList.remove('on');undo?.()}
 else if('maj'in D)actualiser();
 else if(D.es==='wx'){aller(0,{focus});TL.news.set(3)}
 else if(D.courbe){graphe=D.courbe;fillDay(jour)}
 else if(D.suite){plus[D.suite]=true;refait(true)}
 else if(D.aller){const c=b.closest('.sc'),x=c.querySelector(`[data-s="${D.aller}"]`);c.scrollTo({top:c.scrollTop+x.getBoundingClientRect().top-c.getBoundingClientRect().top-6,behavior:CALM?'auto':'smooth'})}
 else if('son'in D)son.bascule();
 else if('vite'in D)son.vite(D.vite);
 else if('prepare'in D)demandeVille();
 else if('relocal'in D){locEtat='';refait(true);local(true)}
 else if(D.loc)launch(LOC.arts[D.loc],b);
 else if('aide'in D)visite();
 else if(D.para)son.va(+D.para);
 else if('vig'in D)vaT(TL.news,3);
 else if('plan'in D)ouvrePlan(theme);
 else if('suivre'in D){solde();suivre(theme)}
 else if(D.toutlu)toutLu(+D.toutlu)
 else if('wretry'in D)wload(true);
 else if(D.tab)vaT(TL.news,+D.tab);
 else if('back'in D)aller(level-1,{focus});
 else if('next'in D)go(1);
 else avance(b,focus)},true);
function avance(b,focus){const p=prepare(b);if(p==='open')launch(theme.articles[b.dataset.art]);else if(p){b.offsetWidth;aller(level+1,{focus})}}
addEventListener('keydown',e=>{
 if(VIS||$('ville').classList.contains('open'))return;
 if(planOuvert()){if(e.key==='Escape')fermePlan();return}
 const f=document.activeElement;if(f?.matches('input:not([type=checkbox],[type=radio])'))return;
 const T=f?.dataset.tab?TL.news:f?.dataset.stab?TL.set:null,s=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(T&&s){const k=voisinT(T,T.get(),s);if(k>=0&&k<T.n){vaT(T,k,0,0,s);T.box.querySelectorAll('button')[k].focus()}return}
 if(inSet()){if(e.key==='Escape')closeSet();return}
 if(f?.matches('.frise')&&s){const k=jour+s;if(W.days[k])fillDay(k);return}
 if(s&&level)go(s);else if(e.key==='Escape'&&level)aller(level-1,{focus:true})});
repos();
// Filet de sécurité : un cadre fixe décalé par le clavier est aussitôt remis en place
stage.addEventListener('scroll',e=>{const t=e.target;if(t===stage||t.matches?.('.panel,#set,.listes')){t.scrollTop=0;t.scrollLeft=0}},true);

// Retour d'un article ouvert dans le même onglet : on retrouve le thème
try{const k=sessionStorage.getItem('retour');sessionStorage.removeItem('retour');const h=k&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&[...tabs.flatMap(t=>t.themes),...suivisL()].find(h=>h.key===k);if(h){if(h.hors){use('suivi');fillSuivis()}TL.news.set(h.t);fillTheme(h);aller(h.hors?2:1,{sec:true,astuce:0})}}catch{}

// Réglages : Affichage, Actus, Météo, Sources
let from=null,avant='';
const today={};EDITION.tabs.forEach(t=>t.themes.forEach(h=>h.arts.forEach(x=>today[x.site]=(today[x.site]||0)+1)));
const count=()=>{const n=SOURCES.filter(s=>!mem.off.includes(s[1])).length;$('cnt').textContent=`${n} sources actives sur ${SOURCES.length}`;$('all').hidden=n===SOURCES.length};
const seg=(k,L)=>`<div class="card seg" style="grid-template-columns:repeat(${L.length>4?3:L.length},1fr)">${L.map(([v,n])=>`<button data-opt="${k}" data-val="${v}" aria-pressed="${String(mem[k])===String(v)}">${n}</button>`).join('')}</div>`;
const words=k=>`<div class="mots">${mem[k].map((w,i)=>`<button data-del="${k}" data-i="${i}" aria-label="Supprimer ${fr(w)}">${fr(w)}<i>×</i></button>`).join('')}</div>`;
const mots=(k,t,p,n)=>`<h3>${t}</h3><form class="card mot" data-k="${k}"><input type="text" aria-label="${t}" placeholder="${p}" maxlength="40" enterkeyhint="done" autocomplete="off"><button>Ajouter</button></form><div id="m-${k}">${words(k)}</div><p class="note">${n}</p>`;
// Réglages rarement utiles, repliés. Sans clé GitHub, la partie s'ouvre d'elle-même
const deplie={},av=(i,h)=>`<details class="av" data-av="${i}"${deplie[i]?' open':''}><summary>Avancé</summary>${h}</details>`;
$('set').addEventListener('toggle',e=>{const k=e.target.dataset?.av;if(k)deplie[k]=e.target.open},true);
function fillSet(){
 $('s0').innerHTML=`<h3>Apparence</h3>${seg('look',[['auto','Auto'],['dark','Sombre'],['light','Clair']])}<p class="note">Auto suit le réglage de ton téléphone.</p><h3>Taille du texte</h3>${seg('size',[[.92,'Petit'],[1,'Normal'],[1.12,'Grand'],[1.25,'Très grand']])}${av(0,`<h3>Changement d’actualité</h3>${seg('tourne',[['carte','Carte qui s’enlève'],['page','Page qui se tourne']])}<p class="note">Pour passer d’une actualité ou d’un jour à l’autre, en glissant à gauche ou à droite.</p><h3>Fermer une carte</h3><div class="card"><label class="so"><b>Pincer pour fermer</b><input type="checkbox" role="switch" data-sw="pince"${mem.pince?' checked':''}></label></div><p class="note">Tirer la carte vers le bas fonctionne toujours. Avec le pincement, on ne peut plus agrandir une actualité avec deux doigts.</p>${bande?`<h3>Plein écran</h3><div class="card"><label class="so"><b>Utiliser tout l’écran</b><input type="checkbox" role="switch" data-sw="haut"${mem.haut?' checked':''}></label></div><p class="note">À désactiver si le bas des pages est coupé.</p>`:''}`)}<h3>Aide</h3><div class="card"><div class="so"><b>Visite guidée</b><button class="lien" data-visite>Revoir</button></div></div><p class="note">Tes choix sont enregistrés sur ce téléphone, sans compte.</p>${DEV()?reserve():''}`+BAS;
 $('s1').innerHTML=`<h3>Ta ville</h3><div class="card"><div class="so"><b>${fr(V.nom)}</b><button class="lien" data-ville>Changer</button></div></div><p class="note">Pour le troisième onglet, la météo et la vigilance.</p><h3>Onglet à l’ouverture</h3>${seg('start',[[-1,'Dernier vu'],...tabs.map((t,i)=>[i,t.name]),[3,'Météo']])}<h3>Sujets affichés d’abord</h3>${seg('court',[[5,'5'],[7,'7'],[10,'10'],[0,'Tous']])}<p class="note">Les autres restent à portée de main, sous « Voir la suite ».</p>${PLEIN?`<h3>Ouvrir les articles</h3>${seg('ouvre',[['safari','Dans Safari'],['app','Dans Zoom Actus']])}<p class="note">Dans Safari : mode Lecteur, résumé et tes réglages habituels. Pour revenir, touche « Zoom Actus » en haut à gauche de l’écran.</p>`:''}<h3>Articles</h3><div class="card"><label class="so"><b>Masquer les « Parfois payant »</b><input type="checkbox" role="switch" data-sw="free"${mem.free?' checked':''}></label></div>${av(1,`${mots('follow','Mots-clés à suivre','Exemple : Airbus','Les sujets concernés portent la mention « Suivi » et sont toujours affichés d’abord.')}${mots('hide','Mots-clés à masquer','Exemple : football','Les sujets et articles concernés disparaissent.')}`)}`+BAS;
 $('s2').innerHTML=`<h3>Modèle de prévision</h3><div class="card">${WX.MODELS.map(([v,n,d])=>`<label class="so"><span class="md"><b>${n}</b><small>${d}</small></span><input type="radio" name="model" data-model="${v}"${mem.model===v?' checked':''}></label>`).join('')}</div><p class="note">Quand un modèle ne va pas jusqu’au bout, le mode automatique prend le relais. Pour obtenir la météo, l’application interroge Open-Meteo, un service gratuit.</p>`+BAS;
 $('s3').innerHTML=`<div class="sh"><h3 id="cnt"></h3><button id="all">Tout réactiver</button></div><div class="card">${SOURCES.map(([n,s])=>`<label class="so">${logo({media:n,site:s})}<span class="md"><b>${fr(n)}</b>${today[s]?`<small>${today[s]} article${today[s]>1?'s':''} dans cette édition</small>`:''}</span><input type="checkbox" role="switch" data-site="${fr(s)}"${mem.off.includes(s)?'':' checked'}></label>`).join('')}</div><p class="note">Une source désactivée disparaît des articles proposés. Si un sujet n’a plus aucun article, il est masqué. Les résumés, eux, ne changent pas.</p>`+BAS;count()}
// Visible du seul propriétaire
const reserve=()=>`<h3>Espace propriétaire</h3><div class="card"><div class="so"><b>Voir comme un lecteur</b><button class="lien" data-test>Essayer</button></div></div><p class="note">Tu découvres l’application comme un nouvel utilisateur : choix de la ville, visite, aucun bouton réservé. Tes propres réglages ne bougent pas.</p><h3>Clé de mise à jour</h3>${cle()?'<div class="card"><div class="so"><b>Clé enregistrée</b><button class="lien" data-verif>Vérifier</button><button class="lien" data-oubli>Supprimer</button></div></div>':`<form class="card mot" data-cle><input type="password" aria-label="Clé GitHub" placeholder="Coller la clé GitHub" autocomplete="off"><button>Enregistrer</button></form>`}<p class="note">Cette clé t’autorise à lancer une nouvelle édition. Elle reste sur cet iPhone et n’est envoyée qu’à GitHub. <a href="https://github.com/settings/personal-access-tokens/new?name=Zoom+Actus+2&description=Bouton+de+mise+a+jour&target_name=CrouzMan&expires_in=365&actions=write" target="_blank" rel="noopener noreferrer">Créer la clé</a></p>`;
const etat=()=>JSON.stringify([mem.off,mem.free,mem.follow,mem.hide,mem.court]);
function openSet(b,t){
 if(inSet()){TL.set.set(0);return}
 if(t!=null)TL.set.set(t);
 from=b;avant=etat();fillSet();for(let i=0;i<4;i++)$('s'+i).scrollTop=0;
 $('set').inert=false;$('set').classList.add('open');panels[level].inert=true;pill(TL.set);$('set').querySelector('[data-close]').focus({preventScroll:true})}
function closeSet(){
 $('set').classList.remove('open');$('set').inert=true;panels[level].inert=false;
 if(avant!==etat()){const v=theme;refait();if(at()==='e1')mode==='suivi'?fillSuivis():fillEss();else if(at()==='p2'){const h=retrouve(v);if(h)fillTheme(h);else aller(0)}}
 (from?.isConnected?from:$('t'+tab)).focus({preventScroll:true})}
// Boutons réservés : la flèche de mise à jour n'existe que pour le propriétaire
function roles(){$('maj').hidden=!DEV();$('test').hidden=!TEST}
roles();
{let n=0,t=0;stage.addEventListener('click',e=>{if(TEST||!e.target.closest('.bas span'))return;if(Date.now()-t>900)n=0;t=Date.now();if(++n<7)return;n=0;const d=DEV();if(d&&lit('zoom-cle'))return;ecrit('zoom-dev',d?'':'1');roles();if(inSet())fillSet();toast(d?'Espace propriétaire masqué':'Espace propriétaire affiché dans les réglages')})}
$('test').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('fini'in b.dataset)ecrit('zoom-test','');ecrit('zoom-essai','');location.reload()});
const sys=matchMedia('(prefers-color-scheme:light)');
function paint(){const l=mem.look==='light'||mem.look==='auto'&&sys.matches;document.documentElement.classList.toggle('light',l);fondu();document.querySelector('[name=theme-color]').content=l?'#f2f2f6':'#12131c';stage.style.setProperty('--fz',mem.size);stage.classList.toggle('pince',!!mem.pince);pill(TL.news);pill(TL.set)}
paint();setTimeout(()=>stage.classList.remove('neuf'),1300);sys.addEventListener('change',paint);
$('set').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if('close'in D)closeSet();
 else if('set'in D){TL.set.set(0);$('s0').scrollTop=0}
 else if('verif'in D)verifie();
 else if('ville'in D)choisir();
 else if('visite'in D){closeSet();visite()}
 else if('oubli'in D){ecrit('zoom-dev','1');cle('');fillSet();roles()}
 else if('test'in D){ecrit('zoom-essai','');ecrit('zoom-test','1');location.reload()}
 else if(D.stab)vaT(TL.set,+D.stab);
 else if(D.opt){mem[D.opt]=isNaN(D.val)?D.val:+D.val;save();paint();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(D.del){mem[D.del].splice(+D.i,1);save();$('m-'+D.del).innerHTML=words(D.del)}
 else if(b.id==='all'){mem.off=[];save();$('s3').querySelectorAll('[data-site]').forEach(x=>x.checked=true);count()}});
$('set').addEventListener('submit',e=>{e.preventDefault();if('cle'in e.target.dataset){const v=e.target.querySelector('input').value.trim();if(!/^(github_pat_|gh[a-z]_)\w+$/.test(v))return toast('Cette clé ne ressemble pas à une clé GitHub');cle(v);const y=$('s0').scrollTop;fillSet();$('s0').scrollTop=y;return verifie()}const k=e.target.dataset.k,i=e.target.querySelector('input'),w=i.value.trim();if(norm(w).trim()&&!mem[k].some(x=>norm(x)===norm(w))){mem[k].push(w);save();$('m-'+k).innerHTML=words(k)}i.value=''});
$('set').addEventListener('change',e=>{const D=e.target.dataset;
 if(D.site){mem.off=mem.off.filter(x=>x!==D.site);if(!e.target.checked)mem.off.push(D.site);save();count()}
 else if(D.sw){mem[D.sw]=e.target.checked;save();paint()}
 else if(D.model){mem.model=D.model;save();wload(true)}});

// Bouton de mise à jour : lance la collecte sur GitHub, puis attend que la nouvelle version soit en ligne
function cle(v){if(TEST)return'';try{if(v===undefined)return localStorage.getItem('zoom-cle')||'';v?localStorage.setItem('zoom-cle',v):localStorage.removeItem('zoom-cle')}catch{}return''}
// Le bouton lance GitHub (articles, 1 minute), qui réveille Claude (thèmes et résumés, environ 5 minutes)
const LIMITE=18e5;let tic=0;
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
 if(V?.le*1000>t0+5000&&V.claude&&V.claude!=='oui'){fini();return affiche(V.id,V.claude==='cle'?'Articles à jour. Il manque la clé d’édition pour les résumés.':'Articles à jour, mais l’édition n’a pas pu être lancée')}
 if(Date.now()-t0>LIMITE){fini();return affiche(V?.id||ID,'Articles à jour, mais l’édition n’est pas terminée')}
 guette(t0)},document.hidden?2e4:8000)}
async function actualiser(){
 if(attente||$('maj').classList.contains('on'))return toast('Mise à jour en cours : sujets, résumés et articles');
 tourne(true);wload(true);const k=cle();
 if(!k){const r=await check(true);if(r!=='maj'){fini();toast(r==='ok'?'Rien de plus récent. Pour lancer une mise à jour, ajoute ta clé.':'Connexion impossible',r==='ok'?()=>{openSet($('maj'),0);$('s0').scrollTop=1e5}:null,'Ajouter')}return}
 try{const t0=Date.now(),R=await fetch('https://api.github.com/repos/CrouzMan/zoom-actus/actions/workflows/actus.yml/dispatches',{method:'POST',headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github+json'},body:'{"ref":"main","inputs":{"edition":"oui"}}'});
  if(!R.ok)return fini(R.status===401?'Clé refusée ou expirée : remplace-la dans les réglages':R.status===403||R.status===404?'Cette clé n’a pas l’autorisation « Actions » sur zoom-actus':'GitHub ne répond pas, réessaie plus tard');
  marque(String(t0));toast('Mise à jour lancée : articles, puis sujets et résumés');compte(t0);guette(t0)}catch{fini('Connexion impossible')}}
if(!TEST){let t=0;try{t=+localStorage.getItem('zoom-maj')||0}catch{}if(t&&Date.now()-t<LIMITE&&EDITION.at*1000<t)guette(t);else marque('')}

// Choix de la ville : au premier lancement, puis depuis les réglages. Recherche : service public geo.api.gouv.fr
const GRANDES=[['75056','Paris',48.8589,2.347,'75','Paris'],['13055','Marseille',43.2803,5.3806,'13','Bouches-du-Rhône'],['69123','Lyon',45.758,4.8351,'69','Rhône'],['31555','Toulouse',43.6045,1.444,'31','Haute-Garonne'],['06088','Nice',43.7032,7.2528,'06','Alpes-Maritimes'],['44109','Nantes',47.2316,-1.5484,'44','Loire-Atlantique'],['34172','Montpellier',43.61,3.8742,'34','Hérault'],['67482','Strasbourg',48.5691,7.7621,'67','Bas-Rhin'],['33063','Bordeaux',44.8624,-0.5848,'33','Gironde'],['59350','Lille',50.6311,3.0468,'59','Nord']].map(([code,nom,lat,lon,dep,departement])=>({code,nom,lat,lon,dep,departement}));
let VR=[],chT=0,chN=0;
function nomme(){const n=court(tabs[2].name),e=$('t2').querySelector('.no');e.textContent=n;e.style.fontSize=n.length>13?'12px':n.length>9?'13px':'';$('t2').setAttribute('aria-label',tabs[2].name);pill(TL.news)}
const villesL=(L,t)=>{VR=L;$('vres').innerHTML=(t?`<p class="note">${t}</p>`:'')+L.map((v,i)=>`<button data-v="${i}"><b>${fr(v.nom)}</b><small>${fr(v.departement)}</small></button>`).join('')};
function choisir(){
 const un=!mem.ville,e=$('ville');e.querySelector('.tt').innerHTML=un?'<p class="bv">Bienvenue dans Zoom Actus</p><h2>Quelle ville veux-tu suivre ?</h2><p>Tu auras ses actualités, sa météo et ses alertes. Tu pourras en changer dans les réglages.</p>':'<h2>Changer de ville</h2><p>Les titres du journal régional et la météo changent tout de suite.</p>';
 $('vferme').hidden=un;$('vq').value='';villesL(GRANDES,'Grandes villes');$('vres').scrollTop=0;e.inert=false;e.classList.add('open')}
function fermeV(){const e=$('ville');document.activeElement?.blur();e.classList.remove('open');e.inert=true}
async function cherche(){
 const q=$('vq').value.trim(),n=++chN;if(q.length<2)return villesL(GRANDES,'Grandes villes');
 try{const r=await fetch('https://geo.api.gouv.fr/communes?'+(/^\d{5}$/.test(q)?'codePostal=':'nom=')+encodeURIComponent(q)+'&boost=population&limit=12&fields=nom,code,centre,departement');if(!r.ok)throw 0;const L=await r.json();if(n!==chN)return;
  const A=L.filter(c=>c.centre&&c.departement?.code.length===2).slice(0,8).map(c=>({code:c.code,nom:c.nom,lat:c.centre.coordinates[1],lon:c.centre.coordinates[0],dep:c.departement.code,departement:c.departement.nom}));
  villesL(A,A.length?'':'Aucune ville trouvée en métropole. Vérifie l’orthographe ou essaie le code postal.')}
 catch{if(n!==chN)return;const A=GRANDES.filter(v=>lettres(v.nom).startsWith(lettres(q)));villesL(A,A.length?'':'La recherche ne répond pas. Vérifie ta connexion.')}}
function prend(v){
 const un=!mem.ville,change=v.code!==V.code;mem.ville=V=v;save();fermeV();
 if(change){WX.lieu(V);RADAR.ville(V);W=null;P15=null;le15=0;jour=0}refait();nomme();wdraw();wload(change);vload();local();if(inSet()){const y=$('s1').scrollTop;fillSet();$('s1').scrollTop=y}
 if(change&&cle())demandeVille();else if(change&&!un)toast(`Météo réglée sur ${fr(V.nom)}`);
 if(un&&!mem.tuto)setTimeout(visite,500)}
// La ville part sur GitHub, qui relance la collecte puis Claude : même attente que le bouton de mise à jour
async function demandeVille(){
 const k=cle();if(!k)return;try{const t0=Date.now(),R=await fetch('https://api.github.com/repos/CrouzMan/zoom-actus/actions/workflows/ville.yml/dispatches',{method:'POST',headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github+json'},body:JSON.stringify({ref:'main',inputs:{code:V.code}})});
  if(!R.ok)return toast(R.status===401?'Clé refusée ou expirée : remplace-la dans les réglages':'GitHub ne répond pas, réessaie plus tard');
  if(ailleurs()){clearTimeout(attente);attente=0;clearInterval(tic);tic=0;mem.duree=Math.max(mem.duree||0,6e5);marque(String(t0));guette(t0);refait(true);toast(`Les actualités ${fr(deV(V.nom))} arrivent dans 10 minutes environ`)}else toast(`Retour ${fr(aVille(V.nom))}`)}catch{toast('Connexion impossible')}}
{const e=$('ville');for(const t of['pointerdown','pointermove','pointerup','touchstart','touchmove'])e.addEventListener(t,x=>x.stopPropagation(),{passive:true});
 e.addEventListener('click',x=>{const b=x.target.closest('button');if(!b)return;if(b.id==='vferme')fermeV();else if(b.dataset.v)prend(VR[b.dataset.v])});
 e.addEventListener('submit',x=>{x.preventDefault();if(VR.length&&$('vq').value.trim().length>1)prend(VR[0])});
 $('vq').addEventListener('input',()=>{clearTimeout(chT);chT=setTimeout(cherche,250)})}

// Carte du sujet (dessin dans plan.js), dans un panneau qui se ferme d'un toucher à côté, de la croix ou en le tirant vers le bas
const planOuvert=()=>$('plan').classList.contains('open');let planN=0;
async function ouvrePlan(h){
 const o=$('plan'),c=o.querySelector('.cplan'),f=o.querySelector('.feuille'),j=++planN;if(!h?.carte)return;
 o.className='c'+h.t;o.querySelector('h2').textContent=h.label;o.querySelector('.leg').innerHTML='';f.style.cssText='';o.inert=false;
 const l=Math.min(stage.clientWidth,560)-28,H=Math.round(Math.min(l*1.02,stage.clientHeight*.52));c.style.height=H+'px';c.innerHTML='<p class="att">La carte arrive…</p>';
 o.offsetWidth;o.classList.add('open');if(!VIS)o.querySelector('.fplan').focus({preventScroll:true});
 const essai=async()=>{try{await document.fonts?.ready;const r=await PLAN.dessine(h.carte,l,H,EV.nom);if(j!==planN)return;
  c.style.height='';c.innerHTML=`<div class="apparait">${r.g}</div>`;
  o.querySelector('.leg').innerHTML=r.leg.map(([i,n])=>`<span><i class="p${i}"></i>${fr(n)}</span>`).join('')+(r.cap?'<span><i class="cap"></i>Capitale</span>':'')+(r.note?`<em>${r.note}</em>`:'')+`<small>Fond de carte : ${r.src}</small>`
 }catch{if(j!==planN)return;c.innerHTML='<p class="att">La carte n’a pas pu s’afficher.<button>Réessayer</button></p>';c.querySelector('button').onclick=()=>{c.innerHTML='<p class="att">La carte arrive…</p>';essai()}}};
 essai()}
function fermePlan(){if(!planOuvert())return;const o=$('plan');planN++;o.querySelector('.feuille').style.cssText='';o.classList.remove('open');o.inert=true;if(!VIS)$('p2').querySelector('[data-plan]')?.focus({preventScroll:true})}
{const o=$('plan'),f=o.querySelector('.feuille');let d=null;for(const t of['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove'])o.addEventListener(t,e=>e.stopPropagation());
 o.addEventListener('click',e=>{if(!e.target.closest('.feuille')||e.target.closest('.fplan'))fermePlan()});
 f.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('button'))d={y:e.clientY,t:e.timeStamp,q:0}});
 f.addEventListener('pointermove',e=>{if(!d)return;d.q=Math.max(0,e.clientY-d.y);if(d.q>5){try{f.setPointerCapture(e.pointerId)}catch{}f.style.cssText=`transition:none;transform:translateY(${d.q}px)`}});
 const fin=e=>{if(!d)return;const{q,t}=d;d=null;if(!q)return;f.offsetWidth;if(e.type==='pointerup'&&(q>90||q>25&&q/(e.timeStamp-t)>.5)){f.style.cssText='';fermePlan()}else f.style.cssText=''};f.addEventListener('pointerup',fin);f.addEventListener('pointercancel',fin)}
// Le fond du monde est mis de côté une fois pour toutes, même pour une lecture sans connexion
setTimeout(()=>PLAN.avance(tabs[2]?.themes.find(h=>h.carte?.d)?.carte.d),4000);

// Visite guidée (textes dans tuto.js). Pour chaque geste : on le montre une fois, puis c'est au lecteur de le faire.
// Rien ici n'anime de taille ni de position : seulement des opacités et des déplacements, confiés au téléphone, pour rester fluide partout
function visite(){
 if(VIS)return;const T=VISITE(V.nom),M=Math.max(...T.map(e=>e.v||1)),E=mem.tuto>0&&mem.tuto<M?T.filter(e=>(e.v||1)>mem.tuto):T,o=$('tuto'),bu=o.querySelector('.bulle'),om=o.querySelector('.ombre'),bo=o.querySelector('.bord'),ma=o.querySelector('.main'),fl=o.querySelector('.bravo');
 let i=-1,jet=0,tic=0,retour=0,demo=[],finDemo=null,depart=null;const pret=ms=>new Promise(f=>setTimeout(f,CALM?30:ms)),pose2=async()=>{for(let k=0;k<50&&anims.length;k++)await pret(40)};
 VIS={geste:'',clic:e=>VIS.cible?.contains(e.target),tourne:d=>va(i+d),fin:()=>quitte()};
 if(inSet())closeSet();solde();o.classList.add('open');o.inert=false;
 const cacher=()=>{clearInterval(tic);finDemo?.();ma.className='main';for(const e of[bu,om,bo])e.classList.remove('la');VIS.geste='';VIS.cible=null;VIS.actif=false;bu.classList.remove('efface');om.classList.remove('efface');fl.classList.remove('la')};
 const ICI={accueil:()=>!level,actu:()=>at()==='p2',essentiel:()=>at()==='e1',meteo:()=>!level&&tab===3};
 async function place(l){ // met l'application sur le bon écran, seulement si elle n'y est pas déjà
  if(planOuvert()){fermePlan();await pret(260)}await pose2();if(ICI[l]())return;
  if(level){aller(0,{astuce:0});await pret(60);await pose2()}
  if(l==='meteo'&&tab!==3){vaT(TL.news,3);await pose2()}
  if(l==='actu'){const h=E[i].carte&&[...(tabs[tab]?.themes||[]),...tabs[0].themes].find(h=>h.carte)||tabs[tab]?.themes[0]||tabs[0].themes[0];use('news');fillTheme(h);aller(1,{astuce:0});await pose2()}
  if(l==='essentiel'){use('ess');fillEss();aller(1,{astuce:0});await pose2()}}
 // Démonstration : l'écran suit la main une fois, aller et retour
 const D=2100,onde=x=>x<.2?0:x<.55?(1-Math.cos(Math.PI*(x-.2)/.35))/2:x<.68?1:x<.95?(1+Math.cos(Math.PI*(x-.68)/.27))/2:0;
 function montreGeste(e){return new Promise(f=>{
  if(CALM)return f();const K=(el,css)=>{if(el)demo.push(el.animate(Array.from({length:31},(_,n)=>css(onde(n/30))),{duration:D}))};let fini=()=>{};
  if(e.demo==='onglets'){const A=$('l'+tab),k=(tab+1)%4,B=$('l'+k);B.hidden=false;K(A,q=>({transform:`translate3d(${-q*55}%,0,0)`}));K(B,q=>({transform:`translate3d(${100-q*55}%,0,0)`}));fini=()=>{B.hidden=true}}
  else if(e.demo==='actu'){if(voisin(1)==null)return f();debutN(1);const X=N;K(X.H,q=>({transform:HAUT[X.m](q*.45)}));K(X.L,q=>({transform:BAS2[X.m](q*.45)}));fini=()=>{N=null;repos()}}
  else if(e.demo==='fermer'){voit(panels[0],true);panels[0].classList.add('recul');K(panels[level],q=>({transform:fiche(q*.2)}));K(panels[0],q=>({transform:fond(1-q*.2)}));K(voile(panels[0]),q=>({opacity:.6*(1-q*.2)}));fini=repos}
  ma.className='main la une '+e.geste;
  const z=setTimeout(()=>finDemo?.(),D);finDemo=()=>{clearTimeout(z);finDemo=null;demo.forEach(a=>a.cancel());demo=[];ma.className='main';fini();f()}})}
 function carte(e,n,toi){
  const act=!!e.geste;bu.classList.toggle('toi',act&&toi);bu.classList.toggle('bout',!!e.fin);
  bu.innerHTML=`<button class="ferme" data-t="x" aria-label="Fermer la visite"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12"/></svg></button>${act?`<span class="puce"><b class="${toi?'':'la'}">Je te montre</b><b class="${toi?'la':''}">À toi !</b></span>`:''}${e.fin?'<span class="coche"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.800 4.800L19.500 7"/></svg></span>':''}<h2>${fr(e.t)}</h2><p>${fr(e.x)}</p><div class="pied"><span class="pts2" role="img" aria-label="Étape ${n+1} sur ${E.length}">${E.map((_,k)=>`<i class="${k===n?'ici':k<n?'fait':''}"></i>`).join('')}</span><button class="${act?'passe':'suiv'}" data-t="1">${act?'Passer':e.b||'Suivant'}</button></div>`}
 async function va(n){
  if(n<0)return;if(n>=E.length)return quitte();const e=E[n];if(e.sauf?.({W,theme:at()==='p2'&&theme}))return va(n+(n<i?-1:1));const j=++jet;i=n;cacher();
  await pret(140);await place(e.lieu);if(j!==jet)return;
  const S=stage.getBoundingClientRect(),c=e.cible&&[...document.querySelectorAll(e.cible)].find(x=>x.getClientRects().length&&!x.closest('[hidden]'));let R=null;
  if(c){const sc=c.closest('.sc');if(sc){const a=c.getBoundingClientRect(),b=sc.getBoundingClientRect();if(a.top<b.top+4||a.bottom>b.bottom-240)sc.scrollTop+=a.top-b.top-20}R=c.getBoundingClientRect()}
  const L=S.width,H=S.height,cs=getComputedStyle(o),hx=parseFloat(cs.paddingTop)||0,bx=parseFloat(cs.paddingBottom)||0,m=5;
  carte(e,n,e.geste==='touche'||CALM);
  let trou='',x=0,y=0,w=0,h=0;if(R){x=Math.max(5,R.left-S.left-m);y=Math.max(5,R.top-S.top-m);w=Math.min(L-5,R.right-S.left+m)-x;h=Math.min(R.height+2*m,H*.46);const q=Math.min(18,h/2);
   trou=`M${x+q} ${y}H${x+w-q}Q${x+w} ${y} ${x+w} ${y+q}V${y+h-q}Q${x+w} ${y+h} ${x+w-q} ${y+h}H${x+q}Q${x} ${y+h} ${x} ${y+h-q}V${y+q}Q${x} ${y} ${x+q} ${y}Z`;bo.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${q}px`}
  om.style.clipPath=`path(evenodd,"M0 0H${L}V${H}H0Z${trou}")`;om.classList.toggle('leger',e.geste==='cote'||e.geste==='bas');om.classList.remove('ouvert');
  // Le panneau se place sous la zone montrée, sinon au-dessus, avec une pointe vers elle
  const b=bu.offsetHeight,bas=H-bx-16-b;let haut=bas,sens='';if(R){if(y+h+20<=bas){haut=y+h+20;sens='dessous'}else if(y-20-b>=hx+18){haut=y-20-b;sens='dessus'}}
  if(e.fin)haut=(H-b)/2;bu.className='bulle '+sens+(e.geste==='touche'||e.geste&&CALM?' toi':'')+(e.fin?' bout':'');bu.style.top=Math.max(hx+18,haut)+'px';bu.style.setProperty('--px',borne(x+w/2-16,30,L-62)+'px');
  const px=e.geste==='touche'&&R?x+w*(w>150?.55:.5):e.geste==='cote'?L*.72:L*.5,py=e.geste==='touche'&&R?y+h*.55:e.geste==='cote'?Math.min(haut-90,H*.44):Math.max(hx+70,H*.14);
  ma.style.left=px+'px';ma.style.top=py+'px';bu.offsetWidth;bu.classList.add('la');om.classList.add('la');if(R)bo.classList.add('la');bu.focus({preventScroll:true});
  depart={tab,theme,level};if(!e.geste)return;
  if(e.demo&&!CALM){await pret(350);if(j!==jet)return;await montreGeste(e);if(j!==jet)return;bu.classList.add('toi');bu.querySelectorAll('.puce b').forEach((z,k)=>z.classList.toggle('la',k===1))}
  // Au lecteur : seul le geste attendu répond
  VIS.geste=e.geste==='touche'?'':e.geste;VIS.cible=e.geste==='touche'?c:null;VIS.actif=true;om.classList.toggle('ouvert',e.geste!=='touche');ma.className='main la boucle '+e.geste;
  const reussi=()=>{if(g||!e.fait({tab,level,ecran:at(),theme,depart,plan:planOuvert()}))return false;
   // Le lecteur a le temps de voir ce que son geste a changé avant l'étape suivante
   clearInterval(tic);clearTimeout(retour);VIS.actif=false;VIS.geste='';VIS.cible=null;ma.className='main';bo.classList.remove('la');om.classList.remove('la');bu.classList.add('efface');fl.classList.add('la');setTimeout(()=>{if(j===jet)va(n+1)},1600);return true};
  VIS.touche=()=>{clearTimeout(retour);bu.classList.add('efface');ma.classList.add('pause');if(e.geste!=='touche')om.classList.add('efface')};
  // Geste incomplet ou à côté : le panneau revient
  VIS.leve=()=>{clearTimeout(retour);retour=setTimeout(async()=>{await pose2();if(j!==jet||!VIS?.actif||g||reussi())return;bu.classList.remove('efface');ma.classList.remove('pause');om.classList.remove('efface')},260)};
  tic=setInterval(reussi,60)}
 async function quitte(){
  ++jet;cacher();clearTimeout(retour);if(planOuvert())fermePlan();mem.tuto=M;mem.known=true;$('hint').style.opacity=0;save();await pret(160);o.classList.remove('open');o.inert=true;VIS=null;
  if(level)aller(0,{astuce:0});await pose2();if(tab!==0&&!level&&!VIS)vaT(TL.news,0)}
 o.onclick=x=>{const t=x.target.closest('[data-t]')?.dataset.t;if(t==='x')quitte();else if(t)va(i+ +t)};
 om.onpointerdown=()=>finDemo?.();
 va(0)}
// Dès que le doigt touche l'écran hors du panneau, celui-ci s'efface
addEventListener('pointerdown',e=>{if(VIS?.actif&&!e.target.closest?.('.bulle'))VIS.touche()},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(VIS?.actif&&VIS.leve)VIS.leve()},true);
for(const t of['pointerdown','pointermove','pointerup'])$('tuto').addEventListener(t,x=>x.stopPropagation());
addEventListener('keydown',e=>{if(!VIS)return;if(e.key==='ArrowRight')VIS.tourne(1);else if(e.key==='ArrowLeft')VIS.tourne(-1);else if(e.key==='Escape')VIS.fin()});
nomme();
if(!mem.ville)choisir();else if((mem.tuto||0)<Math.max(...VISITE('').map(e=>e.v||1)))setTimeout(()=>{if(!level&&!inSet())visite()},1400);

// Sans connexion : sw.js garde la dernière édition sur l'iPhone
if('serviceWorker'in navigator&&document.documentElement.dataset.id!=='__'+'ID__')setTimeout(async()=>{try{
 await navigator.serviceWorker.register('sw.js');const r=await navigator.serviceWorker.ready;
 if(navigator.onLine)r.active.postMessage({type:'garde',id:document.documentElement.dataset.id,fichiers:['scenes','data','sources','carte','meteo','pluie','region','tuto','plan','app'].map(f=>f+'.js').concat('icone-180.png','icone-192.png','icone-512.png','manifest.webmanifest'),plus:['audio.json','pluie.json','pluie.png','vigilance.json',...(ailleurs()?['local/'+V.dep+'.json']:[]),...Object.keys(today).filter(s=>/^[a-z0-9.-]+$/.test(s)).map(s=>'logos/'+s+'.png')]})}catch{}},2500);
if(!navigator.onLine)toast('Hors connexion : voici la dernière édition enregistrée');

// Mise à jour : compare l'empreinte de la page à celle du site et recharge si elle a changé
const ID=document.documentElement.dataset.id;
async function check(force){
 if(attente&&!force)return'ok';
 try{const{id}=await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json();if(!id||id===ID)return'ok';
  if(!force&&(sessionStorage.getItem('maj')===id||level||g||inSet()||VIS||planOuvert()||$('ville').classList.contains('open')))return'ok';
  sessionStorage.setItem('maj',id);location.replace('./?v='+id);return'maj'}catch{return'non'}}
if(ID!=='__'+'ID__')check();envoie();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wload();vload();local();if(ID!=='__'+'ID__')check()}});
}
