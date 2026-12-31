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
DOS=[x for d in E.get("dossiers",{}).values() for x in(d,*d["voisins"])]
for o in E["tabs"]+[dict(themes=DOS)]:
    for h in o["themes"]:
        for a in h["arts"]:
            t+=1;a.pop("desc",None);m=mots(a["title"]);best=(0,None)
            for k,c in P.get(a["media"].lower(),[]):
                x=len(m&k)/max(1,len(m|k))
                if x>best[0]: best=(x,c)
            if best[0]>=.6:
                a["url"]=best[1]["lien"]
                # chapô fourni par le média dans son flux, raccourci, s'il apprend autre chose que le titre
                d=best[1].get("desc","")
                if len(d)>40 and len(mots(d)-m)>4: a["desc"]=d if len(d)<=230 else d[:230].rsplit(" ",1)[0].rstrip(",;:. ")+"…"
                if best[1].get("img"): a["img"]=best[1]["img"];n+=1
for d in E.get("dossiers",{}).values():
    a=next((a for a in d["arts"] if a.get("img")),None)
    if a: d.update(img=a["img"],credit=a["media"])
open(os.path.join(R,"data.js"),"w",encoding="utf-8").write(s[:i]+json.dumps(E,ensure_ascii=False,indent=1).replace("</","<\\/")+";\n")
print(f"{n} photos pour {t} articles")
