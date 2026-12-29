{
const $=i=>document.getElementById(i),stage=$('stage'),panels=['p1','p2','p3'].map($);
// Typographie française : apostrophes et espaces insécables
const fr=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';').replace(/'/g,'’').replace(/ ([:;?!»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>');
const ago=at=>{const m=Math.max(1,Math.round((Date.now()/1000-at)/60));return m<60?`Il y a ${m}\u00a0min`:m<2880?`Il y a ${Math.round(m/60)}\u00a0h`:`Il y a ${Math.round(m/1440)}\u00a0jours`};

const SP={vote:4,bougie:0,paix:1,aide:2,desert:0,volcan:0,parl:5,auto:4,champ:3,foret:3,ia:4,mer:1,rail:5,hop:5,espace:4,japon:2,musee:0,usine:0,tempete:1,maison:3,ecole:2,justice:4,batterie:1,stade:4,cine:4,avion:5,mont:1,fleuve:2,ville:0};
// La photo du média recouvre le dessin ; si elle ne se charge pas, le dessin reste visible
const ph=(svg,img,c='')=>`<span class="ph ${c}">${svg}${img?`<img src="${fr(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:''}</span>`;
const themePic=(h,c)=>ph(pic(h.scene,SP[h.scene]+(h.r%5===4?2:0),h.r%2),h.img,c),artPic=(a,c)=>ph(pic(a.scene,SP[a.scene]+a.i+(a.r%5===4?2:0),(a.r+a.i)%2),a.img,c);
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);

