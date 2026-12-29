"""Contrôle une édition avant publication. Sort en erreur au premier lot de problèmes."""
import json,os,re,sys,time
O=os.path.dirname(os.path.abspath(__file__));R=os.path.join(O,"..");sys.path.insert(0,O)
from edition import E,DATE,PHOTO
P=[];scenes=set(re.findall(r"(\w+):",open(os.path.join(R,"scenes.js"),encoding="utf-8").read()))
if not 0<=time.time()-DATE<5400: P.append("DATE doit être l'heure actuelle (secondes Unix)")
for o,a,b in(("I",12,15),("F",12,15),("T",6,15)):
    n=sum(e[0]==o for e in E)
    if not a<=n<=b: P.append(f"onglet {o} : {n} thèmes, attendu {a} à {b}")
if len({e[1] for e in E})<len(E): P.append("deux thèmes portent le même nom")
for e in E:
    if len(e)!=8: P.append(f"{e[1]} : 8 champs attendus");continue
    o,nom,titre,res,pts,dec,req,neuf=e;t=" ".join([nom,titre,res,*pts])
    def x(c,m):
        if c: P.append(f"{nom} : {m}")
    x(len(nom)>26,"nom trop long (26 caractères)");x(not 25<=len(titre)<=95,f"titre de {len(titre)} caractères (25 à 95)")
    x(not 110<=len(res)<=360,f"résumé de {len(res)} caractères (110 à 360)");x(len(pts)>3,"3 points au plus");x(any(len(p)>125 for p in pts),"point de plus de 125 caractères")
    x("\u2014" in t or "\u2013" in t,"tiret long interdit");x(t.count("**")%2,"gras mal fermé");x("**" not in res,"aucun passage en gras dans le résumé")
    x(re.search(r"<|&#|&amp;",t),"balise ou code HTML");x(dec not in scenes,f"décor inconnu {dec}");x(neuf not in(0,1),"nouveau doit valoir 0 ou 1");x(nom not in PHOTO,"absent de PHOTO")
    if nom in PHOTO:
        try: re.compile(PHOTO[nom][0])
        except re.error as z: x(1,f"motif PHOTO invalide : {z}")
s=open(os.path.join(R,"data.js"),encoding="utf-8").read();D=json.loads(s[s.index("{"):s.rindex("}")+1])
if D["at"]!=DATE: P.append("data.js n'est pas à jour : relancer outils/construire.py")
for h in(h for t in D["tabs"] for h in t["themes"]):
    if not h["arts"]: P.append(f"{h['label']} : aucun article, revoir la requête ou le motif PHOTO")
print("\n".join(P) if P else f"Édition valide : {len(E)} thèmes");sys.exit(bool(P))
