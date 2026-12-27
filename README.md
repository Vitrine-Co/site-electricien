# Voltora, électricien à Soual (site de démonstration Vitrine & Co)

Site statique d'une page, sans construction ni dépendance : `index.html`, `css/style.css`, `js/main.js`, `img/`, `fonts/`.
Entreprise, gérant, tarifs et chantier fictifs.

- **Interrupteurs** : `img/cuisine-nuit.webp` est la photo éteinte ; `lumiere-*.webp` sont trois calques ajoutés par-dessus, `cuisine-jour` la photo quand tout est allumé. Chaque image existe en 800 px (`-800`). Tout éteint, la classe `nuit` passe le site en bleu.
- **Plaques** : `plaque-*.webp` et `simple-*.webp` sont des images de synthèse (éteint, allumé, nuit), en deux tailles ; les états cachés (`data-srcset`) se chargent après le premier affichage ; `mur.webp` est le grain de peinture multiplié par `--c`.
- **Prix** : départ dans `data-p` de chaque `.tarif`, déplacement dans `data-d` des communes (`#ou`). Le total est calculé.
- **Horaires** : tableau `heures` dans `js/main.js`, jours fériés compris. À reporter dans la page et le JSON-LD.
- **Formulaire** : n'envoie rien. Pour un vrai client, suivre le commentaire dans `js/main.js`.
- `services.html`, `realisations.html`, `devis.html` redirigent les anciens liens vers l'accueil.

Pour un vrai client : téléphone, e-mail, SIRET, assurance décennale, tarifs, photos de ses chantiers, avis Google.