// Mise en forme des données
const HUES={'Le Monde':'#24384f','Le Figaro':'#1d5fa8','Libération':'#c3122b','franceinfo':'#a87b00','Le Parisien':'#0d7fb8','BFM':'#0b4ea2','RFI':'#b5232c','France 24':'#0a86b8','20 Minutes':'#2465b5','Les Echos':'#a3312f','Ouest-France':'#c42a30','La Dépêche':'#b3282d','Actu.fr':'#c8472d','L\'Humanité':'#a81e2c','TF1 Info':'#26408f','France 3 Régions':'#1c6ec0','La Croix':'#2b6d8f','Mediapart':'#96272d'};
const hue=n=>HUES[n]||`hsl(${[...n].reduce((x,c)=>(x*31+c.charCodeAt(0))%360,7)} 38% 36%)`;
// Mémoire locale : onglet, thèmes déjà ouverts et réglages
let mem={tab:0,seen:[],known:false,light:false,off:[]};
try{Object.assign(mem,JSON.parse(localStorage.getItem('zoom-actu')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('zoom-actu',JSON.stringify(mem))}catch{}};
const GEAR=document.querySelector('.gear').innerHTML,VERSION=document.documentElement.dataset.version;
// Les articles des sources désactivées disparaissent, les thèmes restés vides aussi
const compose=()=>EDITION.tabs.map((t,ti)=>({name:t.name,themes:t.themes.map(h=>({...h,arts:h.arts.filter(x=>!mem.off.includes(x.site))})).filter(h=>h.arts.length).map((h,r)=>({...h,t:ti,r,key:h.label+EDITION.at,articles:h.arts.map((x,i)=>({...x,i,r,scene:h.scene}))}))}));
let tabs=compose();
const FREE='<span class="tag">Gratuit</span>',PAY='<span class="tag pay"><svg width="11" height="13" viewBox="0 0 11 13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="5.5" width="9" height="6.5" rx="1.5"/><path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2"/></svg>Parfois payant</span>';
// Vrai pictogramme du média ; l'initiale colorée ne sert que si l'image manque
const logo=a=>`<span class="logo" style="background:${hue(a.media)}">${fr(a.media.replace(/^(Le|La|Les|L') ?/,'')[0].toUpperCase())}${/^[a-z0-9.-]+$/.test(a.site)?`<img src="logos/${a.site}.png" alt="">`:''}</span>`;
document.addEventListener('load',e=>{if(e.target.parentNode?.className==='logo')e.target.parentNode.classList.add('ok')},true);
const src=a=>`<span class="src">${logo(a)}${fr(a.media)}</span>`;
const meta=a=>`<span class="meta"><span>${ago(a.at)}</span>${a.acc===1?FREE:a.acc===2?PAY:''}</span>`;
const arrow='<svg width="10" height="18" viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 8 8-8 8"/></svg>';

let level=0,tab=tabs[mem.tab]?mem.tab:0,theme=null,art=null;
$('day').textContent=new Date(EDITION.at*1000).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const logos=h=>`<span class="stack">${h.articles.slice(0,3).map(logo).join('')}</span>`;
$('tabs').innerHTML='<span id="pill"></span>'+tabs.map((t,i)=>`<button role="tab" id="t${i}" aria-controls="l${i}" data-tab="${i}">${t.name}${t.themes.some(h=>h.fresh)?'<span class="dot" title="Nouveau sujet"></span>':''}</button>`).join('');
const lists=()=>tabs.forEach((t,i)=>{const cut=EDITION.tabs[i].themes.length-t.themes.length;$('l'+i).innerHTML=t.themes.map(h=>`<button class="row${h.r<3?' big':''}${h.fresh?' fresh':''}${mem.seen.includes(h.key)?' seen':''}" style="--i:${Math.min(h.r,7)}" data-theme-id="${i}-${h.r}"><span class="ban">${themePic(h)}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span>${h.fresh?'<span class="new">Nouveau sujet</span>':''}</span><span class="txt"><strong>${fr(h.lead)}</strong><small>${logos(h)}${h.reach} média${h.reach>1?'s':''}</small></span></button>`).join('')+'<p class="note">Articles repérés par Google Actualités. Résumés rédigés par une IA (Claude) à partir de la presse : en cas de doute, l’article d’origine fait foi.</p>'+(cut?`<p class="note">${cut} thème${cut>1?'s masqués':' masqué'} par tes réglages de sources.</p>`:'')+`<div class="bas"><button data-set>${GEAR}Réglages</button><span>Zoom Actus v${VERSION}</span></div>`});
lists();
function setTab(i,wrap){tab=i;mem.tab=i;save();stage.dataset.tab=i;tabs.forEach((_,k)=>{$('l'+k).hidden=k!==i;$('t'+k).setAttribute('aria-selected',k===i);$('t'+k).tabIndex=k===i?0:-1});pill(wrap)}
// Pastille d'onglet ; en fin de boucle elle ressort de l'autre côté
function pill(wrap){if(wrap===1||wrap===-1){const p=$('pill');p.style.transition='none';p.style.transform=`translateX(${wrap>0?-140:stage.clientWidth}px)`;p.offsetWidth}
 const b=$('t'+tab);$('pill').style.cssText=`width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`}
new ResizeObserver(()=>pill()).observe($('tabs'));document.fonts?.ready.then(()=>pill());
setTab(tab);
if(mem.known)$('hint').style.opacity=0;
stage.addEventListener('scroll',e=>{if(!mem.known&&level===0)$('hint').style.opacity=e.target.scrollTop>160?0:1},{capture:true,passive:true});

function fillTheme(h){
 if(theme===h)return;theme=h;const list=tabs[h.t].themes,nx=list[h.r+1];
 $('b2').textContent=$('t'+h.t).textContent;$('n2').textContent=`${h.r+1} sur ${list.length}`;
 $('c2').innerHTML=`<div class="top2">${themePic(h,'hero')}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span></div>${h.fresh?`<p class="alert"><span class="new">Nouveau sujet</span>Apparu ces dernières 48 heures</p>`:''}<h2>${fr(h.lead)}</h2><p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul>${h.img&&h.credit?`<p class="credit">${h.illus?'Photo d’illustration':'Photo'} : ${h.lien?`<a href="${fr(h.lien)}" target="_blank" rel="noopener noreferrer">${fr(h.credit)}</a>`:fr(h.credit)}</p>`:''}<h3>${h.articles.length>1?h.articles.length+' articles':'Un article'} sur cette info</h3>${h.articles.map((a,i)=>`<button class="art" style="--i:${i+1}" data-art="${i}">${src(a)}<span class="mid"><strong>${fr(a.title)}</strong>${artPic(a)}</span>${meta(a)}</button>`).join('')}${nx?`<button class="next" data-next>${themePic(nx)}<span><small>Thème suivant</small><b>${nx.r+1}. ${fr(nx.label)}</b></span>${arrow}</button>`:''}`;
 $('c2').scrollTop=0}
function fillArt(a){
 if(art===a)return;art=a;const h=theme;
 $('b3').textContent=fr(h.label).replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n));$('n3').textContent='';$('read').href=a.url;
 $('c3').innerHTML=`<div class="top2">${artPic(a,'hero')}</div>${src(a)}<h2>${fr(a.title)}</h2>${meta(a)}<h3>Le sujet en bref</h3><p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul><p class="note">Ce résumé porte sur le sujet dans son ensemble, pas sur cet article en particulier.</p>`;
 $('c3').scrollTop=0}

