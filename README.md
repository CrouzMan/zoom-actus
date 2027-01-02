# Zoom Actus

Application web d'actualités pensée pour l'iPhone : trois focus (International, France, ta ville), des thèmes classés, et des cartes qui montent du bas pour lire le résumé, puis ouvrir l'article.

- `index.html`, `app.js`, `scenes.js` : l'application
- `meteo.js` : météo de la ville choisie (données Open-Meteo, CC BY 4.0, demandées par le téléphone)
- `data.js` : l'édition affichée (thèmes et résumés rédigés par une IA à partir de la presse)
- `tuto.js` : textes de la visite guidée. **À mettre à jour à chaque évolution de l'application** : corriger les étapes concernées, et donner `v` = numéro suivant aux étapes nouvelles pour que les lecteurs déjà guidés ne voient que celles-là
- `sw.js` : garde la dernière édition pour la lecture sans connexion. Tout nouveau fichier de l'application doit être ajouté à la liste `fichiers` de `app.js` et à `actus.yml`
- `ville.json`, `outils/ville.py`, `.github/workflows/ville.yml` : ville du troisième onglet, choisie dans l'application
- `outils/regions.py` : quotidien de référence de chaque département, et sa une pour l'onglet local
- `plan.js`, `monde.json`, `cartes/` : cartes des lieux. Tracés Natural Earth (domaine public), communes et plan des rues IGN (Licence ouverte)
- `outils/lieux.py` : lieux de chaque thème ; `outils/fond.sh` et `outils/noms.py` : fond de carte d'un département
- `region.js`, `outils/region.py`, `.github/workflows/pluie.yml` : carte de pluie détaillée (AROME HD), déposée chaque heure dans la branche `pluie`
- `outils/collecte.py` : lit les flux RSS publics des médias, garde titres, liens et adresses des photos
- `outils/enrichir.py` : relie les photos et les liens directs aux articles de l'édition
- `outils/edition.py`, `outils/construire.py` : textes de l'édition et assemblage de `data.js`
- `.github/workflows/actus.yml` : collecte et mise en ligne automatiques

Les articles et les photos appartiennent à leurs médias, vers lesquels l'application renvoie.

## EasyVoeux

Le dossier `easyvoeux/` contient une autre application, indépendante : des vœux 2027 courts, prêts à copier. Mise en ligne par `actus.yml` à l'adresse `/zoom-actus/easyvoeux/`.

- `app.js`, `index.html` : l'application. Version : attribut `data-version` de `index.html`
- Chaque message est écrit par Claude : directement quand la page est ouverte sur claude.ai, sinon avec une clé personnelle saisie dans l'application et gardée dans le téléphone. Ne jamais mettre de clé dans ces fichiers, ils sont publics

## Version

Le numéro affiché dans l'application est l'attribut `data-version` de `index.html`. Il augmente à chaque changement de l'application : v1.4, v1.5 … v1.9, puis v2.0, v2.1, etc.

La préparation des éditions par Claude est décrite dans [EDITION.md](EDITION.md).

Les idées et les prochaines étapes sont dans [ROADMAP.md](ROADMAP.md).
