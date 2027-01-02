"""Carte de pluie détaillée autour de la ville : prévisions AROME HD (Météo-France, maille d'environ 1,5 km) publiées par Open-Meteo (CC BY 4.0).
Un quart d'heure entre deux images : calculées telles quelles pour les 6 premières heures, puis déduites des images horaires en suivant le déplacement des pluies.
Écrit dans le dossier donné region.json (cadre, fond, villes), les planches region-<heure>-0.webp, -1.webp... (rouge : pluie, vert : neige)
et region-<heure>-v.webp pour le vent, une image par heure (rouge et vert : direction et force, bleu : rafales)."""
import json,sys,os,math,datetime,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np,cv2
from omfiles import OmFileReader
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ville,lieux
from pluie import Distant,merc
S3="https://openmeteo.s3.amazonaws.com/data_spatial/meteofrance_arome_france_hd"
L,H=420,460;DUREE=24;COL,LIG=5,5       # 1 pixel = 0,01 degré ; une planche = 25 images
SEUIL,MAXI,NIV=.05,60,42               # échelle logarithmique, en mm/h
UTC=datetime.timezone.utc;ICI=os.path.dirname(os.path.abspath(__file__))
def cadre(lat,lon):
    O=round(lon-L*.005,2);m=merc(lat);return O,m-H*.005,m+H*.005   # ouest, et bas et haut en Mercator
def latitude(m): return math.degrees(2*math.atan(math.exp(math.radians(m)))-math.pi/2)
def info(s):
    with urllib.request.urlopen(S3+s+"/latest.json",timeout=20) as r: j=json.load(r)
    return datetime.datetime.fromisoformat(j["reference_time"].replace("Z","+00:00")),[datetime.datetime.fromisoformat(t.replace("Z","+00:00")) for t in j["valid_times"]]
def lit(s,run,t,C,noms):
    """Extrait le cadre, aux latitudes de la projection."""
    O,b,h=C;y=np.array([latitude(h-(i+.5)*.01) for i in range(H)]);li=(y-37.5)*100;a=np.floor(li).astype(int);u=(li-a)[:,None].astype("float32")
    x0=round((O+12)*100);y0,y1=int(a.min()),int(a.max())+2
    with OmFileReader.from_fsspec(Distant(),S3+s+run.strftime("/%Y/%m/%d/%H%MZ/")+t.strftime("%Y-%m-%dT%H%M.om")) as r:
        G=[np.nan_to_num(r.get_child_by_name(n)[y0:y1,x0:x0+L]).astype("float32") for n in noms]
    return [g[a-y0]*(1-u)+g[a-y0+1]*u for g in G]
