"""Tient à jour sources.js : tous les médias déjà rencontrés dans une édition ou lus directement."""
import json,os,re,sys
from urllib.parse import urlparse
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O)
from collecte import FLUX
R=os.path.join(O,"..");p=os.path.join(R,"sources.js")
lire=lambda f,a,b:(lambda s:json.loads(s[s.index(a):s.rindex(b)+1]))(open(f,encoding="utf-8").read())
S={}
for m,_,u in FLUX:
    if m!="Google Actualités": S[re.sub(r"^(www|feeds|services)\.","",urlparse(u).hostname)]=m
if os.path.exists(p): S.update({s:n for n,s in lire(p,"[","]")})
D=lire(os.path.join(R,"data.js"),"{","}")
for t in D["tabs"]+[dict(themes=[x for d in D.get("dossiers",{}).values() for x in(d,*d["voisins"])])]:
    for h in t["themes"]:
        for a in h["arts"]:
            if re.fullmatch(r"[a-z0-9.-]+",a["site"]): S[a["site"]]=a["media"]
L=sorted(([n,s] for s,n in S.items()),key=lambda x:re.sub(r"^(le |la |les |l')","",x[0].lower()))
open(p,"w",encoding="utf-8").write("const SOURCES="+json.dumps(L,ensure_ascii=False,indent=0).replace("</","<\\/")+";\n")
print(len(L),"sources")
