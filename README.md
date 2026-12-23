# [Martinien Borgia Miemo · Portfolio](https://borgiamiemo.github.io/Portfolio/)

**[Voir le portfolio en ligne ↗](https://borgiamiemo.github.io/Portfolio/)** · [Expériences](https://borgiamiemo.github.io/Portfolio/#experience) · [Projets](https://borgiamiemo.github.io/Portfolio/#projects)

Site statique bilingue en HTML, CSS et JavaScript. Ouvrir `index.html` dans un navigateur pour consulter la version locale. Aucune compilation nécessaire.

## Ajouter un projet

Dans `assets/js/projects.js`, dupliquer un objet du tableau `projects` et séparer les objets par une virgule. Renseigner l’image, le lien, les outils et les deux versions du texte (`fr` et `en`). Les projets apparaissent dans l’ordre du tableau.

## Modifier le site

- Le contenu français et les attributs anglais se trouvent dans `index.html`.
- Les couleurs, les polices et les règles mobiles sont dans `assets/css/portfolio.css`.
- `assets/js/portfolio.js` gère la langue et le thème.
- `assets/js/gallery.js` affiche les projets. Garder les liens de secours de `#project-links` dans `index.html` à jour si les destinations changent.
- Lors d’une mise à jour des scripts ou du CSS, changer leur version `?v=` dans `index.html` pour éviter de réutiliser les anciens fichiers du cache.
- `assets/js/snake.js` dessine le serpent. Un clic, un toucher ou la touche Entrée sur le jeu permet de le nourrir.
