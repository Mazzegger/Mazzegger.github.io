# Film publicitaire ResyFlex v7 — « Le parcours de vérification »

1 min 17, 30 i/s, deux formats :
- **vertical 9:16** (1080×1920, réseaux sociaux) : [`ResyFlex_Verification_9x16.mp4`](ResyFlex_Verification_9x16.mp4) ;
- **horizontal 16:9** (1920×1080, YouTube) : [`ResyFlex_Verification_16x9.mp4`](ResyFlex_Verification_16x9.mp4).

Le parcours complet d'une résidence, de la demande de vérification jusqu'au badge **« Vérifiée »**. Le badge est traité comme une récompense prestigieuse : une médaille or et verte qui se pose sur la fiche. Ton premium, lumineux et chaleureux, interface fidèle au site resy-flex.com. Une frise du parcours en haut de l'écran (Demande → Visite → Inspection → Vérifiée) avance tout au long du film.

## Les scènes
| Temps | Scène | Ce qu'on voit |
|---|---|---|
| 0–6 s | Ouverture | « ResyFlex présente — Le parcours de vérification ». |
| 6–16 s | **La décision** | Le propriétaire consulte sa fiche : « Cette résidence n'est pas encore vérifiée. » Il réfléchit, puis appuie sur **« Demander une vérification »**. C'est sur ce clic que la musique démarre vraiment. Un halo doré se propage, puis « Demande envoyée · visite planifiée ». |
| 16–24 s | **Le Responsable Qualité** | Il arrive à la résidence : c'est **l'avatar officiel du Responsable Qualité** (avatar 3D fourni par ResyFlex, voir `motions/_avatars/`), en polo blanc à col vert avec le vrai logo ResyFlex. Il arrive à petits pas devant la résidence, respire et cligne des yeux. On le retrouve ensuite en médaillon dans l'application, sur chaque point inspecté et dans la fiche du badge côté voyageur : « Bonjour ! Responsable Qualité ResyFlex. » — « Bienvenue ! ». Il ouvre l'application de vérification ResyFlex, et la check-list apparaît. |
| 24–46 s | **L'inspection** | 13 points contrôlés, un par mesure de musique : salon, chambre(s), cuisine, salle d'eau, climatisation, Wi-Fi, télévision, chauffe-eau, literie, équipements, sécurité, propreté générale, **conformité photos / réalité** (photo publiée et vue sur place, côte à côte). À chaque point : déclic d'appareil photo, coche verte animée, et la jauge avance jusqu'à 100 %. |
| 46–56 s | **La validation** | « Valider la vérification ». Un reflet lumineux traverse la fiche, la **médaille « Vérifiée »** apparaît en grand avec ses rayons, puis se pose sur la fiche : « Non vérifiée » devient « Vérifiée » et la fiche prend un liseré doré. « Résidence certifiée conforme aux standards ResyFlex. » |
| 56–68 s | **Le résultat** | « Quelques instants plus tard… » Un voyageur cherche à Abidjan ; le badge vert de la résidence attire son regard. Il parcourt les photos, puis ouvre le badge : « Contrôlée sur place par un Responsable Qualité ResyFlex · 13 points contrôlés ». Il appuie sur « Demander la disponibilité », le propriétaire reçoit la notification et sourit. |
| 68–77 s | **Conclusion** | « Plus de confiance · Plus de crédibilité · Plus de réservations », puis le symbole ResyFlex s'assemble. « Demandez votre vérification dès aujourd'hui », bouton « Demander une vérification », resy-flex.com, +225 01 01 01 46 04. |

La voix off fournie (19 s) commence sur le résultat. Chaque phrase tombe sur l'image qui lui correspond : « le badge Vérifié témoigne… » au moment où le voyageur ouvre le badge, et les trois « plus de… » sur les trois mots qui apparaissent. Elle est sous-titrée, mot courant surligné.

## Son
- Musique « Motivating Mornings » (Ahjay Stelino), 121 BPM, montée sur les mesures. Son intro douce s'achève sur le clic « Demander une vérification ». Les 13 coches tombent en rythme. La vraie fin du morceau est raccordée sur la conclusion, et la musique est baissée sous la voix.
- Sound design discret : 77 effets, 24 sons Mixkit (déclics d'appareil photo, tonalités de validation, éclat lumineux, impact feutré et chœur sur la médaille, notification, sonnette).
- −14 LUFS.

## Licences et crédits
- Voix off : fournie par le client (ElevenLabs).
- Musique : « Motivating Mornings », Ahjay Stelino — Mixkit *Stock Music Free License* (réseaux sociaux et pub en ligne ; pas TV/radio, CD/DVD, jeux vidéo).
- Effets : Mixkit *Sound Effects Free License*, non redistribués ici : `npm run sounds` les retélécharge.
- Logo, photos de résidences : resy-flex.com. Personnages et interfaces dessinés pour le film.

## Refaire / modifier
```
npm install
npm run sounds && npm run audio
npm run render            # 9:16
npm run render:youtube    # 16:9
```
`src/kit.tsx` : instants (sur la grille de la musique), liste des 13 points, mises en page 9:16 et 16:9. `src/Film.tsx` : les scènes. `src/ui.tsx` : interface ResyFlex, tablette de vérification, médaille. `src/people.tsx` : personnages.
