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
const tabs=EDITION.tabs.map((t,ti)=>({name:t.name,themes:t.themes.map((h,r)=>({...h,t:ti,r,key:h.label+EDITION.at,articles:h.arts.map((x,i)=>({...x,i,r,scene:h.scene}))}))}));
const FREE='<span class="tag">Gratuit</span>',PAY='<span class="tag pay"><svg width="11" height="13" viewBox="0 0 11 13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="5.5" width="9" height="6.5" rx="1.5"/><path d="M3 5.5V3.5a2.5 2.5 0 0 1 5 0v2"/></svg>Parfois payant</span>';
// Vrai pictogramme du média ; l'initiale colorée ne sert que si l'image manque
const logo=a=>`<span class="logo" style="background:${hue(a.media)}">${fr(a.media.replace(/^(Le|La|Les|L') ?/,'')[0].toUpperCase())}${/^[a-z0-9.-]+$/.test(a.site)?`<img src="logos/${a.site}.png" alt="">`:''}</span>`;
document.addEventListener('load',e=>{if(e.target.parentNode?.className==='logo')e.target.parentNode.classList.add('ok')},true);
const src=a=>`<span class="src">${logo(a)}${fr(a.media)}</span>`;
const meta=a=>`<span class="meta"><span>${ago(a.at)}</span>${a.acc===1?FREE:a.acc===2?PAY:''}</span>`;
const arrow='<svg width="10" height="18" viewBox="0 0 10 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 8 8-8 8"/></svg>';

// Mémoire locale : onglet et thèmes déjà ouverts
let mem={tab:0,seen:[],known:false};
try{Object.assign(mem,JSON.parse(localStorage.getItem('zoom-actu')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('zoom-actu',JSON.stringify(mem))}catch{}};

let level=0,tab=tabs[mem.tab]?mem.tab:0,theme=null,art=null;
$('day').textContent=new Date(EDITION.at*1000).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const logos=h=>`<span class="stack">${h.articles.slice(0,3).map(logo).join('')}</span>`;
$('tabs').innerHTML='<span id="pill"></span>'+tabs.map((t,i)=>`<button role="tab" id="t${i}" aria-controls="l${i}" data-tab="${i}">${t.name}${t.themes.some(h=>h.fresh)?'<span class="dot" title="Nouveau sujet"></span>':''}</button>`).join('');
tabs.forEach((t,i)=>$('l'+i).innerHTML=t.themes.map(h=>`<button class="row${h.r<3?' big':''}${h.fresh?' fresh':''}${mem.seen.includes(h.key)?' seen':''}" style="--i:${Math.min(h.r,7)}" data-theme-id="${i}-${h.r}"><span class="ban">${themePic(h)}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span>${h.fresh?'<span class="new">Nouveau sujet</span>':''}</span><span class="txt"><strong>${fr(h.lead)}</strong><small>${logos(h)}${h.reach} média${h.reach>1?'s':''}</small></span></button>`).join('')+'<p class="note">Articles repérés par Google Actualités. Résumés rédigés par une IA (Claude) à partir de la presse : en cas de doute, l’article d’origine fait foi.</p>');
function setTab(i){tab=i;mem.tab=i;save();stage.dataset.tab=i;tabs.forEach((_,k)=>{$('l'+k).hidden=k!==i;$('t'+k).setAttribute('aria-selected',k===i);$('t'+k).tabIndex=k===i?0:-1});pill()}
function pill(){const b=$('t'+tab);$('pill').style.cssText=`width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`}
new ResizeObserver(pill).observe($('tabs'));document.fonts?.ready.then(pill);
setTab(tab);
if(mem.known)$('hint').style.opacity=0;

function fillTheme(h){
 if(theme===h)return;theme=h;const list=tabs[h.t].themes,nx=list[h.r+1];
 $('b2').textContent=$('t'+h.t).textContent;$('n2').textContent=`${h.r+1} sur ${list.length}`;
 $('c2').innerHTML=`<div class="top2">${themePic(h,'hero')}<span class="name"><i>${h.r+1}</i><b>${fr(h.label)}</b></span></div>${h.fresh?`<p class="alert"><span class="new">Nouveau sujet</span>Apparu ces dernières 48 heures</p>`:''}<h2>${fr(h.lead)}</h2><p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul><h3>${h.articles.length>1?h.articles.length+' articles':'Un article'} sur cette info</h3>${h.articles.map((a,i)=>`<button class="art" style="--i:${i+1}" data-art="${i}">${src(a)}<span class="mid"><strong>${fr(a.title)}</strong>${artPic(a)}</span>${meta(a)}</button>`).join('')}${nx?`<button class="next" data-next>${themePic(nx)}<span><small>Thème suivant</small><b>${nx.r+1}. ${fr(nx.label)}</b></span>${arrow}</button>`:''}`;
 $('c2').scrollTop=0}
function fillArt(a){
 if(art===a)return;art=a;const h=theme;
 $('b3').textContent=fr(h.label).replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n));$('n3').textContent='';$('read').href=a.url;
 $('c3').innerHTML=`<div class="top2">${artPic(a,'hero')}</div>${src(a)}<h2>${fr(a.title)}</h2>${meta(a)}<h3>Le sujet en bref</h3><p class="sum">${fr(h.sum)}</p><ul class="pts">${h.pts.map(p=>`<li>${fr(p)}</li>`).join('')}</ul><p class="note">Ce résumé porte sur le sujet dans son ensemble, pas sur cet article en particulier.</p>`;
 $('c3').scrollTop=0}

