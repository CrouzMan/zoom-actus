# Zoom Actus

Application web d'actualités pensée pour l'iPhone : trois focus (International, France, Toulouse), des thèmes classés, et des cartes qui montent du bas pour lire le résumé, puis ouvrir l'article.

- `index.html`, `app.js`, `scenes.js` : l'application
- `meteo.js` : météo de Toulouse (données Open-Meteo, CC BY 4.0, demandées par le téléphone)
- `data.js` : l'édition affichée (thèmes et résumés rédigés par une IA à partir de la presse)
- `outils/collecte.py` : lit les flux RSS publics des médias, garde titres, liens et adresses des photos
- `outils/enrichir.py` : relie les photos et les liens directs aux articles de l'édition
- `outils/edition.py`, `outils/construire.py` : textes de l'édition et assemblage de `data.js`
- `.github/workflows/actus.yml` : collecte et mise en ligne automatiques

Les articles et les photos appartiennent à leurs médias, vers lesquels l'application renvoie.

## Version

Le numéro affiché dans l'application est l'attribut `data-version` de `index.html`. Il augmente à chaque changement de l'application : v1.4, v1.5 … v1.9, puis v2.0, v2.1, etc.

La préparation des éditions par Claude est décrite dans [EDITION.md](EDITION.md).

Les idées et les prochaines étapes sont dans [ROADMAP.md](ROADMAP.md).
