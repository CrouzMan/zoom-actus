# Zoom Actus

Application web d'actualités pensée pour l'iPhone : trois focus (International, France, Toulouse), des thèmes classés, et un glissement pour zoomer du thème au résumé, puis à l'article.

- `index.html`, `app.js`, `scenes.js` : l'application
- `data.js` : l'édition affichée (thèmes et résumés rédigés par une IA à partir de la presse)
- `outils/collecte.py` : lit les flux RSS publics des médias, garde titres, liens et adresses des photos
- `outils/enrichir.py` : relie les photos et les liens directs aux articles de l'édition
- `outils/edition.py`, `outils/construire.py` : textes de l'édition et assemblage de `data.js`
- `.github/workflows/actus.yml` : collecte et mise en ligne automatiques

Les articles et les photos appartiennent à leurs médias, vers lesquels l'application renvoie.
