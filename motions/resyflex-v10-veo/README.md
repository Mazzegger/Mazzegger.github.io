# Motion ResyFlex v10 : le Responsable Qualité animé par Veo (en préparation)

Même film que la v9 (`../resyflex-v9-presentation/`), mais l'avatar est animé pour de vrai par Veo, l'IA vidéo de Google, avec la formule gratuite de Google Flow : gestes fluides, tête qui bouge, voix et lèvres synchronisées.

- `kit_flow/` contient :
  - les 13 images de départ (`plan_XX.png`) ;
  - le guide pas à pas avec le texte à coller pour chaque plan (`GUIDE.md`) ;
  - la position de la tête dans chaque image (`plans_geometrie.json`), qui sert à recaler les clips au montage.
- `outils/images_depart.py` refait les images de départ à partir de la bibliothèque de poses `../_avatars/responsable_qualite_3d_v2/`.

État : en attente des clips générés dans Flow. Ensuite, les étapes seront :
1. détourer le fond vert ou bleu ;
2. recaler sur la tête ;
3. transcrire la voix pour les sous-titres et le timing des écrans ;
4. refaire la musique et les effets ;
5. rendre en 9:16 et 16:9.
