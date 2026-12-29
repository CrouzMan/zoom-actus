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
def wiki(titres):
    """Photos d'illustration : deux demandes groupées au plus, résultats gardés dans collecte/wiki.json."""
    p=os.path.join(R,"collecte","wiki.json")
    try: W=json.load(open(p,encoding="utf-8"))
    except (OSError,ValueError): W={}
    T=[t for t in dict.fromkeys(titres) if t not in W][:50]
    if T:
        try:
            q=api("fr.wikipedia.org",action="query",titles="|".join(T),redirects=1,prop="pageimages",piprop="thumbnail|name",pilimit=50,pithumbsize=960)["query"]
            vers={x["from"]:x["to"] for k in("normalized","redirects") for x in q.get(k,[])}
            G={x["title"]:x for x in q["pages"] if re.search(r"\.(jpe?g|webp)$",x.get("pageimage",""),re.I)}
            I={}
            if G:
                z=api("commons.wikimedia.org",action="query",titles="|".join("File:"+x["pageimage"] for x in G.values()),prop="imageinfo",iiprop="extmetadata|url")["query"]
                I={x["title"].split(":",1)[1].replace("_"," "):x["imageinfo"][0] for x in z["pages"] if x.get("imageinfo")}
            for t in T:
                n=vers.get(t,t);n=vers.get(n,n);g=G.get(n);i=g and I.get(g["pageimage"].replace("_"," "));W[t]=None
                if i:
                    m=i["extmetadata"];v=lambda k: re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",html.unescape(m.get(k,{}).get("value","")))).strip()
                    W[t]=dict(img=g["thumbnail"]["source"],credit=", ".join(x for x in(v("Artist")[:50] or "auteur inconnu",v("LicenseShortName"),"Wikimedia Commons") if x),lien=i["descriptionurl"],illus=1)
            json.dump(W,open(p,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
        except Exception as e: print("   wiki",type(e).__name__,e)
    return W
def choisir(h):
    """Photos de presse possibles, la meilleure d'abord."""
    L=[dict(img=a["img"],credit=a["media"]) for a in h["arts"] if a.get("img")]
    m=PHOTO.get(h["label"],("",""))[0]
    if m: L+=[dict(img=c["img"],credit=c["media"],titre=c["titre"]) for c in C if c.get("img") and re.search(m,c["titre"],re.I)][:4]
    return [x for x in L if valide(x["img"])]
if __name__=="__main__":
    p=os.path.join(R,"data.js");s=open(p,encoding="utf-8").read();i=s.index("{");E=json.loads(s[i:s.rindex("}")+1])
    C=json.load(open(os.path.join(R,"collecte","articles.json"),encoding="utf-8"))["articles"]
    H=[h for t in E["tabs"] for h in t["themes"]]
    with ThreadPoolExecutor(6) as ex:
        X=list(ex.map(choisir,H));pris=set();K=[]
        for L in X:
            x=next((x for x in L if x["img"] not in pris),None);K.append(x)  # pas deux fois la même photo
            if x: pris.add(x["img"])
        noms=lambda h:[t for t in PHOTO.get(h["label"],("",""))[1].split("|") if t]
        W=wiki([t for h,x in zip(H,K) if not x for t in noms(h)])
        for h,x,L in zip(H,K,X):
            # sinon, la photo précédente du thème, puis Wikipédia
            a={k:h[k] for k in("img","credit","lien","illus") if h.get(k)}
            if not x and a.get("img") and not a.get("illus") and valide(a["img"]): x=a
            x=x or next((W[t] for t in noms(h) if W.get(t)),None) or (L[0] if L else None)
            for k in("img","credit","lien","illus"): h.pop(k,None)
            if x: h.update({k:v for k,v in x.items() if k!="titre"})
            print("PHOTO",h["label"],"|",x and (x["credit"],x.get("titre",""),x["img"][-60:]))
    open(p,"w",encoding="utf-8").write(s[:i]+json.dumps(E,ensure_ascii=False,indent=1).replace("</","<\\/")+";\n")
    print(sum("img" in h for h in H),"thèmes illustrés sur",len(H))
