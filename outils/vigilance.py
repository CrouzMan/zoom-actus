"""Vigilance Météo-France pour toute la métropole, relayée par MeteoAlarm (service européen officiel).
Écrit vigilance.json dans le dossier donné. En cas d'échec, rien n'est écrit : l'application dit alors que l'information manque."""
import datetime,json,os,sys,time,urllib.request
import xml.etree.ElementTree as ET
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ville import V as VILLE,lettres
A="{http://www.w3.org/2005/Atom}";K="{urn:oasis:names:tc:emergency:cap:1.2}"
COULEUR={"yellow":2,"orange":3,"red":4}
NOMS=[("wind","Vent violent"),("snow","Neige ou verglas"),("ice","Neige ou verglas"),("thunder","Orages"),("fog","Brouillard"),("high-temp","Canicule"),("high temp","Canicule"),("heat","Canicule"),("low-temp","Grand froid"),("low temp","Grand froid"),("cold","Grand froid"),("coastal","Vagues et submersion"),("fire","Feux de forêt"),("avalanche","Avalanches"),("rain-flood","Pluie et inondation"),("rain","Pluie et inondation"),("flood","Crues")]
sec=lambda s:int(datetime.datetime.fromisoformat(s.replace("Z","+00:00")).timestamp())
def lire(x,now=None):
    """Un jeu d'alertes par département ; la clé est son nom en lettres simples (« hautegaronne »)."""
    now=now or time.time();r=ET.fromstring(x);Z={}
    if now-sec(r.findtext(A+"updated"))>12*3600: raise ValueError("flux périmé")
    for e in r.iter(A+"entry"):
        g=lambda k:(e.findtext(K+k) or "").strip()
        z=lettres(g("areaDesc"))
        if not z: continue
        V=Z.setdefault(z,{})
        t=(e.findtext(A+"title") or "").lower();c=COULEUR.get(t.split(" ")[0]);s=t+" "+g("event").lower()
        if not c or g("message_type")=="Cancel" or g("status")!="Actual" or sec(g("expires"))<=now: continue
        p=next((n for m,n in NOMS if m in s),"Phénomène météo");de,a=sec(g("onset") or g("effective")),sec(g("expires"));k=(p,de//864e2)
        # même phénomène le même jour : le bulletin le plus récent l'emporte
        if k not in V or sec(g("sent"))>V[k][0]: V[k]=(sec(g("sent")),dict(c=c,p=p,de=de,a=a))
    return {z:sorted((v for _,v in V.values()),key=lambda v:(-v["c"],v["de"])) for z,V in Z.items()}
if __name__=="__main__":
    q=urllib.request.Request("https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-france",headers={"User-Agent":"ZoomActus/1.0 (lecteur RSS personnel)"})
    with urllib.request.urlopen(q,timeout=25) as f: Z=lire(f.read(20_000_000))
    json.dump(dict(le=int(time.time()),alertes=Z.get(lettres(VILLE["departement"]),[]),zones=Z),open(os.path.join(sys.argv[1],"vigilance.json"),"w",encoding="utf-8"),ensure_ascii=False);print(len(Z),"départements,",sum(map(len,Z.values())),"alertes")
