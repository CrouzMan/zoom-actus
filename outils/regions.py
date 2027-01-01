"""Quotidien de référence de chaque département, et sa une pour l'onglet local.
Écrit <dossier>/<département>.json : les principaux titres du journal, pour les lecteurs dont la ville n'est pas celle de l'édition."""
import json,os,re,sys,time,urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
# nom, site, flux à essayer dans l'ordre, départements
J=[
("La Dépêche","ladepeche.fr",["https://www.ladepeche.fr/rss.xml"],"31 32 81 82 46 09 65"),
("Midi Libre","midilibre.fr",["https://www.midilibre.fr/rss.xml"],"34 30 48 12"),
("L'Indépendant","lindependant.fr",["https://www.lindependant.fr/rss.xml"],"66 11"),
("Sud Ouest","sudouest.fr",["https://www.sudouest.fr/rss.xml","https://www.sudouest.fr/essentiel/rss.xml"],"33 40 64 47 24 17"),
("Charente Libre","charentelibre.fr",["https://www.charentelibre.fr/rss.xml","https://www.charentelibre.fr/essentiel/rss.xml"],"16"),
("La Provence","laprovence.com",["https://www.laprovence.com/rss.xml","https://www.laprovence.com/rss"],"13 84 04"),
("Nice-Matin","nicematin.com",["https://www.nicematin.com/rss","https://www.nicematin.com/rss.xml"],"06"),
("Var-Matin","varmatin.com",["https://www.varmatin.com/rss","https://www.varmatin.com/rss.xml"],"83"),
("Corse-Matin","corsematin.com",["https://www.corsematin.com/rss.xml","https://www.corsematin.com/rss"],"2A 2B"),
("Le Dauphiné libéré","ledauphine.com",["https://www.ledauphine.com/rss"],"38 26 07 73 74 05"),
("Le Progrès","leprogres.fr",["https://www.leprogres.fr/rss"],"69 42 01 39"),
("Le Journal de Saône-et-Loire","lejsl.com",["https://www.lejsl.com/rss"],"71"),
("Le Bien public","bienpublic.com",["https://www.bienpublic.com/rss"],"21"),
("L'Est républicain","estrepublicain.fr",["https://www.estrepublicain.fr/rss"],"54 55 25 70 90"),
("Le Républicain lorrain","republicain-lorrain.fr",["https://www.republicain-lorrain.fr/rss"],"57"),
("Vosges Matin","vosgesmatin.fr",["https://www.vosgesmatin.fr/rss"],"88"),
("DNA","dna.fr",["https://www.dna.fr/rss"],"67"),
("L'Alsace","lalsace.fr",["https://www.lalsace.fr/rss"],"68"),
("L'Union","lunion.fr",["https://www.lunion.fr/rss.xml","https://www.lunion.fr/arc/outboundfeeds/rss/?outputType=xml"],"51 08 02"),
("L'Est éclair","lest-eclair.fr",["https://www.lest-eclair.fr/rss.xml","https://www.lest-eclair.fr/arc/outboundfeeds/rss/?outputType=xml"],"10"),
("Le Journal de la Haute-Marne","jhm.fr",["https://jhm.fr/feed/"],"52"),
("La Voix du Nord","lavoixdunord.fr",["https://www.lavoixdunord.fr/rss.xml","https://www.lavoixdunord.fr/arc/outboundfeeds/rss/?outputType=xml"],"59 62"),
("Courrier picard","courrier-picard.fr",["https://www.courrier-picard.fr/rss.xml","https://www.courrier-picard.fr/arc/outboundfeeds/rss/?outputType=xml"],"80 60"),
("Paris-Normandie","paris-normandie.fr",["https://www.paris-normandie.fr/rss.xml","https://www.paris-normandie.fr/arc/outboundfeeds/rss/?outputType=xml"],"76 27"),
("Ouest-France","ouest-france.fr",["https://www.ouest-france.fr/rss/une"],"35 14 50 61 44 49 53 72 85 22"),
("Le Télégramme","letelegramme.fr",["https://www.letelegramme.fr/rss.xml","https://www.letelegramme.fr/rss","https://www.letelegramme.fr/accueil.rss"],"29 56"),
("La Nouvelle République","lanouvellerepublique.fr",["https://www.lanouvellerepublique.fr/rss","https://www.lanouvellerepublique.fr/rss.xml"],"37 41 36 86 79"),
("La Montagne","lamontagne.fr",["https://www.lamontagne.fr/rss","https://www.lamontagne.fr/rss.xml"],"63 15 03 43 19"),
("Le Populaire du Centre","lepopulaire.fr",["https://www.lepopulaire.fr/rss","https://www.lepopulaire.fr/rss.xml"],"87 23"),
("Le Berry républicain","leberry.fr",["https://www.leberry.fr/rss","https://www.leberry.fr/rss.xml"],"18"),
("La République du Centre","larep.fr",["https://www.larep.fr/rss","https://www.larep.fr/rss.xml"],"45"),
("L'Écho républicain","lechorepublicain.fr",["https://www.lechorepublicain.fr/rss","https://www.lechorepublicain.fr/rss.xml"],"28"),
("L'Yonne républicaine","lyonne.fr",["https://www.lyonne.fr/rss","https://www.lyonne.fr/rss.xml"],"89"),
("Le Journal du Centre","lejdc.fr",["https://www.lejdc.fr/rss","https://www.lejdc.fr/rss.xml"],"58"),
("Le Parisien","leparisien.fr",["https://feeds.leparisien.fr/leparisien/rss/une","https://feeds.leparisien.fr/leparisien/rss/info-paris-ile-de-france-oise"],"75 77 78 91 92 93 94 95"),
]
DEP={d:j for j in J for d in j[3].split()}
google=lambda site:"https://news.google.com/rss/search?hl=fr&gl=FR&ceid=FR:fr&q="+urllib.parse.quote(f"site:{site} when:1d")