// Navigation entre les trois niveaux
// Effet de zoom : le niveau suivant grandit depuis le bloc touché, le précédent s'agrandit et s'efface
const org=[0,'50% 40%','50% 40%','50% 50%'];
function draw(p){panels.forEach((el,i)=>{const d=Math.max(-1,Math.min(1,i-p)),k=Math.abs(d),s=el.style;
 if(d>0){s.transformOrigin=org[i]||'50% 50%';s.transform=`translate3d(${d*30}%,0,0) scale(${1-.55*d})`;s.opacity=Math.min(1,(1-d)*2.6);s.borderRadius=Math.min(1,d*5)*34+'px'}
 else{if(d<0)s.transformOrigin=org[i+1];s.transform=d?`translate3d(${-8*k}%,0,0) scale(${1+.55*k})`:'none';s.opacity=1;s.borderRadius=0}
 s.setProperty('--z',1+Math.max(d,0)*.4);s.setProperty('--dim',d<0?k*.7:0)})}
function settle(n,focus){
 stage.classList.add('anim');level=n;draw(n);
 panels.forEach((el,i)=>el.inert=i!==n);
 if(n>0){if(!mem.known){mem.known=true;$('hint').style.opacity=0}
  if(!mem.seen.includes(theme.key))mem.seen=[...mem.seen,theme.key].slice(-150);
  document.querySelector(`[data-theme-id="${theme.t}-${theme.r}"]`).classList.add('seen');save()}
 if(focus)(n===0?document.querySelector(`[data-theme-id="${theme.t}-${theme.r}"]`):n===1&&art&&theme.articles.includes(art)?document.querySelector(`[data-art="${theme.articles.indexOf(art)}"]`):panels[n].querySelector('.back'))?.focus({preventScroll:true})}
function prepare(el){ // remplit le niveau suivant à partir du bloc touché
 if(level===2)return true;
 if(!el)return false;
 const b=el.getBoundingClientRect(),f=stage.getBoundingClientRect();if(b.height)org[level+1]=`50% ${Math.round(Math.max(0,Math.min(1,(b.top+b.height/2-f.top)/f.height))*100)}%`;
 if(level===0&&el.dataset.themeId){const[t,r]=el.dataset.themeId.split('-');fillTheme(tabs[t].themes[r]);return true}
 if(level===1&&el.dataset.art){fillArt(theme.articles[el.dataset.art]);return true}
 return false}

let g=null,mute=-1e9,timer=0;
// Appui maintenu sur la liste : mode « sélection d'onglet ». Chaque pas de PAS px déplace la pastille, en boucle
const HOLD=350,PAS=58,release=()=>{clearTimeout(timer);stage.classList.remove('held')};
function step(s){const n=tabs.length,to=tab+s;setTab((to+n)%n,to<0||to>=n?s:0)}
function hold(){
 if(!g||g.lock)return;g.held=true;g.x=g.px;
 try{stage.setPointerCapture(g.id)}catch{}
 const b=$('t'+(tabs.length-1));$('tabs').style.setProperty('--k',Math.min(1.35,(stage.clientWidth-28)/(b.offsetLeft+b.offsetWidth)).toFixed(3));
 stage.classList.add('held')}
