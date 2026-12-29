"""Ajoute photos et liens directs aux articles de l'édition (data.js) d'après la collecte."""
import json,re,os,unicodedata
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
s=open(os.path.join(R,"data.js"),encoding="utf-8").read()
i=s.index("{");E=json.loads(s[i:s.rindex("}")+1])
C=json.load(open(os.path.join(R,"collecte","articles.json"),encoding="utf-8"))["articles"]
def mots(t):
    t=unicodedata.normalize("NFD",t.lower());t="".join(c for c in t if not unicodedata.combining(c))
    return {m for m in re.findall(r"[a-z0-9]+",t) if len(m)>2}
P={}
for c in C:
    if not c.get("google"): P.setdefault(c["media"].lower(),[]).append((mots(c["titre"]),c))
n=t=0
for o in E["tabs"]:
    for h in o["themes"]:
        for a in h["arts"]:
            t+=1;m=mots(a["title"]);best=(0,None)
            for k,c in P.get(a["media"].lower(),[]):
                x=len(m&k)/max(1,len(m|k))
                if x>best[0]: best=(x,c)
            if best[0]>=.6:
                a["url"]=best[1]["lien"]
                if best[1].get("img"): a["img"]=best[1]["img"];n+=1
        h.pop("img",None)
        im=next((a["img"] for a in h["arts"] if a.get("img")),None)
        if im: h["img"]=im
open(os.path.join(R,"data.js"),"w",encoding="utf-8").write(s[:i]+json.dumps(E,ensure_ascii=False,indent=1).replace("</","<\\/")+";\n")
print(f"{n} photos pour {t} articles")
