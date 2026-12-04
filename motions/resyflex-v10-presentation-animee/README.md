# Motion ResyFlex v10 : le Responsable Qualité présente ResyFlex, animé par l'IA

Même film que la v9 (`../resyflex-v9-presentation/`) : même texte, mêmes écrans, mêmes sous-titres, même musique et mêmes effets. La différence, c'est l'avatar : il n'enchaîne plus des poses fixes, il est **vraiment animé** par une IA vidéo. Il parle avec les lèvres synchronisées sur la voix, bouge la tête et les épaules, et ses mains font de vrais gestes : montrer du doigt, mains ouvertes, tablette, QR code, clés, salut, panneau « Résidence Vérifiée ». Le logo ResyFlex reste net sur son polo.

88 s, 30 i/s, deux formats :
- **vertical 9:16** (1080×1920) : [`ResyFlex_Presentation_anime_9x16.mp4`](ResyFlex_Presentation_anime_9x16.mp4). Le présentateur est en bas, les écrans au-dessus.
- **horizontal 16:9** (1920×1080) : [`ResyFlex_Presentation_anime_16x9.mp4`](ResyFlex_Presentation_anime_16x9.mp4). Le présentateur change de côté selon la partie (voyageurs ou propriétaires).

## Comment l'avatar est animé
1. **13 images de départ** (`kit_flow/plan_XX.png`), une par passage du texte. Ce sont des poses de la bibliothèque `../_avatars/responsable_qualite_3d_v2/`, sur fond vert (fond bleu pour le plan 12, où il tient un panneau vert). Le plan 11, la visite, est déjà placé dans un salon.
2. **13 extraits de la voix off**, découpés aux changements d'idée (`outils/segments.json`, `outils/decoupe_voix.py`). Le dernier est prolongé de silence jusqu'à la fin du film, pour que l'avatar reste vivant sur la carte finale.
3. **Wan 2.2 S2V** (« speech to video », modèle ouvert d'Alibaba) transforme chaque image + extrait de voix en vidéo 720×1280 à 30 i/s, où l'avatar dit ce texte. Il a été utilisé gratuitement, par l'espace public Hugging Face `Wan-AI/Wan2.2-S2V`. Les vidéos brutes sont dans `plans_ia/`.
4. **Détourage** (`outils/key_clips.py`) :
   - fond vert ou bleu retiré image par image, bords adoucis, reflets de couleur supprimés ;
   - export WebM VP9 avec transparence (`public/clips/`) ;
   - chaque plan est recalé au centième de seconde sur la voix du film, par corrélation du son : le modèle supprime environ 0,19 s au début de chaque extrait.
5. **Réparation du plan 9** (`outils/repare_plan09.py` → `plans_ia/wan_09_repare.mp4`) :
   - dans l'image de départ, l'épaule gauche manquait (fond vert entre le col et la main) ; quand la main descend, le modèle y faisait apparaître des éclaboussures orange et blanches ;
   - le script repeint l'épaule dans chaque image (poitrine blanche, haut de manche orange, contour arrondi), en suivant le léger mouvement du torse ; la main et le téléphone restent devant ;
   - regénérer le plan ne suffit pas : le modèle redonne la même vidéo pour les mêmes entrées.
6. **Montage** (`src/clips.tsx`, `src/Film.tsx`) : chaque plan est placé sur la tête de l'avatar, comme un tournage à deux caméras :
   - **plan moyen et gros plan** alternent aux changements d'idée, avec une coupe franche et un léger zoom qui se pose ;
   - chaque nouveau plan commence sur un cadrage différent de la fin du précédent ;
   - en 9:16, l'avatar couvre toute la largeur : ses bras ne sont jamais coupés au milieu de l'image ;
   - la visite de la résidence est montrée en plein écran en 9:16, et dans une carte verticale sur fond de salon flouté en 16:9.

Les plans courts (il court vers les propriétaires) restent ceux de la v9.

## Déroulé
Identique à la v9 (voir son README), avec ces plans animés :

| Plan | Temps | Ce qu'il dit | Geste de départ |
|---|---|---|---|
| 1 | 0,95–5,45 s | Bonjour ! Je suis le Responsable Qualité de ResyFlex. | face caméra |
| 2 | 5,45–12,2 s | Laissez-moi vous présenter ResyFlex… | mains ouvertes |
| 3 | 12,2–21,1 s | Vous êtes voyageur ? Résidences vérifiées, photos, informations | il montre du doigt |
| 4 | 21,1–28,4 s | dates, disponibilité, réponse en 10 minutes | tablette |
| 5 | 28,4–34,2 s | acompte de 30 % | pouce levé |
| 6 | 34,2–41,8 s | acompte conservé, QR Code | il montre le QR code |
| 7 | 41,8–45,9 s | solde, sérénité | bras croisés |
| 8 | 46,3–52,5 s | Vous êtes propriétaire ? Outil simple | il salue |
| 9 | 52,5–58,8 s | notification, SMS, confirmation | téléphone |
| 10 | 58,8–68,5 s | scan, acompte débloqué, retrait | il tend les clés |
| 11 | 68,5–72,2 s | Et moi, je viens vérifier votre résidence | il marche dans le salon |
| 12 | 72,2–77,3 s | badge Vérifiée | panneau « Résidence Vérifiée » |
| 13 | 77,3–88 s | ResyFlex. Liberté, Confort, Sérénité. resy-flex.com | face caméra |

## Son
Bande son de la v9, sans changement : voix off Piper provisoire, musique « Games Worldbeat » montée sur les mesures, 123 effets Mixkit, −14 LUFS. Voir `../resyflex-v9-presentation/README.md`.

Pour une autre voix (ElevenLabs ou voix réelle), il faut, sur le même texte :
1. recaler les sous-titres de la v9 ;
2. redécouper les extraits ;
3. regénérer les 13 plans.

## Kit Google Flow (autre méthode)
`kit_flow/` contient les mêmes 13 images de départ et un guide pour faire animer l'avatar par Veo dans Google Flow, avec un compte Google gratuit (`kit_flow/GUIDE.md`). Veo fait aussi parler l'avatar lui-même, avec sa propre voix. `kit_flow/plans_geometrie.json` donne la position de la tête dans chaque image ; elle sert aussi au placement des plans Wan.

## Licences et crédits
- **Animation de l'avatar** : Wan 2.2 S2V (Alibaba, modèle sous licence Apache 2.0), via l'espace public Hugging Face `Wan-AI/Wan2.2-S2V`.
  - Les images de départ et les extraits de voix y ont été envoyés pour le calcul.
- **Avatar 3D** : fourni par ResyFlex.
  - Le logo d'origine a été remplacé par le vrai logo ResyFlex.
  - La virgule Nike a été effacée.
- **Musique et effets** : Mixkit (voir la v9). Ils ne sont pas redistribués ici ; `npm run sounds` les retélécharge.
- **Logo, photos et captures d'écran** : resy-flex.com.

## Refaire / modifier
```
npm install
npm run sounds && npm run audio      # bande son (scripts de la v9) → public/audio/mix.wav
npm run render                       # 9:16
npm run render:youtube               # 16:9
```
Regénérer les plans animés (gratuit, mais la file d'attente de l'espace public dépasse souvent une heure) :
```
python3 outils/decoupe_voix.py ../resyflex-v9-presentation/voix/voix_off_piper.flac outils/segments.json voix_plans/
python3 outils/generer_plans.py kit_flow voix_plans plans_ia        # ou seulement certains plans : … plans_ia 09 12
python3 outils/repare_plan09.py plans_ia/wan_09.mp4 plans_ia/wan_09_repare.mp4
python3 outils/key_clips.py plans_ia outils/segments.json kit_flow/plans_geometrie.json public/clips src/clips.json voix_plans/
```
`outils/images_depart.py` refait les images de départ de `kit_flow/` à partir de la bibliothèque de poses.
