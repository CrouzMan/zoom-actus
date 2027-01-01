"""Contrôle une édition avant publication. Sort en erreur au premier lot de problèmes."""
import json,os,re,sys,time
O=os.path.dirname(os.path.abspath(__file__));R=os.path.join(O,"..");sys.path.insert(0,O)
from edition import E,DATE,PHOTO
from fils import pareil
from audio import TEXTES,ID
import edition,ville
P=[];scenes=set(re.findall(r"(\w+):",open(os.path.join(R,"scenes.js"),encoding="utf-8").read()))
if not 0<=time.time()-DATE<5400: P.append("DATE doit être l'heure actuelle (secondes Unix)")
for o,a,b in(("I",12,15),("F",12,15),("T",6,15)):
    n=sum(e[0]==o for e in E)
    if not a<=n<=b: P.append(f"onglet {o} : {n} thèmes, attendu {a} à {b}")
if getattr(edition,"VILLE","")!=ville.V["nom"]: P.append(f"VILLE doit valoir {ville.V['nom']!r} (ville.json)")
if len({e[1] for e in E})<len(E): P.append("deux thèmes portent le même nom")
for e in E:
    if len(e)!=9: P.append(f"{e[1]} : 9 champs attendus");continue
    o,nom,titre,res,pts,dec,req,neuf,quoi=e;t=" ".join([nom,titre,res,*pts,quoi])
    def x(c,m):
        if c: P.append(f"{nom} : {m}")
    x(len(nom)>26,"nom trop long (26 caractères)");x(not 25<=len(titre)<=95,f"titre de {len(titre)} caractères (25 à 95)")
    x(not 140<=len(res)<=430,f"résumé de {len(res)} caractères (140 à 430)");x(len(pts)>3,"3 points au plus");x(any(len(p)>125 for p in pts),"point de plus de 125 caractères")
    x("\u2014" in t or "\u2013" in t,"tiret long interdit");x(t.count("**")%2,"gras mal fermé");x("**" not in res,"aucun passage en gras dans le résumé")
    x(re.search(r"<|&#|&amp;",t),"balise ou code HTML");x(dec not in scenes,f"décor inconnu {dec}");x(neuf not in(0,1),"nouveau doit valoir 0 ou 1");x(nom not in PHOTO,"absent de PHOTO")
    x(quoi and not 25<=len(quoi)<=140,f"« quoi de neuf » de {len(quoi)} caractères (25 à 140, ou vide)");x(quoi==titre,"« quoi de neuf » répète l'information principale")
    if nom in PHOTO:
        try: re.compile(PHOTO[nom][0])
        except re.error as z: x(1,f"motif PHOTO invalide : {z}")
# Résumé audio
t=" ".join(TEXTES);m=len(t.split())
if not 8<=len(TEXTES)<=13: P.append(f"AUDIO : {len(TEXTES)} paragraphes, attendu 8 à 13")
if not 230<=m<=330: P.append(f"AUDIO : {m} mots, attendu 230 à 330 (environ 2 minutes)")
if any(len(x.split())>55 for x in TEXTES): P.append("AUDIO : un paragraphe dépasse 55 mots")
if re.search(r"[\d*%€$°<>/()«»\u2013\u2014]",t): P.append("AUDIO : ni chiffre, ni symbole, ni guillemets, ni parenthèses, tout s'écrit en toutes lettres")
if re.search(r"kilomètres[ -]heure|\b(vingt|trente|quarante|cinquante|soixante) et (un|onze)",t): P.append("AUDIO : écrire « kilomètres à l'heure » et « trente-et-un » (traits d'union)")
# Dossiers des sujets suivis
lit=lambda f:json.load(open(os.path.join(R,f),encoding="utf-8"))
S=lit("suivis.json")["sujets"];DO=lit("outils/dossiers.json")
import lieux
LI=getattr(edition,"LIEUX",{});ON={**{k:d.get("onglet") for k,d in DO.items()},**{e[1]:e[0] for e in E}}
for k,l in LI.items():
    if k not in ON: P.append(f"LIEUX : « {k} » n'est plus un thème, à retirer");continue
    for m in lieux.resout(l,ON[k],ville.V["dep"],ville.V["nom"])[1]: P.append(f"LIEUX « {k} » : {m}")
for e in E:
    if e[0]=="I" and e[1] not in LI: P.append(f"LIEUX : il manque « {e[1]} »")
