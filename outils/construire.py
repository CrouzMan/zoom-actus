# Récupère les articles de chaque thème (Google Actualités) et écrit data.js
import subprocess,urllib.parse,json,re,time,email.utils,sys,datetime,os
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from edition import E,DATE,PHOTO
GRATUIT={"franceinfo","Franceinfo","RFI","France 24","BFM","20 Minutes","TF1 Info","Le HuffPost","RTL","CNews","Europe 1","France 3 Régions","ici.fr","Orange Actualités","Euronews.com","tv5monde","rts.ch","RTBF","L'Opinion Indépendante","Le Journal Toulousain","Boursorama","Toulouse Infos","La Chaîne Météo","Numerama","RMC","LCI","Vatican News","Toulouse7.com","Mediaterranee"}
PAYANT={"Le Monde.fr","Le Figaro","Libération","Les Echos","Le Parisien","Le Point","L'Express","La Croix","Mediapart","ladepeche.fr","Sud Ouest","Ouest-France","Courrier international","Le Nouvel Obs","Marianne","L'Équipe","Telerama","Midi Libre","L'Indépendant","Le Progrès","La Tribune","L'Humanité","l'Opinion","Le Télégramme","La Montagne","Nice-Matin","Le Dauphiné Libéré","L'Est Républicain","Challenges","Mediacités","lejdd.fr","Paris Match","lanouvellerepublique.fr","La Provence","Le Courrier des Balkans","Le Temps","Le Devoir","Charente Libre","La République des Pyrénées","L'Orient-Le Jour"}
MAJEURS=["Le Monde.fr","franceinfo","Franceinfo","Le Figaro","Libération","Le Parisien","France 24","RFI","BFM","20 Minutes","Les Echos","Ouest-France","TF1 Info","Le HuffPost","La Croix","Le Point","Courrier international","L'Humanité","ladepeche.fr","Actu.fr","France 3 Régions","ici.fr","Euronews.com","RTL","L'Express","Mediapart","L'Opinion Indépendante","Le Journal Toulousain","L'Équipe","Sud Ouest","Midi Libre"]
EXCLUS=re.compile(r'prudencia|Police & R|Head Topics|Dosya|IsraJ|Entrevue|Informat\.ro|Dexerto|SpaceX France|fdesouche|stephanelarue|Telquel|laodong|vietnam|zamin',re.I)
HORS=re.compile(r'LCI en direct|prochaine campagne|navette du centre|Pokémon|faut-il attendre de la neige pour le Nouvel An|feu d.artifice|Guyane|temps va se gâter|Stationnement à Toulouse')
now=time.time()
# Sur GitHub, Google freine ces recherches : on y puise plutôt dans les flux directs des médias (collecte/articles.json)
DIRECT=bool(os.environ.get("GITHUB_ACTIONS"))
COURT={"Le Monde.fr":"Le Monde","ladepeche.fr":"La Dépêche","ici.fr":"ICI","Euronews.com":"Euronews","lejdd.fr":"Le JDD"};nom=lambda s:COURT.get(s,s)
cle=lambda s:nom(s).lower()
ACC={**{cle(x):2 for x in PAYANT},**{cle(x):1 for x in GRATUIT}};GRANDS={cle(x) for x in MAJEURS}
try: C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","collecte","articles.json"),encoding="utf-8"))["articles"]
except (OSError,ValueError): C=[]
# Tri plus strict que pour les photos : revues de presse du jour, homonymes et sujets voisins
REVUE=re.compile(r"l.actu de ce|toute l.info en|l.essentiel de l.actu|ce qu.il faut retenir de|désescalade entre la Russie",re.I)
TRI={"Virus de l'hiver":r"^(?!.*(covid long|grecs|grèce|aviaire)).*(bronchiolite|grippe.*(urgence|hôpita|covid|épidémi|vaccin)|(urgence|hôpita|épidémi|vaccin).*grippe)","Météo":r"^(?!.*(etats-unis|états-unis|cachemire|américain|clavier|film)).*(météo|neige|verglas|tempête|rafales|vigilance (orange|jaune)|air polaire)","Intoxication":r"intoxi.*toulouse|toulouse.*intoxi|monoxyde.*toulouse|toulouse.*monoxyde"}
SITE={}
def direct(e,h):
    """Six articles au plus, un par média : ceux déjà affichés et ceux de la collecte, les plus récents des grands médias d'abord."""
    m=TRI.get(e[1]) or PHOTO.get(e[1],("",""))[0];L=[(a,0) for a in h["arts"]]
    if m: L+=[(dict(title=c["titre"],media=nom(c["media"]),url=c["lien"],at=c["date"],site=re.sub(r"^https?://(www\.)?([^/]+).*",r"\2",c["lien"]) if not c.get("google") else SITE.get(cle(c["media"]),""),acc=ACC.get(cle(c["media"]),0)),0 if c.get("google") else 12) for c in C if re.search(m,c["titre"],re.I) and not EXCLUS.search(c["media"]) and not HORS.search(c["titre"]) and not REVUE.search(c["titre"]) and now-c["date"]<4*86400]
    L.sort(key=lambda z:(now-z[0]["at"])/3600+(0 if cle(z[0]["media"]) in GRANDS else 25)-z[1]);vus=set();ch=[]
    for a,_ in L:
        if cle(a["media"]) in vus: continue
        vus.add(cle(a["media"]));ch.append(a)
    return ch[:6],max(h["reach"],len(vus))
