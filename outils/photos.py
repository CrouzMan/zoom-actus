"""Donne une vraie photo à chaque thème de data.js. Ordre de préférence :
1. un article du thème ; 2. un autre article collecté sur le même sujet ; 3. Wikipédia (photo d'illustration, créditée)."""
import json,re,os,sys,html,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O)
from edition import PHOTO
R=os.path.join(O,"..");UA={"User-Agent":"ZoomActus/1.0 (lecteur RSS personnel)"}
def ouvre(u,n):
    with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=12) as r: return r.read(n),r.headers.get("Content-Type","")
def valide(u):
    try: return "image/" in ouvre(u,64)[1]
    except Exception: return False
def api(site,**p):
    return json.loads(ouvre(f"https://{site}/w/api.php?"+urllib.parse.urlencode(dict(p,format="json",formatversion=2)),2_000_000)[0])
def wiki(titre):
    try:
        p=api("fr.wikipedia.org",action="query",titles=titre,redirects=1,prop="pageimages",piprop="thumbnail|name",pithumbsize=960)["query"]["pages"][0]
        n=p["pageimage"]
        if not re.search(r"\.(jpe?g|webp)$",n,re.I): return None
        i=api("commons.wikimedia.org",action="query",titles="File:"+n,prop="imageinfo",iiprop="extmetadata|url")["query"]["pages"][0]["imageinfo"][0];m=i["extmetadata"]
        t=lambda k: re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",html.unescape(m.get(k,{}).get("value","")))).strip()
        return dict(img=p["thumbnail"]["source"],credit=", ".join(x for x in(t("Artist")[:50] or "auteur inconnu",t("LicenseShortName"),"Wikimedia Commons") if x),lien=i["descriptionurl"],illus=1)
    except Exception as e: print("   wiki",titre,type(e).__name__,e);return None
def choisir(h):
    """Toutes les photos possibles, la meilleure d'abord."""
    L=[dict(img=a["img"],credit=a["media"]) for a in h["arts"] if a.get("img")]
    m,w=PHOTO.get(h["label"],("",""))
    if m: L+=[dict(img=c["img"],credit=c["media"],titre=c["titre"]) for c in C if c.get("img") and re.search(m,c["titre"],re.I)][:4]
    L=[x for x in L if valide(x["img"])]
    return L+[y for t in w.split("|") if t and (y:=wiki(t))]
if __name__=="__main__":
    p=os.path.join(R,"data.js");s=open(p,encoding="utf-8").read();i=s.index("{");E=json.loads(s[i:s.rindex("}")+1])
    C=json.load(open(os.path.join(R,"collecte","articles.json"),encoding="utf-8"))["articles"]
    H=[h for t in E["tabs"] for h in t["themes"]]
    with ThreadPoolExecutor(6) as ex:
        pris=set()
        for h,X in zip(H,ex.map(choisir,H)):
            x=next((x for x in X if x["img"] not in pris),X[0] if X else None)  # pas deux fois la même photo
            if x: pris.add(x["img"])
            for k in("img","credit","lien","illus"): h.pop(k,None)
            if x: h.update({k:v for k,v in x.items() if k!="titre"})
            print("PHOTO",h["label"],"|",x and (x["credit"],x.get("titre",""),x["img"][-60:]))
    open(p,"w",encoding="utf-8").write(s[:i]+json.dumps(E,ensure_ascii=False,indent=1).replace("</","<\\/")+";\n")
    print(sum("img" in h for h in H),"thèmes illustrés sur",len(H))