def niveau(p): return np.clip(np.log(np.maximum(p,1e-6)/SEUIL)/math.log(MAXI/SEUIL),0,1)
def entre(A,B,f,flux):
    """Image intermédiaire : chaque averse avance le long de son trajet."""
    y,x=np.mgrid[0:H,0:L].astype("float32");g=lambda I,k:cv2.remap(I,x+flux[...,0]*k,y+flux[...,1]*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return g(A,-f)*(1-f)+g(B,1-f)*f
def trajet(A,B):
    a,b=[cv2.GaussianBlur((niveau(I)*255).astype("uint8"),(0,0),3) for I in(A,B)]
    return cv2.GaussianBlur(cv2.calcOpticalFlowFarneback(a,b,None,.5,5,45,4,7,1.5,0),(0,0),9)
def images(C,maint):
    rq,Tq=info("_15min");rh,Th=info("");q=datetime.timedelta(minutes=15);h=datetime.timedelta(hours=1)
    maint=maint.replace(second=0,microsecond=0);deb=maint-datetime.timedelta(minutes=maint.minute%15);fin=deb+DUREE*h;T=[deb+i*q for i in range(DUREE*4+1)]
    Tq=[t for t in Tq if deb-q<=t<=fin and t>rq];Th=[t for t in Th if t>rh and deb-h<=t<=fin+2*h and(not Tq or t>=Tq[-1]-h)]
    with ThreadPoolExecutor(8) as ex:
        Q=list(ex.map(lambda t:lit("_15min",rq,t,C,["precipitation","snowfall_water_equivalent"]),Tq));K=list(ex.map(lambda t:lit("",rh,t,C,["precipitation","temperature_2m"]),Th))
    # les cumuls portent sur la période écoulée : on les place en son milieu
    Q=[(cv2.GaussianBlur(p,(0,0),1),n) for p,n in Q]   # le cumul d'un quart d'heure est arrondi à 0,1 mm : on adoucit les marches
    Dq={t:(p*4,(n>p*.5).astype("float32")) for t,(p,n) in zip(Tq,Q)};Dh=[(t-h/2,p,(c<.8).astype("float32")) for t,(p,c) in zip(Th,K)];F=[trajet(a[1],b[1]) for a,b in zip(Dh,Dh[1:])]
    def horaire(t):
        for (a,b),f in zip(zip(Dh,Dh[1:]),F):
            if a[0]<=t<=b[0]:
                k=(t-a[0])/(b[0]-a[0]);return entre(a[1],b[1],k,f),a[2]*(1-k)+b[2]*k
    R=[]
    for t in T:
        d=Dq.get(t);z=horaire(t)
        if d and z:   # passage en douceur d'une prévision à l'autre
            k=min(1,(Tq[-1]-t)/h);d=(d[0]*k+z[0]*(1-k),d[1]*k+z[1]*(1-k))
        d=d or z
        if not d: break
        R.append((t,d))
    return R,rq,rh
def vent(C,deb):
    """Vent à 10 m et rafales, en km/h par pas de 1 (direction) ou 2 (rafales), un point sur deux."""
    rh,Th=info("");h=datetime.timedelta(hours=1);deb=deb.replace(minute=0);T=[t for t in Th if deb<=t<=deb+(DUREE+1)*h and t>rh]
    with ThreadPoolExecutor(8) as ex: K=list(ex.map(lambda t:lit("",rh,t,C,["wind_u_component_10m","wind_v_component_10m","wind_gusts_10m"]),T))
    l,m=L//2,H//2;c=6;P=np.zeros((m*LIG,l*c,3),"uint8")
    for i,(u,v,g) in enumerate(K[:c*LIG]):
        y,x=i//c*m,i%c*l;u,v,g=[cv2.resize(z*3.6,(l,m),interpolation=cv2.INTER_AREA) for z in(u,v,g)]
        P[y:y+m,x:x+l]=np.dstack([np.clip(np.round(u)+128,0,255),np.clip(np.round(v)+128,0,255),np.clip(np.round(g/2)*2,0,254)]).astype("uint8")
    return P,dict(debut=int(T[0].timestamp()),pas=3600,n=min(len(K),c*LIG),l=l,h=m,col=c,lig=LIG,run=int(rh.timestamp()))
def fond(C,nom):
    O,b,h=C;P=lambda lo,la:((lo-O)*100,(h-merc(la))*100);j=json.load(open(os.path.join(ICI,"france.json")));D={}
    def trace(Z,ferme):
        s=""
        for l in Z:
            p=[P(*q) for q in l if -60<q[1]<75]
            if len(p)<2 or max(x for x,y in p)<-5 or min(x for x,y in p)>L+5 or max(y for x,y in p)<-5 or min(y for x,y in p)>H+5: continue
            e=[p[0]]
            for q in p[1:]:
                if abs(q[0]-e[-1][0])+abs(q[1]-e[-1][1])>1.2: e.append(q)
            # hors du cadre, quelques points suffisent
            if ferme: s+="M"+"L".join(f"{min(max(x,-400),L+400):.0f} {min(max(y,-400),H+400):.0f}" if not(-20<x<L+20 and -20<y<H+20) else f"{x:.1f} {y:.1f}" for x,y in e)+"Z"
            else:
                leve=True
                for x,y in e:
                    if -20<x<L+20 and -20<y<H+20: s+=("M" if leve else "L")+f"{x:.1f} {y:.1f}";leve=False
                    else: leve=True
        return s
    M=[l for p in lieux.MONDE["pays"] for l in lieux.anneaux(lieux.MONDE,p)];D=dict(terre=trace(M,1),dep=trace(j["dep"],1),riv=trace(j["riv"],0))
    # villes : les plus grandes d'abord, sans chevauchement
    c=P(ville.V["lon"],ville.V["lat"]);B=[(c[0]-10,c[1]-14,c[0]+len(nom)*9+14,c[1]+14),(0,0,225,48),(0,H-54,150,H),(L-130,H-60,L,H)];N=[];vu=[c]
    for v in j["villes"]+[[v[0],v[2],v[3]] for v in lieux.VILLES if v[1]!="FRA" and -10<v[3]<15 and 35<v[2]<56]:
        x,y=P(v[2],v[1]);w=len(v[0])*6.8+9
        # une banlieue s'efface devant sa grande ville, même hors du cadre
        pres=any(abs(x-a)+abs(y-b)<26 for a,b in vu);vu.append((x,y))
        if pres: continue
        if not(8<x<L-8 and 12<y<H-34) or v[0]==nom: continue
        for g in(0,1):   # nom à droite du point, sinon à gauche
            r=(x-w if g else x-5,y-9,x+5 if g else x+w,y+9)
            if r[0]>2 and r[2]<L-2 and not any(r[0]<q[2] and r[2]>q[0] and r[1]<q[3] and r[3]>q[1] for q in B): break
        else: continue
        B.append(r);N.append([v[0],round(x,1),round(y,1),int(g)])
        if len(N)>=24: break
    return dict(D,villes=N)
if __name__=="__main__":
    out=sys.argv[1];V=ville.V;C=cadre(V["lat"],V["lon"]);R,rq,rh=images(C,datetime.datetime.now(UTC));G=COL*LIG;os.makedirs(out,exist_ok=True)
    if len(R)<12: sys.exit("pas assez d'images")
    for k in range(0,len(R),G):
        P=np.zeros((H*LIG,L*COL,3),"uint8")
        for i,(t,(p,n)) in enumerate(R[k:k+G]):
            y,x=i//COL*H,i%COL*L;z=np.round(niveau(p)*NIV);P[y:y+H,x:x+L,0]=z*6;P[y:y+H,x:x+L,1]=np.where((n>.5)&(z>0),255,0)
        Image.fromarray(P).save(os.path.join(out,f"region-{int(R[0][0].timestamp())}-{k//G}.webp"),lossless=True,quality=90,method=5)
    O,b,h=C;dv=None
    for _ in range(2):   # second essai si le vent ne vient pas du premier coup
      try:
        P,v=vent(C,R[0][0]);Image.fromarray(P).save(os.path.join(out,f"region-{int(R[0][0].timestamp())}-v.webp"),lossless=True,quality=90,method=5);dv=v;break
      except Exception as e: print("Vent indisponible :",e)
    json.dump(dict(vent=dv,debut=int(R[0][0].timestamp()),pas=900,n=len(R),l=L,h=H,col=COL,lig=LIG,ouest=O,haut=round(h,4),seuil=SEUIL,maxi=MAXI,pas6=6*NIV,run=int(rq.timestamp()),run2=int(rh.timestamp()),ville=V["nom"],**fond(C,V["nom"])),open(os.path.join(out,"region.json"),"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
    print(len(R),"images",[os.path.getsize(os.path.join(out,f))//1024 for f in sorted(os.listdir(out)) if f.startswith("region")],"Ko")
