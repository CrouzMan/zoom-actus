// Météo de Toulouse : données Open-Meteo, dessins et mise en page. Aucune clé ni compte.
const WX=(()=>{
const MODELS=[['best_match','Automatique','Le meilleur modèle selon l’heure et l’échéance'],['meteofrance_seamless','Météo-France','AROME et ARPEGE, le plus fin sur la France, 4 à 5 jours'],['ecmwf_ifs','ECMWF','Le modèle européen de référence, 15 jours'],['icon_seamless','DWD ICON','Le modèle allemand, environ 7 jours'],['ukmo_seamless','Met Office','Le modèle britannique, environ 6 jours'],['gfs_seamless','NOAA GFS','Le modèle américain, 15 jours']];
const H='temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,uv_index,is_day,cloud_cover_low,cloud_cover_mid,cloud_cover_high,pressure_msl'.split(',');
const url=m=>`https://api.open-meteo.com/v1/forecast?latitude=43.6045&longitude=1.444&timezone=Europe%2FParis&forecast_days=15&models=${m}&hourly=${H}&daily=sunrise,sunset&current=temperature_2m,apparent_temperature,weather_code`;
const nb=(x,d=0)=>x==null?'–':x.toLocaleString('fr-FR',{maximumFractionDigits:d}),deg=x=>x==null?'–':`${Math.round(x)||0}°`;
// Dessins
const SUN=(x,y,r)=>`<g stroke="#ffb52e" stroke-width="2.6" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M${x} ${y-r-3.5}v${-r*.38}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffcb3d"/>`;
const MOON=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="#cdd6ff" d="M4-11A11 11 0 1 0 11 5 9 9 0 0 1 4-11z"/>`;
const CL=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M8 22a8 8 0 0 1-1-15.900A11 11 0 0 1 28 5a8.600 8.600 0 0 1 1 17z"/>`;
const drops=(n,c,l=6)=>Array.from({length:n},(_,i)=>`<path stroke="${c}" stroke-width="2.6" stroke-linecap="round" d="m${15+i*9} 37-${l*.35} ${l}"/>`).join('');
const flakes=xs=>xs.map(x=>`<circle cx="${x}" cy="40" r="2.300" fill="#e9f3ff"/>`).join('');
const G='#a9b3c9',L='#d5dbe8',B='#4fa8ff';
const ART={sun:SUN(24,24,10),night:MOON(24,24,1.35),mostly:SUN(21,20,9)+CL(20,22,.72,L),mostlyN:MOON(20,19,1.05)+CL(20,22,.72,L),part:SUN(17,17,7.500)+CL(9,15,1,L),partN:MOON(16,16,.85)+CL(9,15,1,L),
veil:SUN(24,22,9)+`<g stroke="${L}" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M7 25h34M12 32h28M9 18h12"/></g>`,veilN:MOON(24,20,1.200)+`<g stroke="${G}" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M7 27h34M12 34h28"/></g>`,
cloud:CL(16,7,.8,G)+CL(5,14,1.05,L),fog:CL(9,5,1,G)+`<g stroke="${L}" stroke-width="3" stroke-linecap="round"><path d="M9 33h30M14 39.500h22"/></g>`,
drizzle:CL(7,8,1.050,L)+drops(2,B,4),rain:CL(7,8,1.050,G)+drops(3,B,7),showers:SUN(16,15,7)+CL(9,11,1,L)+drops(3,B,6),showersN:MOON(15,14,.8)+CL(9,11,1,L)+drops(3,B,6),
snow:CL(7,8,1.050,L)+flakes([15,24,33]),sleet:CL(7,8,1.050,G)+drops(1,B,6)+flakes([25,34]),storm:CL(7,6,1.050,G)+'<path fill="#ffcb3d" d="m25 27-8 11h6l-2 8 10-12h-6l3-7z"/>'};
const icon=(k,c='')=>`<svg class="wi ${c}" viewBox="0 0 48 48" aria-hidden="true">${ART[k]||ART.cloud}</svg>`;
const TXT={sun:'Plein soleil',night:'Nuit claire',mostly:'Plutôt ensoleillé',mostlyN:'Nuit peu nuageuse',part:'Éclaircies',partN:'Nuit nuageuse',veil:'Soleil voilé',veilN:'Ciel voilé',cloud:'Couvert',fog:'Brouillard',drizzle:'Bruine',rain:'Pluie',showers:'Averses',showersN:'Averses',snow:'Neige',sleet:'Pluie verglaçante',storm:'Orage'};
function kind(h){const c=h.code,n=h.day?'':'N';
 if(c==null)return'cloud';if(c>=95)return'storm';if(c===85||c===86||c>=71&&c<=77)return'snow';if(c>=80)return'showers'+n;if(c===56||c===57||c===66||c===67)return'sleet';if(c>=61)return'rain';if(c>=51)return'drizzle';if(c>=45)return'fog';
 if((c===2||c===3)&&h.low!=null&&h.low+h.mid<30&&h.high>50)return'veil'+n;
 return c===3?'cloud':c===2?'part'+n:c===1?'mostly'+n:h.day?'sun':'night'}
// Temps dominant : le plus fréquent en journée ; la pluie, la neige ou l'orage l'emportent dès un quart des heures
function dominant(L){
 const D=L.filter(h=>h.day),X=(D.length?D:L).map(h=>kind({...h,day:1})),wet=X.filter(k=>/drizzle|rain|showers|snow|sleet|storm/.test(k)),S=wet.length>=X.length/4?wet:X,n={};
 S.forEach(k=>n[k]=(n[k]||0)+1);return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}
const hh=t=>`${+t.slice(11,13)} h`,cap=s=>s[0].toUpperCase()+s.slice(1),jour=(d,o)=>cap(new Date(d+'T12:00Z').toLocaleDateString('fr-FR',{timeZone:'UTC',...o}));
function phrase(d){
 const L=d.left,w=L.filter(h=>h.mm>=.1),P=[];
 if(w.length){const a=L.indexOf(w[0]);let b=a;while(L[b+1]?.mm>=.1)b++;const q=/snow/.test(d.kind)?'Neige':'Pluie',from=hh(L[a].t),fin=+L[b].t.slice(11,13)+1,to=fin===24?'minuit':fin+' h';P.push(w.length>=L.length*.7?q+' une bonne partie de la journée':`${q} prévue entre ${from} et ${to}${w.length>b-a+1?', puis par moments':''}`)}
 else{const p=Math.max(0,...L.map(h=>h.prob||0));P.push(p>=40?`Risque de pluie (${nb(p)} %), mais aucun cumul prévu`:'Pas de pluie prévue')}
 if(d.gust>=50)P.push(`rafales jusqu’à ${nb(d.gust)} km/h`);
 if(d.min<=0)P.push(`gelée (${deg(d.min)})`);
 return P.join(', ')+'.'}
const now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).replace(' ','T');
// Astronomie (Meeus, termes principaux) : positions du soleil et de la lune vues de Toulouse, sans aucun service extérieur
const R=Math.PI/180,LAT=43.6045,LON=1.444,sn=x=>Math.sin(x*R),cs=x=>Math.cos(x*R),mod=x=>(x%360+360)%360;
function ciel(t){
 const d=t/864e5-10957.5,M=357.5291+.98560028*d,sol=mod(280.4665+.98564736*d+1.9148*sn(M)+.02*sn(2*M)),D=297.8502+12.19074912*d,A=134.9634+13.06499295*d,F=93.2721+13.22935024*d;
 const lon=218.3164+13.17639648*d+6.289*sn(A)+1.274*sn(2*D-A)+.658*sn(2*D)+.214*sn(2*A)-.186*sn(M)-.114*sn(2*F)+.059*sn(2*D-2*A)+.057*sn(2*D-M-A)+.053*sn(2*D+A)+.046*sn(2*D-M)-.041*sn(M-A)-.035*sn(D)-.031*sn(M+A);
 const lat=5.128*sn(F)+.281*sn(A+F)+.278*sn(A-F)+.173*sn(2*D-F)+.055*sn(2*D-A+F)+.046*sn(2*D-A-F)+.033*sn(2*D+F);
 const haut=(l,b)=>{const e=23.4393,ra=Math.atan2(sn(l)*cs(e)-Math.tan(b*R)*sn(e),cs(l))/R,dec=Math.asin(sn(b)*cs(e)+cs(b)*sn(e)*sn(l))/R,H=280.4606+360.98564737*d+LON-ra;return Math.asin(sn(LAT)*sn(dec)+cs(LAT)*cs(dec)*cs(H))/R};
 const h=haut(lon,lat);return{sun:haut(sol,0),moon:h-.95*cs(h),age:mod(lon-sol),lit:(1-cs(lat)*cs(lon-sol))/2}}
const minuit=d=>{const u=Date.parse(d+'T00:00Z'),o=t=>Date.parse(new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).replace(' ','T')+'Z')-t;return u-o(u-o(u))};
const pleine=t=>{const g=x=>mod(ciel(x).age-180);let a=t;while(!(g(a)>300&&g(a+216e5)<60))a+=216e5;let b=a+216e5;while(b-a>3e4){const c=(a+b)/2;g(c)>180?a=c:b=c}return b};
const PHASE=a=>a<7||a>353?'Nouvelle lune':a<83?'Premier croissant':a<97?'Premier quartier':a<173?'Gibbeuse croissante':a<187?'Pleine lune':a<263?'Gibbeuse décroissante':a<277?'Dernier quartier':'Dernier croissant';
const lune=(a,c='')=>{const w=a<180,rx=Math.abs(cs(a))*20;return`<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#3b4058"/><path fill="#f1eedd" d="M24 4A20 20 0 0 ${w?1:0} 24 44A${rx.toFixed(2)} 20 0 0 ${a%180<90?0:1} 24 4z"/><g fill="#000" opacity=".1"><circle cx="17" cy="17" r="5"/><circle cx="30" cy="14" r="3"/><circle cx="29" cy="28" r="6"/><circle cx="17" cy="32" r="3.500"/></g></svg>`};
const heure=t=>new Date(t).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'2-digit'}).replace(':',' h ');
// Assemble le modèle choisi ; ses heures manquantes viennent du mode automatique
function build(raw){
 const A=raw.main,Z=raw.base,T=Z.hourly.time,at=Object.fromEntries(A.hourly.time.map((t,i)=>[t,i])),n=now();
 const g=(k,i)=>A.hourly[k]?.[at[T[i]]]??Z.hourly[k]?.[i];
 const hrs=T.map((t,i)=>({t,temp:g('temperature_2m',i),app:g('apparent_temperature',i),prob:g('precipitation_probability',i),mm:g('precipitation',i),code:g('weather_code',i),wind:g('wind_speed_10m',i),gust:g('wind_gusts_10m',i),dir:g('wind_direction_10m',i),hum:g('relative_humidity_2m',i),uv:g('uv_index',i),day:g('is_day',i),low:g('cloud_cover_low',i),mid:g('cloud_cover_mid',i),high:g('cloud_cover_high',i),hpa:g('pressure_msl',i),own:A.hourly.temperature_2m[at[t]]!=null}));
 const days=Z.daily.time.filter(d=>d>=n.slice(0,10)).map((date,i)=>{
  const h=hrs.filter(x=>x.t.startsWith(date)),v=k=>h.map(x=>x[k]).filter(x=>x!=null),j=Z.daily.time.indexOf(date);
  const d={i,date,h,left:i?h:h.filter(x=>x.t.slice(0,13)>=n.slice(0,13)),min:Math.min(...v('temp')),max:Math.max(...v('temp')),mm:v('mm').reduce((a,b)=>a+b,0),prob:Math.max(0,...v('prob')),gust:Math.max(0,...v('gust')),wind:Math.max(0,...v('wind')),amin:Math.min(...v('app')),amax:Math.max(...v('app')),uv:Math.max(0,...v('uv')),hum:v('hum').reduce((a,b)=>a+b,0)/v('hum').length,hpa:v('hpa').reduce((a,b)=>a+b,0)/v('hpa').length,rise:Z.daily.sunrise[j].slice(11).replace(/^0/,'').replace(':',' h '),set:Z.daily.sunset[j].slice(11).replace(':',' h '),
   court:`${jour(date,{weekday:'short'})} ${+date.slice(8)}`,long:jour(date,{weekday:'long',day:'numeric',month:'long'}),own:h.some(x=>x.own)};
  d.kind=dominant(h);d.dir=d.h.reduce((a,b)=>b.wind>a.wind?b:a).dir;d.say=phrase(d);return d});
 const c=A.current?.temperature_2m!=null?A.current:Z.current,k=hrs.find(x=>x.t.slice(0,13)===n.slice(0,13))||hrs[0],fresh=Date.now()-raw.at<54e5;
 return{at:raw.at,model:raw.model,days,cur:fresh?{temp:c.temperature_2m,app:c.apparent_temperature,kind:kind({...k,code:c.weather_code??k.code})}:{temp:k.temp,app:k.app,kind:kind(k)}}}
