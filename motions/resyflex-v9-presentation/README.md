# Motion ResyFlex v9 : le Responsable Qualité présente ResyFlex

Le Responsable Qualité (l'avatar 3D officiel, polo blanc à manches orange) présente **toute la plateforme ResyFlex**, comme lors d'une vraie présentation : il parle face caméra, avec la bouche synchronisée sur la voix, et fait des gestes qui changent à chaque idée (salut, montrer du doigt, pouce levé, mains ouvertes, tablette, QR code, clés, panneau « Résidence Vérifiée »…). À côté de lui, des écrans animés illustrent ce qu'il dit.

88 s, 30 i/s, deux formats :
- **vertical 9:16** (1080×1920) : [`ResyFlex_Presentation_9x16.mp4`](ResyFlex_Presentation_9x16.mp4). Le présentateur est en bas, les écrans au-dessus.
- **horizontal 16:9** (1920×1080) : [`ResyFlex_Presentation_16x9.mp4`](ResyFlex_Presentation_16x9.mp4). Le présentateur change de côté selon la partie (voyageurs ou propriétaires).

Sous-titres mot à mot incrustés (le mot prononcé est surligné), pour une lecture sans le son sur les réseaux sociaux.

## Déroulé
| Temps | Ce qu'il dit | À l'écran |
|---|---|---|
| 0–2,3 s | « Bonjour ! » | Ouverture orange avec le logo, il salue de la main. |
| 2,3–5,5 s | « Je suis le Responsable Qualité de ResyFlex. » | Son badge suspendu : vérification sur place, standards ResyFlex, votre confiance. |
| 5,5–12,4 s | « Laissez-moi vous présenter ResyFlex, la plateforme de réservation de résidences meublées en Côte d'Ivoire. » | Logo ResyFlex, application (recherche « Abidjan »), drapeau et villes de Côte d'Ivoire. |
| 12,4–21,1 s | **Voyageurs.** Résidences vérifiées sur place, photos fidèles, informations claires. | « Vous êtes voyageur ? », annonce avec badge Vérifiée et médaille, galerie de photos, fiche avec prix, quartier, équipements et conditions. |
| 21,1–28,4 s | Choix des dates, demande de disponibilité, réponse en 10 minutes maximum. | Calendrier dans l'application, bouton « Demander », discussion avec le propriétaire, chrono 10 minutes. |
| 28,4–37,6 s | Acompte de 30 % par Mobile Money ou portefeuille ResyFlex, conservé par ResyFlex jusqu'à l'arrivée. | Anneau 30 %, choix du paiement, bouclier et cadenas jusqu'à l'arrivée. |
| 37,6–45,4 s | Le jour J : QR Code, règlement du solde, séjour en toute sérénité. | Calendrier « 12 décembre », QR Code scanné, « Arrivée confirmée », solde réglé, « Sérénité ». |
| 45,4–46,4 s | — | Il traverse l'écran en courant : « PROPRIÉTAIRES ». |
| 46,4–52,5 s | **Propriétaires.** Un outil simple pour gérer ses biens et ses revenus. | « Vous êtes propriétaire ? », espace propriétaire, compteur de revenus du mois. |
| 52,5–58,7 s | Demandes par notification et SMS, confirmation en quelques secondes. | Téléphone : notification, SMS, bouton « Confirmer ». |
| 58,7–68,8 s | Scan du QR Code du voyageur, acompte débloqué sur le portefeuille, retrait à tout moment. | Scan, portefeuille + 36 000 FCFA, bouton « Retirer » vers Mobile Money. |
| 68,8–72,2 s | « Et moi, je viens vérifier votre résidence sur place. » | Il marche dans une résidence, la liste de contrôle se coche pièce par pièce. |
| 72,2–79 s | Le badge Vérifiée, qui rassure les voyageurs. | Grande médaille, annonce vérifiée, 5 étoiles, logo ResyFlex. |
| 79–82 s | « Liberté, Confort et Sérénité. » | Bras ouverts, les trois valeurs apparaissent autour de lui. |
| 82–88 s | « Rendez-vous sur resy-flex point com. » | Adresse resy-flex.com, clic, carte finale. |

## Comment l'avatar est animé
Animation **pose à pose**, comme en dessin animé : 28 poses de l'avatar (voir `motions/_avatars/responsable_qualite_3d_v2/`) s'enchaînent sur le texte de la voix, avec un geste par idée (48 gestes au total).

Entre deux gestes :
- un fondu très court, avec un petit rebond et un léger saut ;
- s'il change de cadrage (gros plan / plan moyen) ou de côté, une coupe franche avec un léger zoom.

En continu :
- **respiration** et léger balancement ;
- **bouche qui parle** : la mâchoire s'ouvre selon le volume de la voix, image par image (`mouth_env.json`).

Le placement est calé sur la tête, pour qu'elle reste à la même taille et à la même place d'une pose à l'autre.

Plans larges : il **court** vers les propriétaires et **marche** dans la résidence qu'il vérifie.

Code :
- `src/presenter.tsx` : le présentateur (placement, transitions, bouche, respiration).
- `src/Film.tsx` : la liste des gestes (`KEYS`), les cadrages et tous les écrans.

## Son
- **Voix off** : voix de synthèse française (Piper, voix « tom »), dans `voix/voix_off_piper.flac`. Texte dans `voix/script.txt`, temps de chaque phrase dans `voix/phrases.json`.
  - C'est une voix **provisoire**. Pour une voix plus naturelle (ElevenLabs ou voix réelle) sur le même texte, il faut recaler `src/captions.json` et `src/mouth_env.json` avec `outils/sous_titres_bouche.py`.
- **Musique** : « Games Worldbeat » (116 BPM), montée sur les mesures.
  - Une coupe de 7 mesures est cachée sous le whoosh de la course (45,6 s).
  - La vraie fin du morceau tombe ainsi sur la carte finale (84,4 s).
  - Elle descend automatiquement de 11 dB quand il parle.
- **Effets** : 123 effets (41 sons Mixkit), discrets, calés sur les animations.
  - Whooshes à chaque nouvel écran, pops des pastilles, clics sur les boutons.
  - Notification et SMS, scan, pièces de monnaie, coches de la visite, étincelles de la médaille et du logo, impact final.
  - Placement exact : `audio/placement_sfx.json`.
- Volume : −14 LUFS.

## Licences et crédits
- **Musique** : « Games Worldbeat », Bernardo R.
  - Licence Mixkit *Stock Music Free License* : réseaux sociaux et publicité en ligne. Pas de TV, radio, CD/DVD ni jeux vidéo.
- **Effets** : licence Mixkit *Sound Effects Free License*.
  - Ils ne sont pas redistribués dans ce dépôt ; `npm run sounds` les retélécharge.
- **Avatar 3D** : fourni par ResyFlex.
  - Le logo d'origine, illisible, a été remplacé par le vrai logo ResyFlex.
  - La virgule Nike a été effacée des baskets (pas de marque tierce dans une publicité ResyFlex).
- **Logo, photos et captures d'écran** : resy-flex.com.

## Refaire / modifier
```
npm install
npm run sounds && npm run audio   # télécharge les sons Mixkit puis fabrique public/audio/mix.wav
npm run render                    # 9:16
npm run render:youtube            # 16:9
```
La composition `PoseTest` (`src/Test.tsx`) affiche toutes les poses bouche fermée et ouverte, pour vérifier la bouche.
