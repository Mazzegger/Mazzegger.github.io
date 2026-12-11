# Montage ResyFlex v12 : « Comment ResyFlex vérifie ses annonces »

Montage de la vidéo face caméra fournie (`IMG_4475.MOV`, exportée de CapCut, 41 s). La prise et la voix sont celles d'origine. Tout l'habillage a été refait.

**Vidéos** (30 images/s, 40 s, son à −14 LUFS, le niveau standard des réseaux sociaux) :
- **vertical 9:16** (1080×1920), pour TikTok, Reels et Stories : [`ResyFlex_Verification_v12_9x16.mp4`](ResyFlex_Verification_v12_9x16.mp4)
- **4:5** (1080×1350), pour le fil Instagram et Facebook : [`ResyFlex_Verification_v12_4x5.mp4`](ResyFlex_Verification_v12_4x5.mp4)

Principe : peu d'éléments à la fois. Il y en a un seul à lire en plus des sous-titres, et il arrive sur le mot que dit la voix.

## Ce qui a été fait

### Image
- **Étalonnage** : léger, avec un peu plus de contraste et de couleur, une courbe douce, des ombres légèrement froides et des hautes lumières chaudes. Un grain fin uniformise les plans.
- **Fondu au noir de CapCut supprimé** (à 4 s) : chaque image du fondu est divisée par son opacité, ce qui retrouve l'image d'origine. Les toutes premières images, trop sombres, sont remplacées par une image propre.
- **Filigrane « CapCut »** : sur les plans du bureau et de la visite, un zoom ancré en bas le fait sortir du cadre.
- **Transitions floues de CapCut** : les plans du bureau et de la visite sont repris uniquement sur leurs parties nettes, avec un léger ralenti (de 10 à 25 %).
- **Caméra** : chaque plan face caméra a un lent travelling avant. Deux petits coups de zoom tombent sur « vérifications » et « contrôler ». Le film s'ouvre sur un léger recul.

### Sous-titres mot à mot
- Texte transcrit par Whisper (large-v3), relu, avec « ResyFlex » correctement écrit. Chaque mot est calé sur la voix.
- Une idée par ligne, sur une plaque sombre semi-transparente, en Poppins ExtraBold 60 px. Ils restent dans la zone sûre de TikTok, Reels et Shorts.
- Le mot prononcé s'allume en blanc. Les mots clés passent en orange ResyFlex (#F5901E) avec un léger rebond : conformité, vérifications, deux, en ligne, équipements, physique, plus loin, badge jaune, pré-vérification, badge vert.
- « conformité » est souligné d'un trait dessiné à la main au moment où il est dit.

### Mises en évidence
- **Les deux types de vérification** : deux pastilles numérotées, « 1 Vérification en ligne » et « 2 Vérification physique ». Elles arrivent sur « deux types », puis chacune reste en titre pendant sa partie.
- **Contrôle sur place** : une carte « État général / Environnement immédiat / Équipements » se coche ligne par ligne sur les mots de la voix.
- **Les badges** : les maquettes de téléphone de CapCut (fond en damier, cercle rouge) sont remplacées par de **vraies fiches de resy-flex.com**, filmées dans un téléphone :
  - « Holdinggroupe résidence 3 », badge jaune **Pré-vérifiée** ;
  - « RESIDENCE BOURGEOIS », badge vert **Vérifiée**.

  Le téléphone entre dès « Une résidence… », le temps de lire la fiche. Puis la caméra avance vers le badge, qui sort de l'écran et vient au premier plan. Le reste de la page s'assombrit et une ligne explique le badge, avec le texte du site : « Vérification effectuée en ligne », puis « Contrôle complet effectué sur place ».
- **Les badges sont redessinés à l'identique du site** (couleurs, bouclier, point, coins arrondis), à partir du code du composant `VerificationBadge` de resy-flex.com. Ils restent nets à n'importe quelle taille.
- **Phrase finale** : « Avec ResyFlex, ce que vous voyez est ce que vous trouvez ». Les mots montent un à un, « voyez » et « trouvez » sont en orange, et « trouvez » est souligné avec un petit impact.
- **Fin** : un panneau crème remonte. Le logo officiel se dévoile, puis viennent les deux badges et l'adresse **resy-flex.com**. Elle remplace l'animation de logo de CapCut.

### Son
- **Voix d'origine** isolée de la musique CapCut (Demucs), puis nettoyée : moins de bruit grave, plus de présence et de clarté, sifflantes adoucies, compression douce.
- **Musique** : « Close Up » (Mixkit). Elle est démarrée de façon que sa vraie fin tombe juste avant l'impact du logo, sans coupe. Elle descend automatiquement sous la voix et remonte pour la fin.
- **31 effets discrets**, chacun calé sur son animation (sur l'attaque ou le sommet du son, pas sur son début) : souffles sur les coupes et les changements de partie, petits « pops » sur les pastilles, clics sur les coches, scintillement et pop quand un badge sort de l'écran, impact sur « trouvez », montée puis impact sur le logo.

## Version 4:5
Ce n'est pas un recadrage du 9:16 : c'est le même film, avec le même minutage, le même son et les mêmes animations, mais chaque élément est replacé pour 1350 px de haut (`LAYOUTS` dans `src/kit.tsx`).
- **Cadrage** : le visage est remonté au tiers haut ; les plans de coupe sont centrés.
- **Pastilles** : au-dessus de la casquette.
- **Liste cochée** : un peu plus petite, elle prend la place de la pastille « 2 Vérification physique » pour ne jamais couvrir le visage.
- **Téléphone, badges, phrase finale et carton de fin** : redimensionnés et recentrés.
- **Sous-titres** : en bas, avec une marge de 80 px.

## Fabrication
| Étape | Outil | Fichier |
|---|---|---|
| Transcription mot à mot | faster-whisper large-v3 | `outils/transcrire.py` |
| Sous-titres (pages, mots clés) | Python | `outils/captions.py` → `src/captions.json` |
| Image propre et étalonnée | FFmpeg + NumPy | `outils/prepare_video.py` |
| Voix isolée et nettoyée | Demucs + FFmpeg | `outils/voix.sh` |
| Habillage et animation | Remotion 4 (React) | `src/Film.tsx`, `src/kit.tsx` |
| Bande son et mastering | NumPy + FFmpeg (loudnorm) | `outils/build_audio.py` |
| Images et planches de contrôle | Remotion, FFmpeg | `outils/stills.mjs`, `outils/planche.py` |

Pour refaire la vidéo :
```bash
npm i                                                       # remotion 4.0.547 (voir package.json)
python3 outils/prepare_video.py IMG_4475.MOV public/source.mp4
bash outils/voix.sh IMG_4475.MOV travail/
python3 outils/build_audio.py travail/voice_proc.wav close-up.mp3 sons_mixkit_48k/ public/audio/mix.wav
npm run render          # 9:16
npm run render:4x5      # 4:5
```

**Non inclus dans le dépôt :**
- `public/source.mp4` (166 Mo) : il se refait avec la commande ci-dessus.
- La musique et les effets Mixkit : leur licence interdit de les redistribuer seuls. Les identifiants Mixkit et les repères de chaque effet sont dans `outils/build_audio.py`.

## Sources et licences
- **Vidéo et voix** : la prise fournie par ResyFlex.
- **Fiches et badges** : captures de resy-flex.com (fiches publiques), et le logo officiel.
- **Polices** : Poppins et Inter (SIL Open Font License).
- **Musique et effets** : Mixkit (licence gratuite, usage commercial autorisé dans une vidéo, pas de redistribution des fichiers seuls).