def lire(e):
    q=urllib.parse.quote(e[6]+(" when:3d" if e[0]!="T" else " when:5d"))
    for _ in range(3):
        x=subprocess.run(["curl","-sL","-m","20",f"https://news.google.com/rss/search?q={q}&hl=fr&gl=FR&ceid=FR:fr"],capture_output=True).stdout
        if b"<rss" in x: break
        time.sleep(5)
    A=[]
    if b"<rss" not in x: return A
    for i in ET.fromstring(x).findall(".//item"):
        s=i.findtext("source") or "";t=i.findtext("title") or ""
        if t.endswith(" - "+s): t=t[:-len(s)-3]
        if EXCLUS.search(s) or HORS.search(t) and e[0]+e[1]!="FMétéo": continue
        A.append(dict(t=t.strip(),s=s,u=i.findtext("link"),d=int(email.utils.parsedate_to_datetime(i.findtext("pubDate")).timestamp()),url=i.find("source").get("url")))
    return A
if DIRECT: R=[[] for _ in E]
else:
    with ThreadPoolExecutor(6) as p: R=list(p.map(lire,E))
# Articles déjà affichés : gardés si Google Actualités ne répond pas ou ne renvoie rien
try:
    s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","data.js"),encoding="utf-8").read()
    D=json.loads(s[s.index("{"):s.rindex("}")+1]);VIEUX=D.get("maj",D["at"])
    AVANT={h["label"]:h for t in D["tabs"] for h in t["themes"]}
except (OSError,ValueError): AVANT={};VIEUX=DATE
SITE.update({cle(a["media"]):a["site"] for h in AVANT.values() for a in h["arts"] if a.get("site")})
NEUF=0;out={"I":[],"F":[],"T":[]}
for e,A in zip(E,R):
    vus=set();ch=[]
    for a in sorted(enumerate(A),key=lambda z:z[0]+(0 if z[1]["s"] in MAJEURS else 25)):
        a=a[1]
        if a["s"] in vus or not a["u"].startswith("https://news.google.com/"): continue
        vus.add(a["s"]);ch.append(a)
        if len(ch)==6: break
    n=len({a["s"] for a in A})
    out[e[0]].append(dict(label=e[1],lead=e[2],sum=e[3],pts=e[4],scene=e[5],fresh=e[7],reach=n,arts=[dict(title=a["t"],media=a["s"].replace("Le Monde.fr","Le Monde").replace("ladepeche.fr","La Dépêche").replace("ici.fr","ICI").replace("Euronews.com","Euronews").replace("lejdd.fr","Le JDD"),url=a["u"],at=a["d"],site=re.sub(r"^https?://(www\.)?","",a["url"] or ""),acc=1 if a["s"] in GRATUIT else 2 if a["s"] in PAYANT else 0) for a in ch]))
    out[e[0]][-1].update({k:v for k,v in AVANT.get(e[1],{}).items() if k in("img","credit","lien","illus")})
    NEUF+=bool(ch)
    if not ch:
        av=AVANT.get(e[1],dict(arts=[],reach=0));arts,n=direct(e,av);NEUF+={a["url"] for a in arts}!={a["url"] for a in av["arts"]}
        out[e[0]][-1].update(arts=arts,reach=n)
    print(e[0],n,len(A),"plus ancien",f"{(now-min(a['d'] for a in A))/3600:.0f}h" if A else "-","|",e[1]);
    for a in ch: print("     ",f"{(now-a['d'])/3600:.0f}h",a["s"],"|",a["t"][:100])
js="// Édition générée automatiquement à partir de Google Actualités, résumés rédigés par Claude\nconst EDITION="+json.dumps(dict(at=DATE,maj=int(now) if NEUF else VIEUX,tabs=[dict(name=n,themes=out[k]) for n,k in(("International","I"),("France","F"),("Toulouse","T"))]),ensure_ascii=False,indent=1).replace("</","<\\/")+";\n"
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","data.js"),"w").write(js)
