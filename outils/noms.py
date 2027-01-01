"""Ajoute au fond de carte d'un département les noms complets et la population des communes (geo.api.gouv.fr)."""
import json,os,sys,urllib.request
for p in sys.argv[1:]:
    d=os.path.basename(p)[:-5];F=json.load(open(p,encoding="utf-8"))
    with urllib.request.urlopen(f"https://geo.api.gouv.fr/departements/{d}/communes?fields=nom,code,population",timeout=25) as r: N={x["code"]:x for x in json.load(r)}
    for x in F["pays"]:
        if x["a"] in N: x["n"]=N[x["a"]]["nom"];x["h"]=N[x["a"]].get("population",0)
    json.dump(F,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"));print(d,len(N),"communes")