async function load(model){
 const get=async m=>{const r=await fetch(url(m),{signal:AbortSignal.timeout?.(12e3)});if(!r.ok)throw Error(r.status);return r.json()};
 const[base,main]=await Promise.all([get('best_match'),model==='best_match'?null:get(model).catch(()=>null)]);
 return{at:Date.now(),model:main||model==='best_match'?model:'best_match',base,main:main||base}}
const arr=(a,c='')=>`<svg class="${c}" width="13" height="13" viewBox="0 0 12 12" style="transform:rotate(${a+180}deg)" aria-hidden="true"><path fill="currentColor" d="m6 0 4 11-4-2.500L2 11z"/></svg>`;
const CARD=a=>['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'][Math.round(a/45)%8];
const credit=W=>`<p class="note">Données <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> (CC BY 4.0), modèle : ${MODELS.find(m=>m[0]===W.model)[1]}. Mise à jour à ${new Date(W.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}.</p>`;
function home(W){
 const d=W.days[0],c=W.cur,all=W.days,lo=Math.min(...all.map(x=>x.min)),hi=Math.max(...all.map(x=>x.max)),sp=hi-lo||1;
 const nx=[...d.h,...(all[1]?.h||[])].filter(h=>h.t.slice(0,13)>=now().slice(0,13)).filter((_,i)=>i%2===0).slice(0,6);
 return`<div class="wtop">${icon(c.kind,'xl')}<div><b class="tp">${deg(c.temp)}</b><p>${TXT[c.kind]}</p><p class="lo">Ressenti ${deg(c.app)}</p></div></div><p class="sum">${d.say}</p>
 <h3>Aujourd’hui</h3><button class="wcard" data-day="0"><span class="wh">${nx.map((h,i)=>`<span><small>${i?hh(h.t):'Maint.'}</small>${icon(kind(h))}<b>${deg(h.temp)}</b><small class="pr">${h.prob>=10?nb(h.prob)+' %':''}</small></span>`).join('')}</span><span class="wmore"><span>Max ${deg(d.max)}, min ${deg(d.min)}</span><span>Heure par heure ›</span></span></button>
 <h3>Précipitations</h3><div id="carte"></div>
 <h3>Les ${all.length-1} jours à venir</h3><div class="card">${all.slice(1).map(x=>`<button class="wd" data-day="${x.i}"><b>${x.court}</b>${icon(x.kind)}<small class="pr">${x.prob>=15?nb(x.prob)+' %':''}</small><span class="mn">${deg(x.min)}</span><i class="bar"><i style="left:${(x.min-lo)/sp*100}%;right:${(hi-x.max)/sp*100}%"></i></i><span class="mx">${deg(x.max)}</span></button>`).join('')}</div>
 <p class="note">Au-delà d’une semaine, il s’agit d’une tendance.</p>${credit(W)}`}
