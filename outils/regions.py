"""Quotidien de référence de chaque département, et sa une pour l'onglet local.
Écrit <dossier>/<département>.json : les principaux titres du journal, pour les lecteurs dont la ville n'est pas celle de l'édition."""
import json,os,re,sys,time,urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
# nom, site, flux (aucun : recherche Google Actualités), départements
import re as _r
J=[
("La Dépêche","ladepeche.fr",["https://www.ladepeche.fr/rss.xml"],"31 32 81 82 46 09 65"),
("Midi Libre","midilibre.fr",["https://www.midilibre.fr/rss.xml"],"34 30 48 12"),
("L'Indépendant","lindependant.fr",["https://www.lindependant.fr/rss.xml"],"66 11"),
("Sud Ouest","sudouest.fr",["https://www.sudouest.fr/rss.xml"],"33 40 64 47 24 17"),
("Charente Libre","charentelibre.fr",["https://www.charentelibre.fr/rss.xml"],"16"),
("La Provence","laprovence.com",[],"13 84 04"),
("Nice-Matin","nicematin.com",["https://www.nicematin.com/rss"],"06"),
("Var-Matin","nicematin.com",["https://www.nicematin.com/rss"],"83"),
("Corse-Matin","corsematin.com",[],"2A 2B"),
("Le Dauphiné libéré","ledauphine.com",["https://www.ledauphine.com/rss"],"38 26 07 73 74 05"),
("Le Progrès","leprogres.fr",["https://www.leprogres.fr/rss"],"69 42 01 39"),
("Le Journal de Saône-et-Loire","lejsl.com",["https://www.lejsl.com/rss"],"71"),
("Le Bien public","bienpublic.com",["https://www.bienpublic.com/rss"],"21"),
("L'Est républicain","estrepublicain.fr",["https://www.estrepublicain.fr/rss"],"54 55 25 70 90"),
("Le Républicain lorrain","republicain-lorrain.fr",["https://www.republicain-lorrain.fr/rss"],"57"),
("Vosges Matin","vosgesmatin.fr",["https://www.vosgesmatin.fr/rss"],"88"),
("Dernières Nouvelles d'Alsace","dna.fr",["https://www.dna.fr/rss"],"67"),
("L'Alsace","lalsace.fr",["https://www.lalsace.fr/rss"],"68"),
("L'Union","lunion.fr",[],"51 08 02"),
("L'Est éclair","lest-eclair.fr",[],"10"),
("Le Journal de la Haute-Marne","jhm.fr",["https://jhm.fr/feed/"],"52"),
("La Voix du Nord","lavoixdunord.fr",[],"59 62"),
("Courrier picard","courrier-picard.fr",[],"80 60"),
("Paris-Normandie","paris-normandie.fr",[],"76 27"),
("Ouest-France","ouest-france.fr",["https://www.ouest-france.fr/rss/une"],"35 14 50 61 44 49 53 72 85 22"),
("Le Télégramme","letelegramme.fr",[],"29 56"),
("La Nouvelle République","lanouvellerepublique.fr",[],"37 41 36 86 79"),
("La Montagne","lamontagne.fr",[],"63 15 03 43 19"),
("Le Populaire du Centre","lepopulaire.fr",[],"87 23"),
("Le Berry républicain","leberry.fr",[],"18"),
("La République du Centre","larep.fr",[],"45"),
("L'Écho républicain","lechorepublicain.fr",[],"28"),
("L'Yonne républicaine","lyonne.fr",[],"89"),
("Le Journal du Centre","lejdc.fr",[],"58"),
("Le Parisien","leparisien.fr",[],"75 77 78 91 92 93 94 95"),
]
DEP={d:j for j in J for d in j[3].split()}
google=lambda site:"https://news.google.com/rss/search?hl=fr&gl=FR&ceid=FR:fr&q="+urllib.parse.quote(f"site:{site} when:1d")
RIEN=re.compile(r"avis de décès|obsèques|https?://|horoscope|mots fléchés|loto|euromillions|newsletter|podcast|nos offres|abonne",re.I)
def une(j):
    """Vingt titres au plus, dans l'ordre choisi par le journal."""
    import collecte
    n,s,F,_=j;L=[]
    for u in F+[google(s)]:
        L=collecte.lire((n if u in F else "Google Actualités","",u))[1]
        if L: break
    if not L: time.sleep(8);L=collecte.lire(("Google Actualités","",google(s)))[1]  # Google freine les demandes trop rapprochées
    vus=set();A=[]
    for a in L:
        t=a["titre"];k=re.sub(r"\W","",t.lower())[:40]
        if RIEN.search(t) or k in vus or len(t)<25: continue
        vus.add(k);A.append({x:y for x,y in dict(title=t,media=n,site=s,url=a["lien"],at=a["date"],img=a.get("img"),desc=(a.get("desc") or "")[:180]).items() if y})
    return j,A[:20]
if __name__=="__main__":
    out=sys.argv[1];os.makedirs(out,exist_ok=True);k=0
    with ThreadPoolExecutor(5) as ex:
        for j,A in ex.map(une,J):
            print(f"{len(A):3} {j[0]}")
            if A:
                k+=1
                for d in j[3].split(): json.dump(dict(le=int(time.time()),journal=j[0],site=j[1],arts=A),open(os.path.join(out,d+".json"),"w",encoding="utf-8"),ensure_ascii=False)
    print(k,"journaux sur",len(J))
