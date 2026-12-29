"""Carte animée des précipitations : prévisions ARPEGE Europe (Météo-France) publiées par Open-Meteo (CC BY 4.0).
Écrit pluie.png (une image par heure, empilées) et pluie.json dans le dossier donné."""
import json,sys,os,math,datetime,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from omfiles import OmFileReader
from PIL import Image
BASE="https://openmeteo.s3.amazonaws.com/data_spatial/meteofrance_arpege_europe/"
O,E,S,N=-13.0,20.0,33.5,54.5;L=360;HEURES=32   # cadre de la carte (degrés), largeur en pixels
merc=lambda f:math.degrees(math.log(math.tan(math.pi/4+math.radians(f)/2)))
H=round(L*(merc(N)-merc(S))/(E-O))
class Distant:
    """Lecture par blocs de 512 Ko : seule la pluie est téléchargée, pas le fichier entier (19 Mo)."""
    B=1<<19
    def __init__(self): self.c={};self.t=None
    def size(self,path):
        if self.t is None:
            with urllib.request.urlopen(urllib.request.Request(path,method="HEAD"),timeout=20) as r: self.t=int(r.headers["Content-Length"])
        return self.t
    def bloc(self,path,i):
        if i not in self.c:
            with urllib.request.urlopen(urllib.request.Request(path,headers={"Range":f"bytes={i*self.B}-{(i+1)*self.B-1}"}),timeout=20) as r: self.c[i]=r.read()
        return self.c[i]
    def cat_file(self,path,start=None,end=None,**k):
        a=start or 0;z=min(self.size(path) if end is None else end,self.size(path))
        d=b"".join(self.bloc(path,i) for i in range(a//self.B,(z-1)//self.B+1));o=a//self.B*self.B
        return d[a-o:z-o]
    _cat_file=cat_file
if __name__=="__main__":
    out=sys.argv[1];j=json.load(urllib.request.urlopen(BASE+"latest.json",timeout=20))
    run=datetime.datetime.fromisoformat(j["reference_time"].replace("Z","+00:00"))
    h0=datetime.datetime.now(datetime.timezone.utc).replace(minute=0,second=0,microsecond=0)
    dispo=set(j["valid_times"]);T=[h0+datetime.timedelta(hours=i) for i in range(HEURES)]
    T=[t for t in T if t.strftime("%Y-%m-%dT%H:%MZ") in dispo]
    # grille d'origine : 0,1 degré, latitudes 20 à 72, longitudes -32 à 42
    y=np.array([math.degrees(2*math.atan(math.exp(math.radians(merc(N)-(merc(N)-merc(S))*(i+.5)/H)))-math.pi/2) for i in range(H)])
    li=(y-20)*10;co=(O+(E-O)*(np.arange(L)+.5)/L+32)*10
    a,b=np.floor(li).astype(int),np.floor(co).astype(int);u,v=(li-a)[:,None],(co-b)[None,:]
    def image(t):
        with OmFileReader.from_fsspec(Distant(),BASE+run.strftime("%Y/%m/%d/%H%MZ/")+t.strftime("%Y-%m-%dT%H%M.om")) as r:
            g=np.nan_to_num(r.get_child_by_name("precipitation")[:])
        p=g[np.ix_(a,b)]*(1-u)*(1-v)+g[np.ix_(a+1,b)]*u*(1-v)+g[np.ix_(a,b+1)]*(1-u)*v+g[np.ix_(a+1,b+1)]*u*v
        # échelle logarithmique : 0,05 mm/h est invisible, 20 mm/h sature
        z=np.clip(np.log(np.maximum(p,1e-6)/.05)/math.log(400),0,1)
        return (np.round(z*32)*7.9).astype("uint8")
    with ThreadPoolExecutor(6) as ex: F=list(ex.map(image,T))
    Image.fromarray(np.vstack(F),"L").save(os.path.join(out,"pluie.png"),optimize=True)
    json.dump(dict(debut=int(T[0].timestamp()),n=len(F),l=L,h=H,run=int(run.timestamp())),open(os.path.join(out,"pluie.json"),"w"))
    print(len(F),"heures",L,H,os.path.getsize(os.path.join(out,"pluie.png"))//1024,"Ko")