// Courbes de la journée, sur toute la largeur. o : v valeurs, v2 seconde courbe, bar cumuls, lo/hi échelle, lab étiquette
const X=i=>i*360/23;
function courbe(L,cur,o){
 const y=v=>100-(v-o.lo)/(o.hi-o.lo||1)*70,line=V=>V.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''),p=line(o.v),mx=Math.max(1,...(o.bar||[0]));
 const top=(o.bar||[]).map((v,i)=>[v,i]).filter(([v])=>v>=.1).sort((a,b)=>b[0]-a[0]).reduce((T,z)=>T.length<4&&T.every(q=>Math.abs(q[1]-z[1])>2)?[...T,z]:T,[]);
 return`<svg class="wch" viewBox="0 12 360 120" role="img" aria-label="${o.nom}"><defs><linearGradient id="wg" x2="0" y2="1"><stop stop-color="var(--ac)" stop-opacity=".45"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>
 <path fill="url(#wg)" d="${p}L360 112H0z"/>${(o.bar||[]).map((v,i)=>v>=.1?`<rect x="${Math.min(350,Math.max(0,X(i)-5))}" width="10" rx="2.500" y="${112-Math.max(4,v/mx*46)}" height="${Math.max(4,v/mx*46)}" fill="${B}"/>`:'').join('')}
 ${o.v2?`<path fill="none" stroke="var(--low)" stroke-width="2" stroke-dasharray="4 4" d="${line(o.v2)}"/>`:''}<path fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" d="${p}"/>
 ${top.map(([v,i])=>`<text class="b" x="${Math.min(346,Math.max(14,X(i)))}" y="${107-Math.max(4,v/mx*46)}">${nb(v,1)}</text>`).join('')}
 ${cur>=0?`<path stroke="var(--low)" stroke-dasharray="3 3" d="M${X(cur)} 12V112"/><circle cx="${X(cur)}" cy="${y(o.v[cur])}" r="5" fill="var(--ink)"/>`:''}
 ${L.map((h,i)=>i%4===2?`<text x="${X(i)}" y="${Math.max(24,y(o.v[i])-9)}" class="t">${o.lab(o.v[i])}</text><text x="${X(i)}" y="127">${hh(h.t)}</text>`:'').join('')}</svg>`}
