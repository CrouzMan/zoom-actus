"""Enregistre dans suivis.json les sujets que le lecteur veut suivre (envoyés par l'application, variable SUJETS).
Seuls des noms de thèmes déjà parus sont acceptés : aucun texte libre n'entre dans le dépôt."""
import json,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
FILS=json.load(open(os.path.join(R,"collecte","fils.json"),encoding="utf-8"))
try: L=json.loads(os.environ.get("SUJETS",""));assert isinstance(L,list)
except (ValueError,AssertionError): sys.exit("Liste illisible")
S=[]
for x in L:
    if isinstance(x,str) and x in FILS and x not in S: S.append(x)
    else: print("Ignoré : nom inconnu ou en double")
S=S[:5]
json.dump(dict(sujets=S),open(os.path.join(R,"suivis.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(S),"sujets suivis")
