"""Mémoire des sujets : collecte/fils.json garde, pour chaque thème, son information principale à chaque édition
et ce qu'elle apportait de neuf. Sert à « Depuis ta dernière lecture » et au fil des jours précédents."""
import datetime,json,os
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
jour=lambda t:datetime.datetime.fromtimestamp(t,ZoneInfo("Europe/Paris")).date()
def pour(F,nom,date):
    """Ce que l'application reçoit : nouveautés des 5 derniers jours, et une ligne par jour précédent."""
    L=[x for x in F.get(nom,[]) if x[0]<=date];j={}
    for t,lead,_ in L:
        if jour(t)<jour(date): j[jour(t)]=[t,lead]
    fil=[]
    for x in j.values():
        if not fil or fil[-1][1]!=x[1]: fil.append(x)
    return dict(neuf=[[t,n] for t,_,n in L if n and t>date-5*86400][-6:],fil=fil[-6:])
