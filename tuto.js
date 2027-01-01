// Visite guidée, posée sur la vraie application. À tenir à jour à chaque évolution, et aller à l'essentiel : une phrase par étape.
// Une étape nouvelle ou changée reçoit v = numéro suivant ; les lecteurs déjà guidés ne voient alors que celle-là.
// lieu : écran à montrer. cible : élément éclairé. geste : ce que le lecteur doit faire (touche, cote, bas). demo : le geste est d'abord montré.
// fait : le geste est réussi, on passe à la suite. sauf : étape sautée. b : texte du bouton.
const VISITE=ville=>[
 {v:2,lieu:'accueil',t:'Bienvenue !',x:'Une minute pour tout découvrir, du bout du doigt.',b:'C’est parti'},
 {v:2,lieu:'accueil',geste:'cote',demo:'onglets',t:'Change d’onglet',x:`Glisse vers la gauche. Après France et ${ville} vient la météo.`,fait:e=>e.tab!==e.depart.tab},
 {v:2,lieu:'accueil',cible:'.listes>.sc:not([hidden]) .row, .listes>.sc:not([hidden]) .art',geste:'touche',t:'Ouvre une actualité',x:'Les plus importantes sont en haut.',fait:e=>e.ecran==='p2',sauf:()=>false},
 {v:2,lieu:'actu',geste:'cote',demo:'actu',t:'Passe à la suivante',x:'Le même geste, vers la gauche.',fait:e=>e.theme!==e.depart.theme},
 {v:2,lieu:'actu',cible:'#p2 [data-suivre]',t:'Suis un sujet',x:'Il reste en haut de tes listes. Les grands sujets ont un dossier préparé par Zoom Actus.'},
 {v:2,lieu:'actu',geste:'bas',demo:'fermer',t:'Referme',x:'Tire la page vers le bas.',fait:e=>!e.level},
 {v:2,lieu:'accueil',cible:'.brand',geste:'touche',t:'L’essentiel en 2 minutes',x:'Touche le logo.',fait:e=>e.ecran==='e1'},
 {v:2,lieu:'essentiel',cible:'#son .cmd',t:'À lire ou à écouter',x:'La lecture continue même avec ton écran verrouillé.'},
 {v:2,lieu:'accueil',cible:'#t3',geste:'touche',t:'La météo',x:'Touche le dernier onglet.',fait:e=>e.tab===3},
 {v:2,lieu:'meteo',cible:'#l3 .wcard',geste:'touche',t:'La journée en détail',x:'Touche « Heure par heure ».',fait:e=>e.ecran==='w2',sauf:e=>!e.W},
 {v:2,lieu:'accueil',cible:'#aide',t:'À toi de jouer',x:'Ce bouton relance la visite. Ta ville et tes préférences t’attendent dans les réglages, en bas de page.',b:'Terminer'}];