// Navigation entre les trois niveaux
function draw(p){panels.forEach((el,i)=>{const d=i-p;el.style.transform=`translate3d(${d>=0?d*100:Math.max(d,-1)*28}%,0,0)`;el.style.setProperty('--z',1+Math.min(Math.max(d,0),1)*.22);el.style.setProperty('--dim',d<0?Math.min(-d,1)*.55:0)})}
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
 if(level===0&&el.dataset.themeId){const[t,r]=el.dataset.themeId.split('-');fillTheme(tabs[t].themes[r]);return true}
 if(level===1&&el.dataset.art){fillArt(theme.articles[el.dataset.art]);return true}
 return false}

let g=null,mute=-1e9,timer=0;
// Appui maintenu sur la liste, puis glissement : change d'onglet
const HOLD=350,release=()=>{clearTimeout(timer);stage.classList.remove('held')};
function slide(k){
 const el=$('l'+tab),q=k.q||0,v=k.v,to=tab+(q>0?1:-1),from=getComputedStyle(el).transform;el.style.transform=el.style.opacity='';
 const E='cubic-bezier(.2,1.25,.4,1)';
 if(tabs[to]&&(Math.abs(q)>.16||Math.abs(q)>.04&&Math.abs(v)>.35&&v*q<0)){setTab(to);$('l'+to).animate([{transform:`translateX(${q>0?70:-70}%)`,opacity:.2},{transform:'none',opacity:1}],{duration:420,easing:E})}
 else el.animate([{transform:from},{transform:'none'}],{duration:350,easing:E})}
stage.addEventListener('touchmove',e=>{if(g?.held&&e.cancelable)e.preventDefault()},{passive:false});
stage.addEventListener('contextmenu',e=>{if(g)e.preventDefault()});
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button)return;
 g={id:e.pointerId,x:e.clientX,y:e.clientY,el:e.target.closest('[data-theme-id],[data-art]'),lock:false,px:e.clientX,pt:e.timeStamp,v:0};
 release();if(level===0&&e.target.closest('.sc'))timer=setTimeout(()=>{if(g&&!g.lock){g.held=true;stage.classList.add('held')}},HOLD)});
stage.addEventListener('pointermove',e=>{
 if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(g.held){
  if(!g.lock){if(Math.abs(dx)<9)return;g.lock=true;g.x=e.clientX;try{stage.setPointerCapture(e.pointerId)}catch{}return}
  const dt=e.timeStamp-g.pt;if(dt>0){g.v=.6*(e.clientX-g.px)/dt+.4*g.v;g.px=e.clientX;g.pt=e.timeStamp}
  let q=-(e.clientX-g.x)/stage.clientWidth;if(!tabs[tab+(q>0?1:-1)])q*=.15;
  g.q=q;$('l'+tab).style.transform=`translateX(${-q*100}%)`;$('l'+tab).style.opacity=1-Math.min(Math.abs(q),1)*.6;return}
 if(!g.lock){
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
 if(!g||e.pointerId!==g.id)return;const k=g;g=null;release();if(!k.lock)return;
 mute=e.timeStamp;if(k.held){if(cancel)k.q=0;return slide(k)}k.el?.classList.remove('hold');
 const v=e.timeStamp-k.pt>90?0:k.v,q=k.q||0;let n=level,open=false;
 if(!cancel){if(k.fwd&&level===2)open=q>.075||q>.015&&v<-.35;else if(k.fwd&&(q>.3&&v<.25||q>.03&&v<-.35))n++;else if(!k.fwd&&level>0&&(q<-.3&&v>-.25||q<-.03&&v>.35))n--}
 settle(n);if(open)$('read').click()}
stage.addEventListener('pointerup',e=>end(e));
stage.addEventListener('pointercancel',e=>end(e,true));
stage.addEventListener('click',e=>{
 if(e.detail&&e.timeStamp-mute<80){e.preventDefault();e.stopPropagation();return}
 const kb=!e.detail,b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab)setTab(+b.dataset.tab);
 else if('back'in b.dataset)settle(level-1,kb);
 else if('next'in b.dataset){fillTheme(tabs[theme.t].themes[theme.r+1]);settle(1)}
 else if(level<2&&prepare(b))settle(level+1,kb)},true);
addEventListener('keydown',e=>{
 const f=document.activeElement;
 if(f?.dataset.tab&&/^Arrow(Left|Right)$/.test(e.key)){const i=(+f.dataset.tab+(e.key==='ArrowRight'?1:2))%3;setTab(i);$('t'+i).focus();return}
 if(e.key==='ArrowRight'&&level<2&&prepare(f))settle(level+1,true);
 else if((e.key==='ArrowLeft'||e.key==='Escape')&&level)settle(level-1,true)});
draw(0);panels.forEach((el,i)=>el.inert=i>0);
// Au retour dans l'application, recharge l'édition si elle date de plus de 30 minutes
const born=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&level===0&&Date.now()-born>18e5)location.reload()});
}
