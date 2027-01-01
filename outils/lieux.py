"""Lieux des cartes. Transforme LIEUX (edition.py) en codes de pays, de communes et coordonnées, et signale les erreurs.
LIEUX["thème"] = dict(pays=["Ukraine","Russie"], villes=["Kharkiv", ["Gurez",34.63,74.83]])      carte du monde
LIEUX["thème"] = dict(communes=["Blagnac"])  ou  dict(quartier=["Reynerie",43.571,1.402])         onglet local"""
import json,os,re,unicodedata
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
def net(s): return re.sub(r"[^a-z]","","".join(c for c in unicodedata.normalize("NFD",s.lower().replace("œ","oe")) if not unicodedata.combining(c)))
def charge(p):
    try: return json.load(open(os.path.join(R,p),encoding="utf-8"))
    except (OSError,ValueError): return None
MONDE=charge("monde.json");VILLES=charge("outils/villes.json");PAYS={net(x["n"]):x for x in MONDE["pays"]}
def anneaux(F,x):
    sx,sy=F["t"]["scale"];tx,ty=F["t"]["translate"]
    for poly in x["p"]:
        for r in poly:
            L=[]
            for i in r:
                a=F["arcs"][i if i>=0 else ~i];P=[];u=v=0
                for dx,dy in a: u+=dx;v+=dy;P.append((u*sx+tx,v*sy+ty))
                L+=P if i>=0 else P[::-1]
            yield L
def dedans(F,x,lat,lon,marge=0):
    """Le point est dans le tracé, ou à moins de « marge » degrés d'un de ses sommets (côtes simplifiées)."""
    d=False
    for L in anneaux(F,x):
        for (a,b),(c,e) in zip(L,L[1:]+L[:1]):
            if (b>lat)!=(e>lat) and lon<(c-a)*(lat-b)/(e-b)+a: d=not d
            if marge and abs(a-lon)<marge and abs(b-lat)<marge: return True
    return d
def resout(lieu,onglet,dep,ville):
    """Renvoie (carte pour l'application, liste d'erreurs)."""
    P=[]
    if set(lieu)-{"pays","villes","communes","quartier"}: P.append("clés permises : pays, villes, communes, quartier")
    if lieu.get("communes") or lieu.get("quartier"):
        F=charge(f"cartes/{dep}.json")
        if not F: return None,[]  # fond de ce département pas encore prêt : pas de carte
        N={}
        for x in F["pays"]: N.setdefault(net(x["n"]),x);N.setdefault("l"+net(x["n"]),x);N.setdefault("les"+net(x["n"]),x);N.setdefault("le"+net(x["n"]),x);N.setdefault("la"+net(x["n"]),x)
        C=[]
        for n in lieu.get("communes",[]):
            if net(n) in N: C.append([N[net(n)]["a"],n])
            elif len(d:={x["a"] for k,x in N.items() if k.startswith(net(n))})==1: C.append([d.pop(),n])  # commune fusionnée, nom allongé
            else: P.append(f"commune inconnue dans le département {dep} : {n}")
        q=lieu.get("quartier")
        if q:
            x=N.get(net(ville))
            if len(q)!=3: P.append("quartier : [nom, latitude, longitude]")
            elif not x or not dedans(F,x,q[1],q[2]): P.append(f"{q[0]} : ces coordonnées ne sont pas à {ville}")
        return dict(d=dep,c=C,**({"q":q} if q else {})),P
    L=[]
    for n in lieu.get("pays") or (["France"] if onglet!="I" else []):
        x=PAYS.get(net(n))
        if x: L.append(x)
        else: P.append(f"pays inconnu : {n}")
    V=[]
    for v in lieu.get("villes",[]):
        if isinstance(v,str):
            x=next((z for z in VILLES if z[1] in[p["a"] for p in L] and net(v) in(net(z[0]),net(z[-1]) if len(z)>4 else "")),None)
            if x: V.append([v,x[2],x[3]])
            else: P.append(f"ville inconnue dans ce pays, donner [nom, latitude, longitude] : {v}")
        elif len(v)!=3 or not any(dedans(MONDE,p,v[1],v[2],.15) for p in L): P.append(f"{v[0]} : ces coordonnées ne sont pas dans {', '.join(p['n'] for p in L)}")
        else: V.append(v)
    if not L: P.append("au moins un pays")
    return dict(p=[x["a"] for x in L],**({"v":V} if V else {})),P
def carte(lieu,onglet,dep,ville):
    c,P=resout(lieu,onglet,dep,ville) if lieu else (None,[])
    return None if P else c
