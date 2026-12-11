# ResyFlex — motion de présentation (v13)

Motion design de 36,5 s qui présente ResyFlex, sans voix off : typographie animée, vrais écrans du site, vraies photos de résidences, musique et effets sonores réels.

| Fichier | Format | Usage |
|---|---|---|
| `ResyFlex_Presentation_v13_9x16.mp4` | 1080 × 1920, 30 i/s | TikTok, Reels Instagram et Facebook, Stories |
| `ResyFlex_Presentation_v13_4x5.mp4` | 1080 × 1350, 30 i/s | fil Instagram et Facebook |

Les deux fichiers sont en H.264 (yuv420p, bt709) avec un son AAC 48 kHz. Le son est à −14 LUFS intégrés et ses crêtes sous −1 dBTP (norme des réseaux sociaux).

## Déroulé

Le montage suit la grille de la musique : un temps dure 0,726 s et une mesure 2,9 s. Chaque changement tombe sur un temps.

| Temps | Plan | Ce qu'on voit |
|---|---|---|
| 0 – 2,9 s | Accroche | « Un séjour en Côte d'Ivoire ? » ; 4 photos de résidences coupées sur les temps |
| 2,9 – 5,8 s | Logo | Pause de la musique : les 4 pièces du symbole s'assemblent ; sur le temps fort, le nom se dévoile, puis « Réservez en toute flexibilité. » |
| 5,8 – 11,6 s | **Trouvez.** | Vrai écran d'accueil : la barre de recherche sort de l'écran et « Abidjan » se tape ; la page défile ; une annonce sort de l'écran |
| 11,6 – 17,4 s | **Réservez.** | Étape 1 : confirmation du propriétaire en 10 min maximum (anneau). Étape 2 : acompte de 30 % par Mobile Money ou portefeuille ResyFlex, conservé jusqu'à l'arrivée |
| 17,4 – 20,3 s | **Séjournez.** | Étape 3 : le QR code de réservation est scanné à l'arrivée ; une coche valide l'arrivée |
| 20,3 – 23,2 s | Liberté. Confort. | Le symbole du logo s'ouvre sur une photo plein cadre, puis un filé vers une seconde photo |
| 23,2 – 26,1 s | **Sérénité.** | Raccord sur le mot, puis les deux badges du site : Pré-vérifiée (en ligne) et Vérifiée (sur place) |
| 26,1 – 29,0 s | **Propriétaire ?** | Vraie page partenaire, appui sur « Devenir partenaire » ; « Inscription gratuite, en quelques minutes » |
| 29,0 – 36,5 s | Fin | Logo officiel ; « resy-flex.com » se tape dans une barre d'adresse |

Les trois titres « Trouvez. Réservez. Séjournez. » reprennent le titre du site : « Trouvez, réservez et séjournez en Côte d'Ivoire ». Les mots « Liberté. Confort. Sérénité. » reprennent son slogan.

## Ce qui est réel

- **Écrans** : captures du site resy-flex.com en vue mobile (430 × 932, @3x), faites le 10/12/2026 avec `outils/capturer_site.cjs`. Rien n'est redessiné. La barre de recherche et la carte d'annonce agrandies sont des découpes de ces captures. « Abidjan » est la vraie saisie dans le vrai champ, révélée lettre par lettre.
- **Photos** : photos d'annonces publiées sur le site (Le Premium, Holdinggroupe résidences 6, 7 et 9, Résidence Prestige 1).
- **Textes** : tous les faits viennent du site, relus le 10/12/2026 sur les pages Accueil, À propos (« Comment ça marche », « Nos engagements ») et Partenaires :
  - confirmation en 10 min maximum ;
  - acompte de 30 % par Mobile Money ou portefeuille ResyFlex, le reste réglé à l'arrivée ;
  - acompte conservé par ResyFlex jusqu'à l'arrivée ;
  - arrivée validée par QR code ;
  - badges Pré-vérifiée et Vérifiée ;
  - inscription des propriétaires gratuite, en quelques minutes.

  Aucun avis, chiffre ou témoignage n'a été inventé.
