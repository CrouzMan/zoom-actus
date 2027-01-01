"""Résumé lisible de la collecte pour préparer une édition : sujets regroupés, les plus repris d'abord.
Usage : python3 outils/apercu.py I|F|T [nombre de sujets]
        python3 outils/apercu.py cherche "mot|autre mot"   (chapôs complets, pour vérifier un fait)"""
import json,os,re,sys,time,unicodedata
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
C=json.load(open(os.path.join(R,"collecte","articles.json"),encoding="utf-8"))["articles"]
VIDE=set("avec pour dans plus sans cette leur leurs etre fait faire apres avant entre contre selon comme mais tout tous toute deux trois quand sont ont ete elle elles nous vous qui que quoi dont ses son sur les des une aux par pas est sous depuis encore direct video france francais".split())
def mots(t):
    t=unicodedata.normalize("NFD",t.lower());t="".join(c for c in t if not unicodedata.combining(c))
    return {m[:7] for m in re.findall(r"[a-z0-9]+",t) if len(m)>3 and m not in VIDE}
if sys.argv[1]=="cherche":
    for c in sorted(C,key=lambda c:-c["date"]):
        t=c["titre"]+" "+(c.get("desc") or "")
        if re.search(sys.argv[2],t,re.I): print(f"- {(time.time()-c['date'])/3600:.0f} h | {c['media']} | {c['titre']} :: {c.get('desc') or ''}\n")
    sys.exit()
z=sys.argv[1];n=int(sys.argv[2]) if len(sys.argv)>2 else 45;now=time.time()
A=sorted((c for c in C if (c["zone"] in (z,"" if z!="T" else z) or z=="T" and c.get("local")) and now-c["date"]<(3 if z=="T" else 1.5)*86400),key=lambda c:-c["date"]);G=[]
for c in A:
    m=mots(c["titre"]);b=max(G,key=lambda g:max(len(m&k) for k in g["m"]),default=None)
    if b and max(len(m&k) for k in b["m"])>=3: b["a"].append(c);b["m"].append(m)
    else: G.append(dict(a=[c],m=[m]))
G.sort(key=lambda g:-len({c["media"] for c in g["a"]}))
if z=="T":
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import ville
    print("Ville :",ville.V["nom"],"|",ville.V["departement"],"|",ville.V["region"])
print(len(A),"articles,",len(G),"sujets")
for g in G[:n]:
    print(f"\n[{len({c['media'] for c in g['a']})} médias]");vus=set()
    for c in g["a"]:
        if c["media"] in vus: continue
        vus.add(c["media"])
        print(f"- {(now-c['date'])/3600:.0f} h | {c['media']} | {c['titre'][:150]}"+(f" :: {c['desc'][:230]}" if c.get("desc") and len(vus)<4 else ""))
        if len(vus)==6: break
