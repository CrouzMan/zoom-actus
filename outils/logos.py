"""Récupère une fois le pictogramme de chaque média de l'édition dans logos/<site>.png.
D'abord l'icône haute définition du site, sinon son favicon via le service de Google."""
import json,re,os,html,struct,urllib.request
from urllib.parse import urljoin,quote
from concurrent.futures import ThreadPoolExecutor
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");D=os.path.join(R,"logos")
def get(u,n=400_000):
    q=urllib.request.Request(u,headers={"User-Agent":"ZoomActus/1.0 (lecteur RSS personnel)"})
    with urllib.request.urlopen(q,timeout=12) as r: return r.read(n+1),r.geturl()
def image(u):
    try: b,_=get(u)
    except Exception: return None
    if len(b)>400_000: return None
    if b[:8]==b"\x89PNG\r\n\x1a\n": return b if struct.unpack(">I",b[16:20])[0]>=32 else None
    return b if b[:3]==b"\xff\xd8\xff" or b[8:12]==b"WEBP" else None
def appstore(nom):
    """Icône de l'application officielle du média, si une application porte exactement ce nom."""
    try:
        for x in json.loads(get("https://itunes.apple.com/search?country=fr&entity=software&limit=8&term="+quote(nom))[0])["results"]:
            if re.match(re.escape(nom)+r"\s*($|[-:,|–])",x["trackName"],re.I): return image(x["artworkUrl100"].replace("100x100","180x180"))
    except Exception: pass
def chercher(site):
    L=[]
    try:
        for base in (f"https://www.{site}/",f"https://{site}/"):
            try: b,u=get(base,1_500_000)
            except Exception: continue
            for t in re.findall(r"<link\b[^>]*>",b.decode("utf-8","ignore"),re.I):
                if re.search(r'rel=["\']?apple-touch-icon',t,re.I):
                    h=re.search(r'href=["\']?([^"\'\s>]+)',t,re.I);z=re.search(r'sizes=["\']?(\d+)',t,re.I)
                    if h: L.append((abs(int(z[1]) if z else 180) ,urljoin(u,html.unescape(h[1]))))
            break
    except Exception: pass
    # taille la plus proche de 180 px
    for _,u in sorted(L,key=lambda x:abs(x[0]-180))[:3]:
        if u.startswith("https://") and (b:=image(u)): return site,b,"site"
    b=image("https://www.google.com/s2/favicons?sz=128&domain="+quote(site)) or image("https://www.google.com/s2/favicons?sz=64&domain=www."+quote(site)) or image(f"https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=https://www.{site}")
    if b: return site,b,"google"
    b=appstore(NOMS.get(site,site))
    if b: return site,b,"app"
    try: b,_=get(f"https://icons.duckduckgo.com/ip3/{site}.ico")
    except Exception: return site,None,"aucun"
    ok=b[:4]==b"\x89PNG" or b[:4]==b"\x00\x00\x01\x00" and max(b[6+16*i] or 256 for i in range(b[4]))>=32
    return site,b if ok else None,"ddg" if ok else "aucun"
if __name__=="__main__":
    os.makedirs(D,exist_ok=True)
    s=open(os.path.join(R,"data.js"),encoding="utf-8").read();E=json.loads(s[s.index("{"):s.rindex("}")+1])
    S=sorted({a["site"] for t in E["tabs"] for h in t["themes"] for a in h["arts"] if re.fullmatch(r"[a-z0-9.-]+",a["site"])})
    v=open(os.path.join(R,"sources.js"),encoding="utf-8").read();NOMS={s:n for n,s in json.loads(v[v.index("["):v.rindex("]")+1])};S=sorted(set(S)|set(NOMS))
    S=[x for x in S if not os.path.exists(os.path.join(D,x+".png"))]
    with ThreadPoolExecutor(8) as ex:
        for site,b,o in ex.map(chercher,S):
            print(f"{o:7} {len(b or b''):7}  {site}")
            if b: open(os.path.join(D,site+".png"),"wb").write(b)