- **Badges** : copie exacte du composant `VerificationBadge` du site (couleurs, pastille, bouclier).
- **Logo** : le fichier officiel (`logo-full.png`), utilisé tel quel. Le symbole animé est son tracé exact, en 4 pièces.
- **QR code** : c'est une illustration. Il mène simplement à https://resy-flex.com ; ce n'est pas un vrai QR de réservation.

## Son

- **Musique** : « Africa » d'Arulo (Mixkit, 82,65 BPM).
  - Le film commence à 23,44 s du morceau.
  - À 29,04 s du film, un raccord sur un début de phrase enchaîne avec la fin du morceau (75,71 s), pour que la carte finale tombe sur sa conclusion.
  - Fondu de fin à partir de 35,2 s.
- **Effets** : 41 sons réels Mixkit, chacun calé sur son animation, par exemple :
  - déclencheur photo sur chaque coupe de l'accroche ;
  - impact grave sur le logo ;
  - frappe au clavier pour « Abidjan » ;
  - pièces sur les 30 % ;
  - tonalité de validation sur le QR code ;
  - souffles sur les transitions.

  Écart mesuré entre chaque son ponctuel et son image : moins de 10 ms.

La licence Mixkit autorise l'usage dans des vidéos, y compris commerciales, mais pas la redistribution des fichiers sons. Le mixage et les sons ne sont donc pas dans ce dossier. Pour les retrouver :
- la musique est « Africa » d'Arulo, numéro Mixkit 218 : `https://assets.mixkit.co/music/218/218.mp3` ;
- les effets sont les numéros cités dans `outils/build_audio.py`, par exemple `https://assets.mixkit.co/active_storage/sfx/563/563-preview.mp3`, convertis en WAV 48 kHz.

## Contrôle qualité

Il y a eu trois passes de critique, chacune sur des planches contact (une image toutes les 0,5 s), des bandes de transition (une image toutes les 0,05 à 0,1 s) et une planche à taille de téléphone.

Défauts corrigés entre les passes :
- le titre « Propriétaire ? » restait affiché sur la carte de fin ;
- la saisie dans la recherche était illisible : la barre sort maintenant de l'écran, agrandie ;
- l'annonce et la page partenaire restaient trop statiques ;
- un trait orange réapparaissait au changement d'étape ;
- le cadre du QR code était vide pendant quelques images ;
- les effets étaient trop faibles sous la musique ;
- le déclencheur photo arrivait 140 ms après la coupe.

Notes finales (sur 10) :

| Critère | Note |
|---|---|
| Accroche | 8,5 |
| Lisibilité sur téléphone | 8,5 |
| Qualité du mouvement | 8 |
| Variété | 8,5 |
| Fidélité à la marque | 9 |
| Synchro du son | 8,5 |

## Refaire la vidéo

```bash
npm install
# images : captures du site, puis découpes
node outils/capturer_site.cjs            # dans un dossier vide : home_top.png, home_search.png, home_best.png, home_nonav.png, partner_top.png…
python3 outils/preparer_images.py <captures> <photos> public/img
# son : musique Mixkit m218.mp3 et effets Mixkit en WAV 48 kHz
python3 outils/build_audio.py m218.mp3 <dossier_sons_wav> public/audio/mix.wav
# vidéo
npm run render          # 9:16
npm run render:4x5      # 4:5
# contrôle
COMP=Presentation45 node outils/stills.mjs 7 13.3 25.5
python3 outils/planche.py ResyFlex_Presentation_v13_9x16.mp4 planche.jpg 0.5 150
```

Structure :
- `src/Film.tsx` contient le film, fonction pure du temps, avec les temps forts dans `T`.
- `src/kit.tsx` contient les outils : ressorts, zoom logarithmique, texte qui roule, badges, symbole du logo, et la mise en page par format (`LAYOUTS` : même minutage en 9:16 et en 4:5, positions propres à chaque format).