// Trajectoire du soleil ou de la lune : hauteur dans le ciel sur 24 heures, horizon au milieu
function arc(d,q,auj){
 const t0=minuit(d.date),f=t=>ciel(t)[q],P=Array.from({length:97},(_,i)=>f(t0+i*9e5)),y=h=>70-h/75*56,x=i=>i*3.75,ln=P.map((h,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(h).toFixed(1)}`).join(''),ev=[];
 for(let i=0;i<96;i++)if((P[i]>-.83)!==(P[i+1]>-.83)){let a=t0+i*9e5,b=a+9e5;const up=P[i+1]>P[i];while(b-a>2e4){const c=(a+b)/2;(f(c)>-.83)===up?b=c:a=c}ev.push({t:b,up})}
 const n=Date.now(),k=(n-t0)/864e5,c=ciel(auj?n:t0+432e5),h=f(n);
 return{ev,c,svg:`<svg class="wch" viewBox="0 12 360 120" role="img" aria-label="Trajectoire ${q==='sun'?'du soleil':'de la lune'}"><defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="14" y2="70"><stop stop-color="var(--ac)" stop-opacity=".5"/><stop offset="1" stop-color="var(--ac)" stop-opacity=".08"/></linearGradient><clipPath id="ch"><path d="M0 0H360V70H0z"/></clipPath><clipPath id="cb"><path d="M0 70H360V132H0z"/></clipPath></defs>
 <path clip-path="url(#ch)" fill="url(#wg)" d="${ln}L360 70H0z"/><path clip-path="url(#ch)" fill="none" stroke="var(--ac)" stroke-width="3" d="${ln}"/><path clip-path="url(#cb)" fill="none" stroke="var(--low)" stroke-width="2" stroke-dasharray="4 4" d="${ln}"/><path stroke="var(--line)" stroke-width="1.500" d="M0 70H360"/>
 ${ev.map(e=>{const a=(e.t-t0)/864e5*360;return`<circle cx="${a}" cy="70" r="4" fill="var(--ac)"/><text class="t" x="${Math.min(334,Math.max(26,a))}" y="88">${heure(e.t)}</text>`}).join('')}
 ${auj&&k>=0&&k<=1?(q==='sun'?`<circle cx="${k*360}" cy="${y(h)}" r="8" fill="${h>-.8?'#ffcb3d':'var(--low)'}"/>`:`<svg x="${k*360-11}" y="${y(h)-11}" width="22" height="22" viewBox="0 0 48 48">${lune(c.age).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`):''}
 ${[0,1,2,3,4,5].map(i=>`<text x="${X(i*4+2)}" y="127">${i*4+2} h</text>`).join('')}</svg>`}}
const de=a=>(/^[eo]/.test(a)?'d’':'de ')+a,duree=ms=>{const h=Math.round(ms/36e5);return h>=48?`${Math.floor(h/24)} jours${h%24?` et ${h%24} h`:''}`:`${h} h`};
function vue(d,i,sel,cur){
 const L=d.h,V=k=>L.map(h=>h[k]??0),g=o=>courbe(L,cur,o);
 if(sel==='pluie')return[g({nom:'Risque de pluie et cumuls',v:V('prob'),bar:V('mm'),lo:0,hi:100,lab:v=>nb(v)+' %'}),`Courbe : risque de pluie. <i class="bl"></i> Barres : cumul par heure, en mm.`];
 if(sel==='vent')return[g({nom:'Vent et rafales',v:V('wind'),v2:V('gust'),lo:0,hi:Math.max(30,...V('gust')),lab:v=>nb(v)}),`Vent moyen en km/h. Pointillés : rafales, jusqu’à ${nb(d.gust)} km/h.`];
 if(sel==='hum')return[g({nom:'Humidité',v:V('hum'),lo:Math.min(40,...V('hum')),hi:100,lab:v=>nb(v)+' %'}),`Humidité de l’air, en moyenne ${nb(d.hum)} %.`];
 if(sel==='soleil'){const a=arc(d,'sun',!i),[l,c]=[a.ev.find(e=>e.up),a.ev.find(e=>!e.up)],m=l&&c?Math.round((c.t-l.t)/6e4):0;return[a.svg,`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} de jour. Indice UV ${nb(d.uv)}, ${d.uv<3?'faible':d.uv<6?'modéré':d.uv<8?'élevé':'très élevé'}.`]}
 if(sel==='lune'){const a=arc(d,'moon',!i),t=i?minuit(d.date)+432e5:Date.now(),f=pleine(t);return[a.svg,`Prochaine pleine lune dans ${duree(f-t)}, le ${new Date(f).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',day:'numeric',month:'long'})}, vers ${Math.round((f-minuit(new Date(f).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})))/36e5)} h.`]}
 const t=[...V('temp'),...V('app')];return[g({nom:'Température et ressenti',v:V('temp'),v2:V('app'),lo:Math.min(...t)-1,hi:Math.max(...t)+1,lab:deg}),'Température. Pointillés : température ressentie.']}
function haut(W,i,sel){
 const d=W.days[i],cur=i?-1:d.h.findIndex(h=>h.t.slice(0,13)===now().slice(0,13)),[g,l]=vue(d,i,sel,cur),a=ciel(i?minuit(d.date)+432e5:Date.now()),m=(k,n,b,c)=>`<button data-courbe="${k}" aria-pressed="${k===sel}"><small>${n}</small><b>${b}</b><small>${c}</small></button>`;
 return`<div data-suite><div class="wtop">${icon(d.kind,'xl')}<div><h2>${d.long}</h2><p>${TXT[d.kind]}</p><p class="mm"><b>${deg(d.max)}</b> ${deg(d.min)}</p><p class="rs">Ressenti ${deg(d.amax)} / ${deg(d.amin)}</p></div></div><p class="sum ph2">${d.say}</p>${g}<p class="leg">${l}</p></div>
 <div class="wg">${i?m('temp','Température',deg(d.max),'ressenti '+deg(d.amax)):m('temp','Température',deg(W.cur.temp),'ressenti '+deg(W.cur.app))}${m('pluie','Pluie',nb(d.mm,1)+' mm',d.prob?`risque ${nb(d.prob)} %`:'risque nul')}${m('vent','Vent',nb(d.wind)+' km/h',de(CARD(d.dir)))}${m('hum','Humidité',nb(d.hum)+' %','en moyenne')}${m('lune','Lune',lune(a.age,'ln')+nb(a.lit*100)+' %',PHASE(a.age).replace('Gibbeuse','Gibb.'))}${m('soleil','Soleil',d.rise,'coucher '+d.set)}</div>`}
const frise=W=>W.days.map((d,i)=>`<span data-f="${i}"><small>${d.court.slice(0,3).toLowerCase()}</small><b>${+d.date.slice(8)}</b></span>`).join('');
function bas(W,i){
 const d=W.days[i],n=W.days[(i+1)%W.days.length];
 return`<h3>Heure par heure</h3><div class="card">${(i?d.h:d.left).map(h=>`<div class="wr"><b>${hh(h.t)}</b>${icon(kind(h))}<b class="tt">${deg(h.temp)}</b><small class="pr">${h.mm>=.1?nb(h.mm,1)+' mm':h.prob>=10?nb(h.prob)+' %':''}</small><small class="wn">${arr(h.dir||0)} ${nb(h.wind)} km/h</small></div>`).join('')}</div>
 ${d.own?'':'<p class="note">Le modèle choisi ne va pas aussi loin : cette journée vient du mode automatique.</p>'}${i>7?'<p class="note">Prévision à plus d’une semaine : c’est une tendance.</p>':''}
 <button class="next" data-next><span class="nb">${icon(n.kind)}</span><span class="nt"><small>Jour suivant</small><b>${n.long}</b><span>${TXT[n.kind]}, ${deg(n.min)} à ${deg(n.max)}</span></span><span class="ng"><i>‹ Précédent</i><i>Suivant ›</i></span></button>${credit(W)}`}
// Température prévue à Toulouse à un instant donné (carte animée)
const temp=(W,t)=>{const k=new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).replace(' ','T').slice(0,13);for(const d of W?.days||[]){const h=d.h.find(h=>h.t.slice(0,13)===k);if(h)return deg(h.temp)}return''};
return{MODELS,icon,TXT,build,load,home,haut,bas,frise,temp,deg,ciel,pleine,lune}})();