stage.addEventListener('touchmove',e=>{if(g?.held&&e.cancelable)e.preventDefault()},{passive:false});
stage.addEventListener('contextmenu',e=>{if(g)e.preventDefault()});
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button||e.target.closest('#set'))return;
 g={id:e.pointerId,x:e.clientX,y:e.clientY,el:e.target.closest('[data-theme-id],[data-art]'),lock:false,px:e.clientX,pt:e.timeStamp,v:0};
 release();if(level===0&&e.target.closest('.sc'))timer=setTimeout(hold,HOLD)});
stage.addEventListener('pointermove',e=>{
 if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(g.held){
  const dt=e.timeStamp-g.pt;if(dt>0){g.v=.6*(e.clientX-g.px)/dt+.4*g.v;g.px=e.clientX;g.pt=e.timeStamp}
  const m=e.clientX-g.x;if(Math.abs(m)>=PAS){g.x+=Math.sign(m)*PAS;g.moved=true;step(Math.sign(m))}
  return}
 if(!g.lock){g.px=e.clientX;
  if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){g=null;release();return}
  if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.15)return;
  release();g.lock=true;g.x=e.clientX;g.fwd=dx<0&&prepare(g.el);
  if(g.fwd)g.el?.classList.add('hold');
  stage.classList.remove('anim');try{stage.setPointerCapture(e.pointerId)}catch{}
  return}
 const dt=e.timeStamp-g.pt;if(dt>0){g.v=.6*(e.clientX-g.px)/dt+.4*g.v;g.px=e.clientX;g.pt=e.timeStamp}
 let q=-(e.clientX-g.x)/stage.clientWidth;if(level===2&&q>0)q*=.3;const hi=g.fwd?1:0,lo=!g.fwd&&level>0?-1:0;
 if(q>hi)q=hi+(q-hi)*.12;if(q<lo)q=lo+(q-lo)*.12;
 
 g.q=q;draw(level+q)});
function end(e,cancel){
 if(!g||e.pointerId!==g.id)return;const k=g;g=null;release();
 if(k.held){mute=e.timeStamp;const m=e.clientX-k.x;if(!cancel&&!k.moved&&Math.abs(m)>18&&Math.abs(k.v)>.3)step(Math.sign(m));return}
 if(!k.lock)return;
 mute=e.timeStamp;k.el?.classList.remove('hold');
 const v=e.timeStamp-k.pt>90?0:k.v,q=k.q||0;let n=level,open=false;
 if(!cancel){if(k.fwd&&level===2)open=q>.075||q>.015&&v<-.35;else if(k.fwd&&(q>.3&&v<.25||q>.03&&v<-.35))n++;else if(!k.fwd&&level>0&&(q<-.3&&v>-.25||q<-.03&&v>.35))n--}
 settle(n);if(open)$('read').click()}
