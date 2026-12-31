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
    if len(e)!=9: P.append(f"{e[1]} : 9 champs attendus");continue
    o,nom,titre,res,pts,dec,req,neuf,quoi=e;t=" ".join([nom,titre,res,*pts,quoi])
    def x(c,m):
        if c: P.append(f"{nom} : {m}")
    x(len(nom)>26,"nom trop long (26 caractères)");x(not 25<=len(titre)<=95,f"titre de {len(titre)} caractères (25 à 95)")
    x(not 110<=len(res)<=360,f"résumé de {len(res)} caractères (110 à 360)");x(len(pts)>3,"3 points au plus");x(any(len(p)>125 for p in pts),"point de plus de 125 caractères")
    x("\u2014" in t or "\u2013" in t,"tiret long interdit");x(t.count("**")%2,"gras mal fermé");x("**" not in res,"aucun passage en gras dans le résumé")
    x(re.search(r"<|&#|&amp;",t),"balise ou code HTML");x(dec not in scenes,f"décor inconnu {dec}");x(neuf not in(0,1),"nouveau doit valoir 0 ou 1");x(nom not in PHOTO,"absent de PHOTO")
    x(quoi and not 25<=len(quoi)<=140,f"« quoi de neuf » de {len(quoi)} caractères (25 à 140, ou vide)");x(quoi==titre,"« quoi de neuf » répète l'information principale")
    if nom in PHOTO:
        try: re.compile(PHOTO[nom][0])
        except re.error as z: x(1,f"motif PHOTO invalide : {z}")
# Dossiers des sujets suivis
lit=lambda f:json.load(open(os.path.join(R,f),encoding="utf-8"))
S=lit("suivis.json")["sujets"];DO=lit("outils/dossiers.json")
for k in S:
    if k not in DO: P.append(f"dossier manquant : {k}")
for k,d in DO.items():
    def y(c,m):
        if c: P.append(f"dossier {k} : {m}")
    if k not in S: P.append(f"dossier {k} : sujet qui n'est plus suivi, à retirer");continue
    abs_=[x for x in("onglet","titre","resume","decor","maj","motif","requete","faits","angles","suite","voisins") if x not in d]
    if abs_: P.append(f"dossier {k} : champs manquants {abs_}");continue
    t=json.dumps(d,ensure_ascii=False)
    y("\u2014" in t or "\u2013" in t,"tiret long interdit");y(re.search(r"<[a-z/]|&#|&amp;",t),"balise ou code HTML");y(d["onglet"] not in("I","F","T"),"onglet inconnu");y(d["decor"] not in scenes,"décor inconnu")
    y(d["maj"]!=DATE,"maj doit valoir DATE");y(not 25<=len(d["titre"])<=95,"titre de 25 à 95 caractères");y(not 110<=len(d["resume"])<=420,"résumé de 110 à 420 caractères")
    y(not 1<=len(d["faits"])<=10,"1 à 10 faits");y(any(not re.fullmatch(r"20\d\d-\d\d-\d\d",a) or not 20<=len(b)<=160 for a,b in d["faits"]),"fait mal formé : [\"AAAA-MM-JJ\", texte de 20 à 160 caractères]");y([a for a,_ in d["faits"]]!=sorted(a for a,_ in d["faits"]),"faits à ranger du plus ancien au plus récent")
    y(not 2<=len(d["angles"])<=4,"2 à 4 angles");y(any(set(a)!={"nom","texte","source"} or len(a["nom"])>40 or not 80<=len(a["texte"])<=380 for a in d["angles"]),"angle mal formé : nom (40), texte (80 à 380), source")
    y(len(d["suite"])>3 or any(len(z)>140 for z in d["suite"]),"suite : 3 points de 140 caractères au plus")
    y(not 1<=len(d["voisins"])<=3 or any(set(v)!={"nom","texte","motif","requete"} or len(v["nom"])>40 or not 40<=len(v["texte"])<=200 for v in d["voisins"]),"1 à 3 voisins : nom (40), texte (40 à 200), motif, requete")
    for m in[d["motif"],*(v["motif"] for v in d["voisins"])]:
        try: re.compile(m)
        except re.error as z: y(1,f"motif invalide : {z}")
s=open(os.path.join(R,"data.js"),encoding="utf-8").read();D=json.loads(s[s.index("{"):s.rindex("}")+1])
if D["at"]!=DATE: P.append("data.js n'est pas à jour : relancer outils/construire.py")
for h in(h for t in D["tabs"] for h in t["themes"]):
    if not h["arts"]: P.append(f"{h['label']} : aucun article, revoir la requête ou le motif PHOTO")
for k in S:
    if k in DO and not D.get("dossiers",{}).get(k,{}).get("arts"): P.append(f"dossier {k} : aucun article, revoir motif ou requete")
print("\n".join(P) if P else f"Édition valide : {len(E)} thèmes");sys.exit(bool(P))
