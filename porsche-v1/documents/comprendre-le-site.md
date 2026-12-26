# Comprendre le site (version 1)

Pour l'ouvrir : double-clic sur `index.html`. Pas besoin d'Internet ni d'installation.

## Les dossiers

| Dossier | Contenu |
|---|---|
| `index.html`, `pages/` | Les 8 pages. Le HTML dit **ce qu'il y a** sur la page. |
| `css/style.css` | Un seul fichier de style, rangé par page (sommaire en haut). |
| `js/` | Un script par page, plus trois scripts partagés : `commun.js`, `donnees.js`, `scene3d.js`. |
| `js/lib/` | three.js, la bibliothèque 3D. Écrite par d'autres : on ne la modifie pas. |
| `modeles3d/`, `images/`, `polices/` | Les voitures 3D, les photos, la police. |

## Six idées à savoir expliquer

### 1. Une couleur repeint tout le site
Le CSS utilise quatre variables : `--peinture` (le fond), `--halo` (la lumière derrière la voiture), `--bord` (les bords de l'écran) et `--encre` (noir ou blanc).
Quand on clique sur une teinte, `commun.js` la mélange avec du blanc ou du noir pour fabriquer ces nuances, et toute la page suit.
Le fond n'est donc jamais la couleur exacte de la voiture : sinon, on ne la verrait plus.
Le script calcule la luminosité de la teinte pour choisir l'encre la plus lisible.
Le choix est gardé dans `localStorage`, une petite mémoire du navigateur.

### 2. Le titre passe derrière la voiture
Le `<canvas>` (la zone de dessin 3D) est transparent et posé par-dessus le `<h1>` avec `position: absolute`.

### 3. Le moteur est un calcul d'angles
Un cycle dure 2 tours, soit 720°. Avec 6 cylindres, il y a une explosion tous les 720 ÷ 6 = **120°**.
La position du piston vient du cosinus de l'angle et du théorème de **Pythagore** (la bielle est l'hypoténuse).
Voir la fonction `placer` dans `js/moteur.js`.

### 4. La course est une formule
Plus une voiture va vite, plus l'air la freine : la vitesse monte vite, puis de moins en moins.

    vitesse(t) = vitesse max × (1 − e^(−t / tau))

`tau` est calculé pour que la voiture atteigne 100 km/h dans son vrai temps.
C'est une simplification : pas de vitesses à passer, pas de pneus qui patinent.

### 5. Le quiz est un tableau de données
Chaque question est une ligne : la question, les réponses, l'explication.
La bonne réponse est toujours écrite en premier, puis le script mélange l'ordre.

### 6. Une carrosserie brillante est un miroir
Ce qui rend la voiture réaliste, c'est ce qui se reflète dedans.
La fonction `studio` de `js/scene3d.js` construit une pièce invisible : des murs sombres et cinq grandes lampes.
On la « photographie » dans six directions, et la carrosserie reflète cette image.
La peinture a deux couches, comme une vraie : la couleur dessous, un vernis lisse dessus (`clearcoat`).

## À toi de jouer (du plus facile au plus difficile)

1. Ajouter une question dans `js/quiz.js`. Le compte-tours va jusqu'à 10 : que faut-il changer d'autre ?
2. Ajouter une teinte dans la liste `TEINTES` de `js/commun.js`.
3. Changer le ralenti du moteur : `RALENTI` dans `js/moteur.js`.
4. Ajouter une étape à la visite 3D : `ETAPES` dans `js/visite.js` (`oeil` = où est la caméra, `cible` = ce qu'elle regarde).
5. Ajouter une date à l'histoire : copier un `<article>` et un lien de la frise dans `pages/historique.html`.