stage.addEventListener('pointerup',e=>end(e));
stage.addEventListener('pointercancel',e=>end(e,true));
stage.addEventListener('click',e=>{
 if(e.detail&&e.timeStamp-mute<80){e.preventDefault();e.stopPropagation();return}
 const kb=!e.detail,b=e.target.closest('button');if(!b||b.closest('#set'))return;
 if('set'in b.dataset)return openSet(b);
 if(b.dataset.tab)setTab(+b.dataset.tab);
 else if('back'in b.dataset)settle(level-1,kb);
 else if('next'in b.dataset){fillTheme(tabs[theme.t].themes[theme.r+1]);settle(1);$('c2').animate([{transform:'scale(.82)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,1.2,.4,1)'})}
 else if(level<2&&prepare(b))settle(level+1,kb)},true);
addEventListener('keydown',e=>{
 if($('set').classList.contains('open')){if(e.key==='Escape')closeSet();return}
 const f=document.activeElement;
 if(f?.dataset.tab&&/^Arrow(Left|Right)$/.test(e.key)){const i=(+f.dataset.tab+(e.key==='ArrowRight'?1:2))%3;setTab(i);$('t'+i).focus();return}
 if(e.key==='ArrowRight'&&level<2&&prepare(f))settle(level+1,true);
 else if((e.key==='ArrowLeft'||e.key==='Escape')&&level)settle(level-1,true)});
draw(0);panels.forEach((el,i)=>el.inert=i>0);

// Réglages
let from=null,dirty=false;
const today={};EDITION.tabs.forEach(t=>t.themes.forEach(h=>h.arts.forEach(x=>today[x.site]=(today[x.site]||0)+1)));
const count=()=>{const n=SOURCES.filter(s=>!mem.off.includes(s[1])).length;$('cnt').textContent=`Sources (${n} sur ${SOURCES.length})`;$('all').hidden=n===SOURCES.length};
function openSet(b){
 from=b;dirty=false;
 $('cs').innerHTML=`<h3>Apparence</h3><div class="card seg"><button data-light="0" aria-pressed="${!mem.light}">Sombre</button><button data-light="1" aria-pressed="${mem.light}">Clair</button></div>
 <div class="sh"><h3 id="cnt"></h3><button id="all">Tout réactiver</button></div><div class="card">${SOURCES.map(([n,s])=>`<label class="so">${logo({media:n,site:s})}<b>${fr(n)}</b>${today[s]?`<small>${today[s]} article${today[s]>1?'s':''}</small>`:''}<input type="checkbox" role="switch" data-site="${fr(s)}"${mem.off.includes(s)?'':' checked'}></label>`).join('')}</div>
 <p class="note">Une source désactivée disparaît des articles proposés. Si un thème n’a plus aucun article, il est masqué. Les résumés, eux, ne changent pas.</p><p class="note">Tes choix sont enregistrés sur cet iPhone, sans compte.</p><p class="note">Zoom Actus v${VERSION}</p>`;
 count();$('cs').scrollTop=0;$('set').inert=false;$('set').classList.add('open');panels[level].inert=true;$('set').querySelector('[data-close]').focus({preventScroll:true})}
function closeSet(){
 $('set').classList.remove('open');$('set').inert=true;panels[level].inert=false;
 if(dirty){tabs=compose();theme=art=null;lists()}
 (from?.isConnected?from:document.querySelector('.gear')).focus({preventScroll:true})}
const paint=()=>{document.documentElement.classList.toggle('light',mem.light);document.querySelector('[name=theme-color]').content=mem.light?'#f2f2f6':'#12131c'};paint();
$('set').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if('close'in b.dataset)closeSet();
 else if(b.dataset.light){mem.light=b.dataset.light==='1';save();paint();$('cs').querySelectorAll('[data-light]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(b.id==='all'){mem.off=[];dirty=true;save();$('cs').querySelectorAll('[data-site]').forEach(x=>x.checked=true);count()}});
$('set').addEventListener('change',e=>{const s=e.target.dataset.site;if(!s)return;mem.off=mem.off.filter(x=>x!==s);if(!e.target.checked)mem.off.push(s);dirty=true;save();count()});
let sw=null;
$('set').addEventListener('touchstart',e=>{sw=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
$('set').addEventListener('touchend',e=>{if(!sw)return;const t=e.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1];if(x>80&&x>2*Math.abs(y))closeSet()},{passive:true});

// Mise à jour : compare l'empreinte de la page à celle du site et recharge une seule fois si elle a changé
const ID=document.documentElement.dataset.id;
async function check(){
 try{const{id}=await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json();
  if(!id||id===ID||sessionStorage.getItem('maj')===id||level||g||$('set').classList.contains('open'))return;
  sessionStorage.setItem('maj',id);location.replace('./?v='+id)}catch{}}
if(ID!=='__'+'ID__'){check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})}
}
