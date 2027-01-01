// Réserve de phrases d'EasyVoeux, utilisée quand Claude n'est pas joignable.
// [tu|vous] : variante selon le tutoiement ou le vouvoiement
// {p} : ", Prénom" (ou rien)   {P} : "Prénom, " en début de phrase (ou rien)
// Éviter les accords au masculin ou au féminin : on ne connaît ni l'un ni l'autre.
const TEXTES = {
  ouvertures: {
    envoi: {
      fun: ["Bonne année{p} ! 🎉", "Tadam, 2027 est là{p} ! 🥳", "Top départ pour 2027{p} ! 🚀", "{P}bonne année 2027 ! 🎊", "Ça y est{p}, on a changé de numéro : bonne année 2027 ! 🎉", "Ding dong{p}, livraison de vœux ! 📦"],
      chaleureux: ["Très belle année 2027{p} ! ✨", "Bonne année{p} ! 🥂", "{P}je [te|vous] souhaite une très belle année 2027. 💛", "Une très bonne année à [toi|vous]{p} ! ✨", "{P}une petite pensée pour [toi|vous] en ce début d'année. 💛", "Plein de belles choses pour 2027{p} ! 🌟"],
      sobre: ["Bonne année 2027{p}. ✨", "{P}je [te|vous] souhaite une très bonne année 2027. ✨", "Tous mes vœux pour 2027{p}. ✨", "Meilleurs vœux pour cette nouvelle année{p}. ✨", "{P}je [t'|vous ]adresse mes meilleurs vœux pour 2027. ✨"],
      poetique: ["Belle année 2027{p}. 🌙", "{P}voici 2027 qui ouvre sa première page. 📖", "L'année se lève à peine{p}. 🌅", "{P}une année toute neuve commence. ❄️", "Douce année 2027{p}. ✨"],
      tendre: ["Bonne année{p}. ❤️", "{P}ma première pensée de 2027 est pour [toi|vous]. ❤️", "Douce et belle année{p}. 💗", "{P}je [te|vous] souhaite la plus douce des années. 🤍", "Je pense fort à [toi|vous]{p}. ❤️"],
      motivant: ["Bonne année{p} ! 💪", "2027 commence{p}, et elle a de l'allure ! 🚀", "{P}belle et grande année 2027 ! 🔥", "C'est parti pour 2027{p} ! 🙌", "Nouvelle année, nouvel élan{p} ! ⚡"]
    },
    reponse: {
      fun: ["Merci{p}, et bonne année à [toi|vous] aussi ! 🎉", "Vœux bien reçus{p}, retour à l'envoyeur avec le sourire ! 📬", "Merci pour [tes|vos] vœux{p}, les voici renvoyés en double ! 🎊", "Merci{p} ! Même programme pour [toi|vous], avec supplément confettis. 🥳", "Bien reçu{p} ! Bonne année à [toi|vous] aussi. 😄"],
      chaleureux: ["Merci pour [ton|votre] message{p}, il me fait très plaisir ! 💛", "Merci beaucoup{p}, très belle année à [toi|vous] aussi ! ✨", "Que c'est gentil, merci{p} ! Bonne année à [toi|vous] aussi. 🥂", "Merci pour [tes|vos] bons vœux{p}, je [te|vous] souhaite le meilleur en retour. 💛", "{P}merci d'avoir pensé à moi ! Belle année 2027 à [toi|vous] aussi. 🌟"],
      sobre: ["Merci pour [tes|vos] vœux{p}. Je [t'|vous ]adresse les miens en retour. ✨", "Merci{p}. Très bonne année 2027 à [toi|vous] également. ✨", "{P}je [te|vous] remercie pour [ton|votre] message. Meilleurs vœux à [toi|vous] aussi. ✨", "Merci de [ton|votre] attention{p}. Bonne année 2027 à [toi|vous] aussi. ✨"],
      poetique: ["Merci{p}, [tes|vos] mots éclairent ce début d'année. 🌟", "{P}[tes|vos] vœux sont arrivés comme un rayon de soleil d'hiver. ☀️", "Merci pour ces jolis mots{p}. Belle année 2027 à [toi|vous] aussi. 🌙", "{P}merci. [Tes|Vos] vœux sont la première belle page de mon année. 📖"],
      tendre: ["Merci{p}, [ton|votre] message me touche beaucoup. ❤️", "{P}merci pour ces mots qui font du bien. Douce année à [toi|vous] aussi. 💗", "Merci du fond du cœur{p}. Belle année à [toi|vous] aussi. ❤️", "[Ton|Votre] message m'a fait chaud au cœur{p}. Merci ! 🤍"],
      motivant: ["Merci{p} ! Grande et belle année à [toi|vous] aussi ! 💪", "Merci pour [tes|vos] vœux{p}, ça donne de l'élan ! 🚀", "{P}merci ! On démarre 2027 du bon pied. 🙌", "Merci{p}, voilà de quoi bien lancer l'année ! Bonne année à [toi|vous] aussi. ⚡"]
    }
  },

  corps: {
    fun: [
      "Que 2027 [te|vous] donne plus de fous rires que de mots de passe oubliés. 😂",
      "Je [te|vous] souhaite 365 jours de bonne humeur, garantie pièces et main-d'œuvre. 🛠️",
      "Que [tes|vos] bonnes résolutions tiennent au moins jusqu'à la galette. 👑",
      "Je [te|vous] souhaite une année sans lundi, ou au moins avec de bons cafés. ☕",
      "Que [ton|votre] chargeur ne soit jamais loin et [tes|vos] chaussettes toujours par deux. 🧦",
      "Au menu : santé, joie, argent, et du fromage. 🧀",
      "Que 2027 soit comme un bon apéro : long, joyeux et bien entouré. 🍹",
      "Je [te|vous] souhaite des feux toujours verts et des files d'attente toujours courtes. 🚦",
      "Que les seuls bugs de l'année soient ceux du téléphone des autres. 📱",
      "Je [te|vous] souhaite autant de chance que la dernière personne à avoir eu la fève. 🍀",
      "Que la balance soit clémente et le dessert généreux. 🍰",
      "Je [te|vous] souhaite des siestes longues et des réunions courtes. 😴"
    ],
    chaleureux: [
      "Que 2027 [t'|vous ]apporte la santé, de la joie et de beaux moments partagés. 🌟",
      "Je [te|vous] souhaite des journées légères et des soirées avec les gens que [tu aimes|vous aimez]. 🥰",
      "Que cette année soit remplie de bonnes nouvelles, grandes et petites. 🎁",
      "Je [te|vous] souhaite de belles rencontres, de bons repas et beaucoup de rires. 🍽️",
      "Que la santé soit au rendez-vous, et que tout le reste suive avec le sourire. 😊",
      "Je [te|vous] souhaite une année qui [te|vous] ressemble, avec plein de bonheurs simples. ☀️",
      "Que 2027 prenne bien soin de [toi|vous] et de ceux qui [te|vous] sont chers. 💛",
      "J'espère que cette année [te|vous] réserve de très jolies surprises. 🎈",
      "Que chaque mois apporte au moins une vraie raison de se réjouir. 🌼",
      "Je [te|vous] souhaite du temps pour [toi|vous], pour les autres, et pour ne rien faire aussi. 🛋️",
      "Que la bonne humeur s'installe chez [toi|vous] et décide d'y rester toute l'année. 🏡",
      "Je [te|vous] souhaite le meilleur, tout simplement et de tout cœur. 💛"
    ],
    sobre: [
      "Que cette année [t'|vous ]apporte santé, sérénité et réussite. 🌿",
      "Je [te|vous] souhaite une année paisible et pleine de satisfactions. 🌿",
      "Que 2027 [te|vous] soit favorable, à [toi|vous] et à [tes|vos] proches. 🌿",
      "Santé, bonheur et réussite dans [tes|vos] projets. 🌟",
      "Je [te|vous] souhaite avant tout une bonne santé. 🌿",
      "Que les mois à venir [te|vous] soient doux et fructueux. 🌿",
      "Que cette année soit à la hauteur de [tes|vos] attentes. 🌟",
      "Je [te|vous] souhaite une année sereine, à [toi|vous] et à [ton|votre] entourage. 🌿",
      "Que 2027 voie aboutir les projets qui [te|vous] tiennent à cœur. 🌟",
      "Je forme le vœu que cette année soit belle et apaisée. 🌿"
    ],
    poetique: [
      "Que chaque matin [t'|vous ]apporte un peu de lumière, même derrière les nuages. 🌤️",
      "Je [te|vous] souhaite des jours clairs, des nuits étoilées et le temps de les regarder. 🌌",
      "Que 2027 sème des joies minuscules tout au long de [ton|votre] chemin. 🌱",
      "Que les saisons [te|vous] soient douces et que le vent souffle dans le bon sens. 🍃",
      "Je [te|vous] souhaite douze mois comme douze fenêtres ouvertes sur la mer. 🌊",
      "Que [tes|vos] rêves trouvent leur chemin comme les oiseaux retrouvent le printemps. 🕊️",
      "Que l'année s'écrive à l'encre légère, avec de la place dans les marges pour l'imprévu. 🪶",
      "Je [te|vous] souhaite des silences qui reposent et des mots qui réchauffent. 🕯️",
      "Que la neige, le soleil et la pluie aient chacun quelque chose de beau à [t'|vous ]offrir. ❄️",
      "Que 2027 dépose sur [tes|vos] journées un peu de la lumière des soirs d'été. 🌅",
      "Je [te|vous] souhaite de petits bonheurs, ceux qui ne font pas de bruit et qui restent longtemps. 🌙",
      "Que chaque jour laisse derrière lui un souvenir à garder au creux de la main. ✨"
    ],
    tendre: [
      "Que 2027 [te|vous] rende toute la douceur que [tu donnes|vous donnez] aux autres. 🤍",
      "Je [te|vous] souhaite beaucoup d'amour, de la santé et des jours tranquilles. 💗",
      "Prends bien soin de toi cette année, tu comptes beaucoup pour moi. 💗||Prenez bien soin de vous cette année, vous comptez beaucoup pour moi. 💗",
      "Que cette année [t'|vous ]entoure comme un plaid un soir d'hiver. 🧣",
      "Savoir que [tu es|vous êtes] là rend déjà cette année plus belle. ❤️",
      "Je [te|vous] souhaite des bras ouverts, des cœurs légers et de longs fous rires. 🫶",
      "Que la vie soit tendre avec [toi|vous], chaque jour de cette année. 💗",
      "J'espère que 2027 nous offrira beaucoup de moments ensemble. 🤍",
      "Que [ton|votre] cœur reste léger et [ta|votre] maison pleine de rires. 🏡",
      "Je [te|vous] souhaite tout ce qui fait du bien, à commencer par du repos et de l'affection. 💞"
    ],
    motivant: [
      "Que 2027 soit l'année où [tu oses|vous osez] ce qui [te|vous] fait vraiment envie. ✨",
      "Je [te|vous] souhaite de l'énergie, de l'audace et de belles victoires. 🏆",
      "[Tu as|Vous avez] tout ce qu'il faut pour en faire une année magnifique. 🌟",
      "Que chaque petit pas [te|vous] rapproche de [tes|vos] grands projets. 👣",
      "Je [te|vous] souhaite des défis passionnants et la joie de les relever. 🏔️",
      "Que 2027 transforme [tes|vos] idées en réussites. 💡",
      "365 pages blanches : à [toi|vous] d'y écrire quelque chose de grand. 📖",
      "Que la confiance [te|vous] porte et que l'envie ne [te|vous] quitte pas. 🔥",
      "Je [te|vous] souhaite de viser haut, et de bien profiter de la vue. 🎯",
      "Que cette année récompense tous [tes|vos] efforts, les visibles comme les autres. 🏅",
      "Un nouveau départ, de bonnes idées, et beaucoup d'élan : voilà ce que je [te|vous] souhaite. 🚀"
    ]
  },

  chutes: {
    fun: ["Allez, santé ! 🥂", "On fête ça très vite ? 🍾", "Et vive la galette ! 👑", "À très vite ! 👋"],
    chaleureux: ["À très bientôt ! 👋", "Au plaisir de se voir très vite. 🤗", "Prends soin de toi. 🌷||Prenez soin de vous. 🌷", "Amitiés. 💛"],
    sobre: ["Bien à [toi|vous].", "Amicalement.||Cordialement.", "À bientôt."],
    poetique: ["Que la route soit belle. 🌿", "À bientôt, sous un ciel clair. 🌤️", "Et que la lumière dure. 🕯️"],
    tendre: ["Je [t'|vous ]embrasse fort. 😘", "Tendres pensées. 💗", "Gros bisous. 😘||Je vous embrasse. 😘"],
    motivant: ["On y va ! 💥", "En avant ! 🙌", "Belle route à [toi|vous] ! 🛤️"]
  },

  // Phrases propres à la relation. leger : fun et motivant ; doux : chaleureux, poétique et tendre ; sobre : sobre
  // formel : pas de bisous ni de formule trop familière en fin de message
  relations: [
    { mots: /\b(amour|amoureu\w*|cheri\w*|mari|epou[sx]\w*|femme(?! de)|conjoint\w*|compagn(e|on)|m(on|a) cop(ain|ine)|fiance\w*|moitie|petit ami|petite amie)\b/, formel: false,
      leger: ["Encore une année à se disputer la couette, et j'ai déjà hâte. 😏", "Une année de plus dans la meilleure équipe du monde : la nôtre. 💑", "Ma seule résolution pour 2027 : encore plus de nous deux. 😍"],
      doux: ["Ma plus belle chance, c'est de commencer cette année à [tes|vos] côtés. ❤️", "Chaque année est plus belle que la précédente, et c'est grâce à [toi|vous]. 💞", "Peu importe ce que 2027 nous réserve, le meilleur est de le vivre ensemble. ❤️"],
      sobre: ["C'est une joie de commencer cette nouvelle année avec [toi|vous]. ❤️", "Que 2027 nous garde ensemble, en bonne santé et de bonne humeur. ❤️"] },
    { mots: /\b(mere|pere|maman|papa|parents?|beau-pere|belle-mere|beaux-parents|mamie|papi|papy|mami|meme|pepe|grands?[- ]?(mere|pere|parents?)|marraine|parrain)\b/, formel: false,
      leger: ["Que 2027 [te|vous] laisse enfin souffler : [tu l'as|vous l'avez] bien mérité, à force de me supporter ! 😄", "Je promets d'appeler plus souvent. Oui, je sais, c'était déjà la résolution de l'an dernier. 📞", "Je [te|vous] souhaite une santé de fer, et je réserve déjà ma place pour le prochain repas. 🍲"],
      doux: ["Merci pour tout ce que [tu fais|vous faites], aujourd'hui comme hier. ❤️", "Une grande partie de ce que j'ai de meilleur vient de [toi|vous]. 💛", "Que cette année [te|vous] rende au centuple l'amour que [tu donnes|vous donnez]. 💗"],
      sobre: ["Je [te|vous] souhaite surtout la santé, et le plaisir de nous retrouver souvent. 🌿", "Merci pour [ton|votre] présence et [ton|votre] soutien, année après année. 🌿"] },
    { mots: /\b(fils|fille|enfants?|petit-fils|petite-fille|petits-enfants|neveu|niece|filleule?)\b/, formel: false,
      leger: ["Je [te|vous] souhaite de grandes aventures, et un peu de rangement entre deux. 😉", "Que 2027 soit à [ton|votre] image : pleine de vie et de surprises. 🎈", "[Fonce, amuse-toi, et donne|Foncez, amusez-vous, et donnez] des nouvelles de temps en temps ! 📞"],
      doux: ["Ma plus grande fierté, c'est de [te|vous] voir avancer. ❤️", "Où que [tu ailles|vous alliez] cette année, je suis toujours là pour [toi|vous]. 💛", "Que 2027 réalise un beau morceau de [tes|vos] rêves. 🌟"],
      sobre: ["Je [te|vous] souhaite de réussir ce qui compte pour [toi|vous]. [Tu peux|Vous pouvez] toujours compter sur moi. 🌿", "Que cette année [te|vous] permette d'avancer avec confiance. 🌿"] },
    { mots: /\b(famille|freres?|soeurs?|cousine?s?|oncle|tante|tonton|tata|tatie|beau-frere|belle-soeur)\b/, formel: false,
      leger: ["On ne choisit pas sa famille, mais là, franchement, j'aurais choisi pareil. 😄", "Rendez-vous au prochain repas de famille : je garde le dernier morceau de galette. 👑", "Encore une année de dossiers à ressortir à table, j'ai hâte ! 😂"],
      doux: ["J'ai beaucoup de chance de [t'|vous ]avoir dans ma famille. 💛", "Que 2027 nous offre plein d'occasions de nous retrouver autour d'une grande table. 🍽️", "Les années passent, les liens restent, et c'est bien le plus précieux. ❤️"],
      sobre: ["Je [te|vous] souhaite une bonne santé, et de belles occasions de nous retrouver. 🌿", "Une pensée affectueuse pour [toi|vous] et toute la famille. 🌿"] },
    { mots: /\b(chef\w*|patron\w*|boss|manage\w*|direct\w*|responsable|president\w*|n\+1|superieur\w*|maire)\b/, formel: true,
      leger: ["Je [te|vous] souhaite des objectifs atteints et des réunions qui finissent à l'heure. ⏱️", "Que 2027 apporte de beaux projets, et une machine à café toujours en état. ☕", "Cap sur une nouvelle année de projets, avec la même bonne humeur ! 🚀"],
      doux: ["Merci pour [ta|votre] confiance, c'est un plaisir de travailler avec [toi|vous]. 🤝", "Que cette année soit belle pour [toi|vous] comme pour toute l'équipe. 🌟", "Merci pour [ton|votre] écoute et [ton|votre] soutien au fil de l'année. 🙏"],
      sobre: ["Je [te|vous] remercie de [ta|votre] confiance et me réjouis des projets à venir. 🤝", "Que 2027 soit une année de réussite pour [toi|vous] et pour l'équipe. 🤝", "Au plaisir de poursuivre notre travail ensemble cette année. 🤝"] },
    { mots: /\b(clients?|cliente?s?|fournisseur\w*|partenaires?|prestataires?|associee?s?|investisseur\w*|pro|professionnel\w*)\b/, formel: true,
      leger: ["Que [tes|vos] projets avancent vite et que les bonnes nouvelles arrivent en avance. 📈", "Vivement les prochains projets ensemble ! 🚀"],
      doux: ["Merci pour [ta|votre] confiance, c'est un vrai plaisir de travailler avec [toi|vous]. 🤝", "Que 2027 apporte de belles réussites, à [toi|vous] comme à [tes|vos] équipes. 🌟", "Hâte de poursuivre cette belle collaboration cette année. 🤝"],
      sobre: ["Je [te|vous] remercie de [ta|votre] confiance et me réjouis de poursuivre notre collaboration. 🤝", "Que cette année soit prospère pour [toi|vous] et [tes|vos] équipes. 📈", "Au plaisir de poursuivre nos échanges en 2027. 🤝"] },
    { mots: /\b(collegues?|collab\w*|equipe|travail|boulot|bureau|stagiaires?|alternante?|confreres?|consoeurs?)\b/, formel: true,
      leger: ["Que l'imprimante soit de bonne humeur et la machine à café jamais vide. ☕", "Je [te|vous] souhaite des mails courts, des pauses longues et des vendredis rapides. 😎", "Encore une année à refaire le monde à la pause café, j'ai hâte ! ☕"],
      doux: ["C'est un vrai plaisir de partager le quotidien du travail avec [toi|vous]. 🤗", "Merci pour [ta|votre] bonne humeur, elle change les journées. 🌞", "Que 2027 nous réserve de beaux projets à mener ensemble. 🤝"],
      sobre: ["Au plaisir de continuer à travailler avec [toi|vous] cette année. 🤝", "Que 2027 soit une belle année, au travail comme en dehors. 🤝"] },
    { mots: /\b(voisin\w*|gardien\w*|concierge|quartier|palier|immeuble)\b/, formel: true,
      leger: ["Que le wifi soit rapide, les travaux silencieux et les apéros de palier nombreux. 🏘️", "Promis, en 2027 je rends tout ce que j'ai emprunté. Ou presque. 😄"],
      doux: ["C'est une chance d'avoir des voisins comme [toi|vous]. 🏡", "Merci pour [ta|votre] gentillesse au quotidien, elle rend le quartier plus agréable. 🌼", "Au plaisir de partager un café ou un verre cette année. ☕"],
      sobre: ["C'est un plaisir de vivre à côté de chez [toi|vous]. 🏡", "Merci pour ces bonnes relations de voisinage. 🏡"] },
    { mots: /\b(profs?|professeur\w*|maitre\w*|instit\w*|nounou|nourrice|assistante maternelle|medecin|docteur\w*|infirmi\w*|kine|coach|aide|soignant\w*)\b/, formel: true,
      leger: ["Je [te|vous] souhaite autant de patience en 2027 qu'en 2026, et un peu plus de vacances. 🏖️", "Que cette année [te|vous] apporte des journées plus courtes et des mercis plus longs. 🙌"],
      doux: ["Merci pour tout ce que [tu fais|vous faites], avec autant de patience et de cœur. 🙏", "[Ton|Votre] attention au quotidien compte beaucoup, merci. 💛"],
      sobre: ["Je [te|vous] remercie pour [ton|votre] accompagnement et [ta|votre] disponibilité. 🙏", "Merci pour [ton|votre] travail et [ton|votre] engagement. 🙏"] },
    { mots: /\b(amie?s?|amities?|potes?|best|meilleure?|pote|poto|camarades?|bande|copains?|copines?)\b/, formel: false,
      leger: ["Encore une année d'amitié, et toujours aucun remboursement possible. 😜", "Programme 2027 : se voir plus, rire autant, vieillir moins. 🍻", "On se fait un apéro avant 2028 ? Je propose, [tu choisis|vous choisissez] la date. 🍻"],
      doux: ["[Ton|Votre] amitié fait partie de mes plus belles chances. 💛", "Que 2027 nous offre plein de souvenirs à se raconter longtemps. 🥰", "Merci d'être là, dans les bons moments comme dans les autres. 🤗"],
      sobre: ["[Ton|Votre] amitié compte beaucoup pour moi. 🌿", "Au plaisir de se retrouver bientôt autour d'un verre. 🥂"] }
  ]
};
// « a||b » : phrase entièrement différente au tutoiement et au vouvoiement
