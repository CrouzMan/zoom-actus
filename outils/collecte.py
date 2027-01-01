"""Lit les flux RSS publics des médias et garde les métadonnées des 3 derniers jours.
Écrit collecte/articles.json (titres, liens, dates, descriptions, adresses des photos)
et collecte/etat.json (ce que chaque flux a répondu). Aucun texte d'article n'est copié."""
import json,re,html,time,email.utils,datetime,urllib.request,urllib.error,os,sys
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ville,regions
RACINE=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
G="hl=fr&gl=FR&ceid=FR:fr"
FLUX=[
("franceinfo","I","https://www.franceinfo.fr/monde.rss"),("franceinfo","F","https://www.franceinfo.fr/titres.rss"),("franceinfo","F","https://www.franceinfo.fr/france.rss"),
("Le Monde","","https://www.lemonde.fr/rss/une.xml"),("Le Monde","I","https://www.lemonde.fr/international/rss_full.xml"),("Le Monde","F","https://www.lemonde.fr/societe/rss_full.xml"),("Le Monde","F","https://www.lemonde.fr/politique/rss_full.xml"),
("Le Figaro","","https://www.lefigaro.fr/rss/figaro_actualites.xml"),("Le Figaro","I","https://www.lefigaro.fr/rss/figaro_international.xml"),
("Libération","","https://www.liberation.fr/arc/outboundfeeds/rss-all/?outputType=xml"),
("20 Minutes","","https://www.20minutes.fr/feeds/rss-une.xml"),("BFM","","https://www.bfmtv.com/rss/news-24-7/"),
("RFI","I","https://www.rfi.fr/fr/rss"),("France 24","I","https://www.france24.com/fr/rss"),("Euronews","I","https://fr.euronews.com/rss"),
("Ouest-France","F","https://www.ouest-france.fr/rss/une"),
("Le HuffPost","","https://www.huffingtonpost.fr/rss/all_headline.xml"),("Courrier international","I","https://www.courrierinternational.com/feed/all/rss.xml"),
("Mediapart","","https://www.mediapart.fr/articles/feed"),("Les Echos","I","https://services.lesechos.fr/rss/les-echos-monde.xml"),("La Croix","","https://www.la-croix.com/RSS/UNIVERS"),
("L'Humanité","","https://www.humanite.fr/feed"),
("La Dépêche","","https://www.ladepeche.fr/rss.xml"),
# Le Point et Le Parisien n'ont plus de flux utilisable : on passe par Google Actualités
("Google Actualités","","https://news.google.com/rss/search?"+G+"&q=site%3Alepoint.fr%20when%3A1d"),("Google Actualités","F","https://news.google.com/rss/search?"+G+"&q=site%3Aleparisien.fr%20when%3A1d"),
("Google Actualités","","https://news.google.com/rss?"+G),("Google Actualités","I","https://news.google.com/rss/headlines/section/topic/WORLD?"+G),
("Google Actualités","F","https://news.google.com/rss/headlines/section/topic/NATION?"+G)]
# Le quotidien de référence du département nourrit l'onglet local avec tous ses titres, pas seulement ceux sur la ville
QR=regions.DEP.get(ville.V["dep"])
if QR: FLUX=[f for f in FLUX if f[2] not in QR[2]]+[(QR[0],"T",u) for u in QR[2]]+[("Google Actualités","T",regions.google(QR[1]))]
FLUX+=ville.flux()
now=time.time()
def texte(s): return re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",html.unescape(s or ""))).strip()
def date(s):
    try: return int(email.utils.parsedate_to_datetime(s).timestamp())
    except Exception:
        try: return int(datetime.datetime.fromisoformat((s or "").replace("Z","+00:00")).timestamp())
        except Exception: return None
