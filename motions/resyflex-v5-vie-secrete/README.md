# Motion ResyFlex v5 — « La vie secrète d'une réservation »

Vidéo verticale **49 s**, 1080×1920, 30 i/s : [`ResyFlex_VieSecrete.mp4`](ResyFlex_VieSecrete.mp4).

Une **mascotte de marque** : une petite sphère lumineuse orange, avec des yeux qui clignent et regardent où elle va. C'est ResyFlex en personne. Elle naît quand le voyageur appuie sur « Demander la disponibilité ». Elle porte ensuite la réservation d'un bout à l'autre et laisse derrière elle un **ruban de lumière** qui devient, à la fin, la signature de la marque. Aux moments de réussite (confirmation, scan validé), elle **devient verte** quelques instants.

Tourné en vraie 3D (Remotion + Three.js), dans un petit monde « en argile » à l'heure dorée. Musique et sons réels (Mixkit).

## Le film
| Temps | Chapitre | Ce qu'on voit |
|---|---|---|
| 0–4,4 s | Titre | « La vie secrète d'une réservation ». Le doigt du voyageur appuie sur **« Demander la disponibilité »** (la vraie fiche du site) ; une étincelle sort du bouton. |
| 4,4–6,4 s | 01 | **Elle naît** : *pop !*, elle ouvre les yeux. « Elle naît de votre demande. » |
| 6,4–9,6 s | 02 | Elle file jusqu'à la maison du propriétaire et **cogne** son téléphone : « Nouvelle demande ». |
| 9,6–12,6 s | 03 | **Elle attend**, impatiente, en rebondissant sur le rythme ; une horloge se remplit : « 10 min max. » |
| 12,6–16,6 s | 04 | Le propriétaire accepte : **elle devient verte**, saute de joie, puis rapporte la confirmation au voyageur : « Disponibilité confirmée ! » |
| 16,8–19,8 s | 05 | Paiement de l'acompte : trois pièces sortent de l'écran, elle les enferme dans une **bulle-bouclier** qui la suit partout : « 30 % · conservé par ResyFlex jusqu'à votre arrivée ». |
| 20,9–24,8 s | 06 | **Elle fabrique le QR Code** : les modules sortent du sol en vague, elle saute dessus comme un tampon, le code s'envole jusqu'au téléphone. |
| 25–29 s | 07 | **Elle accompagne le voyageur** : son téléphone avance par bonds sur chaque temps de la musique, elle ouvre la route jusqu'à la résidence. |
| 29,2–31,2 s | 08 | **Elle déclenche le scan** : le téléphone du propriétaire scanne le QR, rayon rouge puis vert : « Arrivée validée ». Elle redevient verte. |
| 31,2–33,3 s | 09 | **Elle débloque l'acompte** : la bulle s'ouvre et les pièces entrent dans le **portefeuille ResyFlex du propriétaire** (« Acompte reçu · retrait possible à tout moment »). |
| 33,3–37,4 s | 10 | La porte s'ouvre, **elle apporte les clés** au voyageur, sourit… et **s'efface** en étincelles. |
| 37,4–41,6 s | Signature | La caméra s'élève jusqu'à la vue du ciel : tout le trajet apparaît, **le ruban de lumière** parcouru par un éclat. « Discrète. Rapide. Fiable. Toujours présente. » |
| 41,6–49 s | Fin | Les étincelles se rassemblent : **elle renaît**, au-dessus du nom ResyFlex. « Toujours là, à chaque réservation. » resy-flex.com · +225 01 01 01 46 04. Sur le dernier accord de la musique, **elle fait un clin d'œil**. |

Les faits viennent du site resy-flex.com : confirmation en 10 min maximum, acompte de 30 % (Mobile Money ou portefeuille ResyFlex) conservé par ResyFlex jusqu'à l'arrivée, QR Code scanné par le propriétaire à l'arrivée, paiement disponible sur le portefeuille ResyFlex du propriétaire.

## La mascotte
- **Personnage** : sphère orange brillante avec halo et lumière propre (elle éclaire ce qui l'entoure). Ses yeux clignent et suivent la caméra, sa direction, ou ce qu'elle surveille (le téléphone du propriétaire, le QR). Yeux « ^ ^ » et sourire quand elle est contente.
- **Animation cartoon** : elle s'étire dans le sens de la vitesse et s'écrase aux impacts (naissance, livraison, tampon, renaissance).
- **Couleur** : orange ResyFlex ; verte quand quelque chose réussit (acceptation, scan validé).
- **Le ruban** : sa trajectoire réelle, conservée en lumière du début à la fin. Il devient le motif de la marque dans le plan du ciel.

## Son
Musique « Games Worldbeat » (Bernardo R.), 116 BPM, montée sur les mesures : chaque chapitre tombe sur une mesure, les bonds du voyageur et l'impatience de la sphère sur les temps. La vraie fin du morceau est raccordée à la mesure 21 ; son dernier accord (45,7 s) tombe sur le clin d'œil.
87 effets, 53 sons Mixkit différents. On y entend notamment : pop et *boing* de naissance, notifications, horloge, pièces, bulle magique, bips du QR, tampon métallique, bonds, scanner, clés dans la serrure, poussière d'étoiles. −14 LUFS.

## Licences et crédits
- Musique : « Games Worldbeat », Bernardo R. — Mixkit *Stock Music Free License* (réseaux sociaux et pub en ligne ; pas TV/radio, CD/DVD, jeux vidéo).
- Effets : Mixkit *Sound Effects Free License*. Non redistribués dans le dépôt : `npm run sounds` les retélécharge.
- Polices : Poppins, Inter, Cormorant Garamond (OFL). Logo, capture de la fiche : resy-flex.com.

## Refaire / modifier
```
npm install
npm run sounds && npm run audio
npm run studio
npm run render      # sans GPU : remplacer --gl=angle par --gl=swangle
```
- `src/timeline.json` : tous les instants (image et son) et les textes des chapitres.
- `src/scene.ts` : trajectoires de la sphère, du téléphone et de la caméra.
- `src/world.tsx` : le monde 3D, la mascotte, le ruban.
- `src/screens.ts` : les écrans des téléphones.
- `src/Film.tsx` : titres, chapitres, carte finale.