for k in S:
    if k not in DO: P.append(f"dossier manquant : {k}")
for k,d in DO.items():
    def y(c,m):
        if c: P.append(f"dossier {k} : {m}")
    if k not in S: P.append(f"dossier {k} : sujet qui n'est plus suivi, à retirer");continue
    abs_=[x for x in("onglet","titre","resume","decor","maj","motif","requete","chiffres","faits","comprendre","positions","suite","voisins") if x not in d]
    if abs_: P.append(f"dossier {k} : champs manquants {abs_}");continue
    t=json.dumps(d,ensure_ascii=False)
    y("\u2014" in t or "\u2013" in t,"tiret long interdit");y(re.search(r"<[a-z/]|&#|&amp;",t),"balise ou code HTML");y(d["onglet"] not in("I","F","T"),"onglet inconnu");y(d["decor"] not in scenes,"décor inconnu")
    y(d["maj"]!=DATE,"maj doit valoir DATE");y(not 25<=len(d["titre"])<=95,"titre de 25 à 95 caractères");y(not 110<=len(d["resume"])<=420,"résumé de 110 à 420 caractères")
    y(not 1<=len(d["faits"])<=10,"1 à 10 faits");y(any(not re.fullmatch(r"20\d\d-\d\d-\d\d",a) or not 20<=len(b)<=160 for a,b in d["faits"]),"fait mal formé : [\"AAAA-MM-JJ\", texte de 20 à 160 caractères]");y([a for a,_ in d["faits"]]!=sorted(a for a,_ in d["faits"]),"faits à ranger du plus ancien au plus récent")
    f=[b for _,b in d["faits"]];y(any(pareil(a,b) for i,a in enumerate(f) for b in f[:i]),"deux étapes du fil disent la même chose : garder la première")
    y("angles" in d,"« angles » n'existe plus : voir chiffres, comprendre et positions")
    y(len(d["chiffres"]) not in(0,2,3,4),"0 ou 2 à 4 chiffres clés");y(any(set(a)!={"valeur","texte","source"} or not re.search(r"\d",a["valeur"]) or len(a["valeur"])>14 or not 10<=len(a["texte"])<=80 or not a["source"] for a in d["chiffres"]),"chiffre mal formé : valeur (14, avec un nombre), texte (10 à 80), source")
    y(not 1<=len(d["comprendre"])<=3,"1 à 3 questions pour comprendre");y(any(set(a)!={"question","texte","source"} or len(a["question"])>60 or not a["question"].endswith("?") or not 60<=len(a["texte"])<=320 or not a["source"] for a in d["comprendre"]),"question mal formée : question (60, finit par ?), texte (60 à 320), source")
    y(len(d["positions"]) not in(0,2,3,4),"0 ou 2 à 4 positions");y(any(set(a)!={"nom","texte","source"} or len(a["nom"])>40 or not 30<=len(a["texte"])<=170 or not a["source"] for a in d["positions"]),"position mal formée : nom (40), texte (30 à 170), source")
    y(len(d["suite"])>3 or any(len(z)>140 for z in d["suite"]),"suite : 3 points de 140 caractères au plus")
    y(not 1<=len(d["voisins"])<=3 or any(set(v)!={"nom","texte","motif","requete"} or len(v["nom"])>40 or not 40<=len(v["texte"])<=200 for v in d["voisins"]),"1 à 3 voisins : nom (40), texte (40 à 200), motif, requete")
    for m in[d["motif"],*(v["motif"] for v in d["voisins"])]:
        try: re.compile(m)
        except re.error as z: y(1,f"motif invalide : {z}")
s=open(os.path.join(R,"data.js"),encoding="utf-8").read();D=json.loads(s[s.index("{"):s.rindex("}")+1])
if D["at"]!=DATE: P.append("data.js n'est pas à jour : relancer outils/construire.py")
if D.get("audio",{}).get("id")!=ID: P.append("AUDIO modifié : relancer outils/construire.py")
for h in(h for t in D["tabs"] for h in t["themes"]):
    if not h["arts"]: P.append(f"{h['label']} : aucun article, revoir la requête ou le motif PHOTO")
for k in S:
    if k in DO and not D.get("dossiers",{}).get(k,{}).get("arts"): P.append(f"dossier {k} : aucun article, revoir motif ou requete")
print("\n".join(P) if P else f"Édition valide : {len(E)} thèmes");sys.exit(bool(P))