def nom(e): return e.tag.split("}")[-1]
def photo(it,desc):
    best=None
    for e in it.iter():
        u=e.get("url");t=(e.get("type") or "")+(e.get("medium") or "")
        if u and nom(e) in("content","thumbnail","enclosure") and "video" not in t and "audio" not in t:
            w=int(e.get("width") or 0) if (e.get("width") or "0").isdigit() else 0
            if best is None or w>best[0]: best=(w,u)
    u=best[1] if best else (re.search(r'<img[^>]+src=["\']([^"\']+)',html.unescape(desc or "")) or [None,None])[1]
    return html.unescape(u) if u and u.startswith("https://") else None
def lire(f):
    media,zone,url=f
    try:
        q=urllib.request.Request(url,headers={"User-Agent":"ZoomActus/1.0 (lecteur RSS personnel)","Accept":"application/rss+xml, application/xml, text/xml, */*"})
        with urllib.request.urlopen(q,timeout=25) as r: x=r.read(8_000_000)
        A=[]
        for it in ET.fromstring(x).iter():
            if nom(it) not in("item","entry"): continue
            g=lambda *n: next((c.text for c in it if nom(c) in n and c.text),None)
            lien=g("link") or next((c.get("href") for c in it if nom(c)=="link" and c.get("href")),None)
            d=date(g("pubDate","published","updated","date"));t=texte(g("title"))
            if not(lien and d and t and lien.strip().startswith("https://")) or now-d>3*86400: continue
            m=media;a={}
            if media=="Google Actualités":
                m=g("source") or "?";t=t[:-len(m)-3] if t.endswith(" - "+m) else t
                # articles d'autres médias sur le même sujet : indique l'importance
                a["groupe"]=[[texte(u),texte(v)] for u,v in re.findall(r"<li><a[^>]*>(.*?)</a>.*?<font[^>]*>(.*?)</font>",g("description") or "")[1:6]]
            else: a=dict(desc=texte(g("description","summary"))[:400],img=photo(it,g("description","encoded","content")))
            A.append(dict(titre=t,media=m,zone=zone,date=d,lien=lien.strip(),google=media=="Google Actualités",**{k:v for k,v in a.items() if v}))
        return f,A,"ok"
    except urllib.error.HTTPError as e: return f,[],f"HTTP {e.code}"
    except Exception as e: return f,[],type(e).__name__+": "+str(e)[:80]
if __name__=="__main__":
    os.makedirs(os.path.join(RACINE,"collecte"),exist_ok=True)
    p=os.path.join(RACINE,"collecte","articles.json");tous={};ICI=ville.motif()
    try:
        av=json.load(open(p,encoding="utf-8"))
        for a in av["articles"]:
            # Changement de ville : les articles locaux de l'ancienne ne servent plus
            if a["zone"]=="T" and av.get("ville",ville.V["code"])!=ville.V["code"]: continue
            if now-a["date"]<3*86400: tous[a["lien"]]=a
    except (OSError,ValueError,KeyError): pass
    etat=[]
    with ThreadPoolExecutor(8) as ex:
        for f,A,s in ex.map(lire,FLUX):
            etat.append(dict(media=f[0],flux=f[2],resultat=s,articles=len(A),photos=sum("img" in a for a in A)))
            for a in A:
                if a["lien"] in tous and not a["zone"]: a["zone"]=tous[a["lien"]].get("zone","")
                tous[a["lien"]]=a
            print(f"{s:28.28} {len(A):4} {etat[-1]['photos']:4}  {f[0]}  {f[2]}")
    # Presse nationale et régionale : un titre qui parle de la ville compte aussi pour l'onglet local
    for a in tous.values():
        a.pop("local",None)
        if a["zone"] not in("T","I") and ICI.search(a["titre"]): a["local"]=1
    L=sorted(tous.values(),key=lambda a:-a["date"])
    json.dump(dict(date=int(now),ville=ville.V["code"],articles=L),open(p,"w",encoding="utf-8"),ensure_ascii=False,indent=0)
    json.dump(dict(date=int(now),flux=etat),open(os.path.join(RACINE,"collecte","etat.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    print(len(L),"articles gardés")
