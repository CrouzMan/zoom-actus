"""Ville du troisième onglet. ville.json est le choix du lecteur, envoyé par l'application (ville.yml, variable CODE).
Seul un code officiel de commune est accepté : le nom et le reste viennent du service de l'État geo.api.gouv.fr."""
import json,os,re,sys,unicodedata,urllib.parse,urllib.request
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ville.json")
try: V=json.load(open(P,encoding="utf-8"))
except (OSError,ValueError): V=dict(code="31555",nom="Toulouse",lat=43.6045,lon=1.444,dep="31",departement="Haute-Garonne",region="Occitanie")
brut=lambda s:"".join(c for c in unicodedata.normalize("NFD",s.lower().replace("œ","oe")) if not unicodedata.combining(c))
slug=lambda s:re.sub(r"[^a-z0-9]+","-",brut(s)).strip("-")
lettres=lambda s:re.sub(r"[^a-z]","",brut(s))
# Flux propres à certaines villes, en plus de ceux construits d'après le nom
PLUS={"31555":[("Le Journal Toulousain","https://www.lejournaltoulousain.fr/feed/"),("Google Actualités","?site:lopinion.com when:3d")]}
def flux(v=V):
    """Flux de la ville. « ? » annonce une recherche Google Actualités."""
    g=lambda q:"https://news.google.com/rss/search?hl=fr&gl=FR&ceid=FR:fr&q="+urllib.parse.quote(q);n=v["nom"]
    L=[("Google Actualités","https://news.google.com/rss/headlines/section/geo/"+urllib.parse.quote(n)+"?hl=fr&gl=FR&ceid=FR:fr"),("Google Actualités",f'?intitle:"{n}" when:2d'),("Google Actualités",f'?site:ici.fr "{n}" when:2d'),
       ("Google Actualités",f'?intitle:"{v["departement"]}" when:2d'),("Actu.fr",f"https://actu.fr/{slug(n)}/rss.xml"),("France 3 Régions",f"https://france3-regions.franceinfo.fr/{slug(v['region'])}/{slug(v['departement'])}/{slug(n)}/rss")]+PLUS.get(v["code"],[])
    return [(m,"T",g(u[1:]) if u[0]=="?" else u) for m,u in L]
def motif(v=V):
    """Titres qui parlent de la ville ou de son département. Les noms de département trop courants (Nord, Lot, Manche...) sont laissés de côté."""
    L=[v["nom"]]+([v["departement"]] if len(v["departement"])>7 or "-" in v["departement"] else [])
    return re.compile(r"(?<![\w-])("+"|".join(re.escape(x).replace("'","['’]") for x in L)+r")(?![\w-])")
if __name__=="__main__":
    c=os.environ.get("CODE","").strip().upper()
    if not re.fullmatch(r"\d{5}|2[AB]\d{3}",c): sys.exit("Code de commune invalide")
    with urllib.request.urlopen(f"https://geo.api.gouv.fr/communes/{c}?fields=nom,centre,departement,region",timeout=25) as r: d=json.load(r)
    if c==V["code"] and d["nom"]==V["nom"]: print("Ville déjà enregistrée :",d["nom"]);sys.exit()
    lon,lat=d["centre"]["coordinates"]
    json.dump(dict(code=c,nom=d["nom"],lat=round(lat,4),lon=round(lon,4),dep=d["departement"]["code"],departement=d["departement"]["nom"],region=d["region"]["nom"]),open(P,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    print("Ville :",d["nom"])
