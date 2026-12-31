"""Mémoire des sujets : collecte/fils.json garde, pour chaque thème, son information principale à chaque édition
et ce qu'elle apportait de neuf. Sert à « Depuis ta dernière lecture » et au fil des jours précédents."""
import datetime,json,os,re,unicodedata
from zoneinfo import ZoneInfo
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","collecte","fils.json");JOURS=30
def lire():
    try: return json.load(open(P,encoding="utf-8"))
    except (OSError,ValueError): return {}
def ajoute(F,E,date):
    """Une ligne par édition : [heure, information principale, nouveauté ou ""]. Relancer sur la même édition ne change rien."""
    for e in E:
        L=[x for x in F.get(e[1],[]) if x[0]<date and x[0]>date-JOURS*86400]
        q=e[8] if len(e)>8 else None
        # sujet qui débute, ou édition sans champ « neuf » : c'est l'information principale qui fait foi
        n=e[2] if not L else q if q is not None else e[2] if e[2]!=L[-1][1] else ""
        # même édition reconstruite avec une heure un peu différente : une seule ligne
        L=[x for x in L if not(n and x[2]==n and date-x[0]<7200)]
        F[e[1]]=L+[[date,e[2],n]]
    return {k:L for k,L in F.items() if L[-1][0]>date-JOURS*86400}
def ecrire(F): json.dump(F,open(P,"w",encoding="utf-8"),ensure_ascii=False,indent=0)
VIDES=set("les des une aux dans par pour sur avec son ses leur leurs que qui est sont ete selon apres avant plus cette ces".split())
def mots(s):
    s=unicodedata.normalize("NFD",re.sub(r"(?<=\d)\s(?=\d{3})","",s)).encode("ascii","ignore").decode().lower()
    M=re.findall(r"[a-z0-9]+",s);return {m[:5] for m in M if len(m)>2 and m not in VIDES and not m.isdigit()},{m for m in M if m.isdigit()}
def pareil(a,b):
    """Même information, à une reformulation près. Deux chiffres différents font deux informations."""
    if a==b: return True
    (A,x),(B,y)=mots(a),mots(b)
    if x!=y: return False
    n=min(len(A),len(B));return n>3 and len(A&B)>=n-(n>5)
def uniques(L):
    """Garde la première de deux lignes identiques ou presque."""
    r=[]
    for x in L:
        if not any(pareil(x[1],y[1]) for y in r): r.append(x)
    return r
jour=lambda t:datetime.datetime.fromtimestamp(t,ZoneInfo("Europe/Paris")).date()
def pour(F,nom,date):
    """Ce que l'application reçoit : nouveautés des 5 derniers jours, et une ligne par jour précédent."""
    L=[x for x in F.get(nom,[]) if x[0]<=date];j={}
    for t,lead,_ in L:
        if jour(t)<jour(date): j[jour(t)]=[t,lead]
    # le titre du jour n'est pas répété dans les jours précédents
    fil=[x for x in uniques(j.values()) if not pareil(x[1],L[-1][1])]
    return dict(neuf=uniques([t,n] for t,_,n in L if n and t>date-5*86400)[-6:],fil=fil[-6:])
