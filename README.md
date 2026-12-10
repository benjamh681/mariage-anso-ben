# Site du mariage d'Anne-Sophie & Benjamin

12 juin 2027, Domaine des Colombiers (Fouronnes, Bourgogne).

Site statique (HTML, CSS, un peu de JavaScript), hébergé sur GitHub Pages. Aucune étape de compilation : chaque page est un fichier `.html` à la racine.

## Pages

| Fichier | Contenu |
| --- | --- |
| `index.html` | Accueil : date, mot d'accueil, le week-end en bref, photos, la soirée, appel à répondre |
| `programme.html` | Le week-end jour par jour, avec horaires, lieux et dress codes |
| `infos.html` | Les lieux (liens Google Maps et Waze), venir, dormir, valise, règles du Domaine |
| `liste.html` | Liste de mariage ou cagnotte |
| `faq.html` | Questions fréquentes |
| `rsvp.html` | Formulaire de réponse (Tally, formulaire `obWpg1`) |

Styles : `assets/css/style.css`. Scripts : `assets/js/site.js`. Photos : `assets/photos/` (voir le README de ce dossier).

## Mot de passe

Le site est protégé par un mot de passe « de courtoisie » : il évite que le site soit lu par n'importe qui, mais le code source reste public sur GitHub. N'y mettez donc rien de vraiment confidentiel (codes, numéros personnels, adresses privées).

Le mot de passe n'est pas écrit ici, car ce repo est public : il figure sur le faire-part. Majuscules et accents sont ignorés à la saisie.

Pour le changer, calculer l'empreinte SHA-256 du nouveau mot de passe écrit en minuscules sans accents, puis la coller dans `assets/js/site.js` (constante `EMPREINTE`). Changer aussi la clé `CLE` (et la même clé dans le petit script en tête de chaque page) pour que les visiteurs déjà entrés retapent le nouveau mot de passe :

```sh
printf '%s' 'nouveaumotdepasse' | shasum -a 256
```

Lien qui ouvre le site sans taper le mot de passe (pratique pour un QR code sur le faire-part) :
`https://<adresse-du-site>/?code=<mot de passe>`

## Nom de domaine (Porkbun)

1. Dans GitHub : Settings > Pages > Custom domain, saisir le domaine (ex. `www.exemple.fr`), puis cocher « Enforce HTTPS » une fois le certificat prêt.
2. Dans Porkbun, DNS du domaine :
   - 4 enregistrements `A` sur le domaine nu : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 enregistrement `CNAME` : `www` vers `benjamh681.github.io`

## À compléter

- Horaires du yoga et du cardio (samedi matin) et du brunch (dimanche)
- Trains conseillés et navette éventuelle depuis la gare
- Lien de la cagnotte ou de la liste
- Photos (`assets/photos/`)
- Numéro de contact pour le week-end
