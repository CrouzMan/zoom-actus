// Visite guidée, posée sur la vraie application. À tenir à jour à chaque évolution :
// une étape nouvelle ou changée reçoit v = numéro suivant ; les lecteurs déjà guidés ne voient alors que celle-là.
// lieu : écran à montrer. cible : élément éclairé. geste : main animée (touche, cote, bas). demo : le vrai écran bouge avec la main.
const VISITE=ville=>({chapitres:['L’accueil','Une news','Le résumé audio','La météo','À ton goût'],etapes:[
 {c:0,lieu:'accueil',t:'Bienvenue dans Zoom Actus',x:'Une visite d’une minute, en cinq étapes. Touche « Suivant » ou glisse vers la gauche.'},
 {c:0,lieu:'accueil',cible:'.brand',geste:'touche',t:'L’essentiel en 2 minutes',x:'Touche le logo : les infos clés du jour, à lire ou à écouter.'},
 {c:0,lieu:'accueil',cible:'#tabs',geste:'cote',demo:'onglets',t:'Quatre onglets, en boucle',x:`International, France, ${ville} et la météo. Glisse sur le côté pour passer de l’un à l’autre.`},
 {c:0,lieu:'accueil',cible:'#maj',geste:'touche',t:'Trois éditions par jour',x:'Vers 7 h, 11 h 45 et 18 h. Ce bouton cherche du nouveau sans attendre.'},
 {c:0,lieu:'accueil',cible:'#l0 .row',geste:'touche',t:'Les news, par importance',x:'La première compte le plus. Touche une news pour l’ouvrir : allons-y.'},
 {c:1,lieu:'news',cible:'#p2 .sum',t:'L’info en quelques lignes',x:'L’essentiel d’abord, puis les détails. Les passages importants sont surlignés.'},
 {c:1,lieu:'news',cible:'#p2 .art',geste:'touche',t:'Les articles de presse',x:'Plus bas, les articles qui en parlent. Touche-en un pour le lire chez le média.'},
 {c:1,lieu:'news',geste:'cote',demo:'news',t:'D’une news à l’autre',x:'Glisse vers la gauche pour la suivante, vers la droite pour revenir.'},
 {c:1,lieu:'news',cible:'#p2 [data-suivre]',geste:'touche',t:'Suivre un sujet',x:'Claude lui prépare un dossier : chiffres, explications, qui dit quoi. Il reste en haut de tes listes.'},
 {c:1,lieu:'news',geste:'bas',demo:'fermer',t:'Refermer',x:'Tire la news vers le bas pour revenir à la liste.'},
 {c:2,lieu:'essentiel',cible:'#son .cmd',geste:'touche',t:'Ton journal à écouter',x:'Hélène lit l’édition, même écran verrouillé. Le bouton ×1 accélère la lecture.'},
 {c:3,lieu:'meteo',cible:'#l3 [data-day]',geste:'touche',t:'La météo, jour par jour',x:'Touche un jour pour le voir heure par heure. La carte des pluies est plus bas.'},
 {c:4,lieu:'reglages',cible:'#s1 .card',geste:'touche',t:'Règle tout à ton goût',x:'Ta ville, tes sources, les couleurs, la taille du texte. Les réglages sont en bas de chaque page.'},
 {c:4,lieu:'accueil',t:'C’est tout !',x:'Tu peux revoir cette visite dans les réglages, onglet Affichage.'}]});
