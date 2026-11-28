# Motion ResyFlex v4 — « Un seul plan »

Vidéo verticale **51 s**, 1080×1920, 30 i/s : [`ResyFlex_UnSeulPlan.mp4`](ResyFlex_UnSeulPlan.mp4).

Un concept à part : **toute la vidéo est un seul plan continu, sans coupe** — un zoom infini de l’espace jusqu’à l’intérieur d’une vraie résidence, puis retour jusqu’au ciel, où **les lumières de la ville dessinent le symbole ResyFlex**. Réalisé en vraie 3D (Remotion + Three.js), musique et sons réels (Mixkit).

## Le plan
| Temps | Ce qu’on voit |
|---|---|
| 0–9,4 s | **L’espace.** Une Terre faite de 17 000 points lumineux (continents réels, Natural Earth) tourne dans les étoiles ; la Côte d’Ivoire s’allume en orange. « Quelque part en Afrique de l’Ouest… » |
| 9,4–13 s | **La plongée.** La caméra fond sur le pays ; ses 2 164 points de lumière ondulent depuis Abidjan puis se posent : le pays prend du relief. |
| 13–18 s | **Les villes.** 7 faisceaux de lumière jaillissent sur les villes où ResyFlex a des offres. « Sept villes. Résidences vérifiées sur place. » |
| 18–25,3 s | **Abidjan.** La caméra plonge dans le faisceau d’Abidjan et ressort au-dessus d’un plan lumineux de la ville (« Cocody · Riviera · Angré »). |
| 25,3–33,5 s | **Le drop.** Les immeubles jaillissent du sol en vague, au coucher du soleil ; traînées lumineuses des voitures, lagune. La caméra file entre les tours vers une fenêtre qui s’allume : badge « Vérifiée ». On traverse la fenêtre. |
| 33,5–40,3 s | **L’intérieur.** La vraie résidence (photo du site) ; les étapes ResyFlex apparaissent en hologrammes de verre : disponibilité en 10 min max., acompte 30 % (Mobile Money · Portefeuille ResyFlex), arrivée par QR Code. « Bienvenue chez vous. » |
| 40,3–45,5 s | **Le recul.** Sans coupe : la fenêtre, la tour, la ville qui passe à la nuit, la caméra monte jusqu’au zénith. |
| 45,5–51 s | **La révélation.** Sur le retour de la musique, les toits s’éteignent et seuls restent allumés ceux qui forment le symbole ResyFlex. Nom officiel, resy-flex.com, +225 01 01 01 46 04. |

**Comment le « seul plan » tient** : quatre mondes 3D raccordés par des correspondances exactes — les points de la Côte d’Ivoire sur le globe sont les mêmes que ceux de la carte ; la caméra entre dans le faisceau d’Abidjan et ressort de sa lumière ; la fenêtre de la tour *affiche* la photo de la résidence, si bien qu’en s’en approchant on y entre ; le recul repart du même cadrage.

**Le symbole dans la ville** : la ville est générée (≈ 6 000 immeubles) ; chaque immeuble sait s’il se trouve dans l’une des 4 formes du symbole ResyFlex (tracé du logo officiel à 99,9 %). De jour rien ne se voit ; la nuit, au moment de la révélation, seuls ces toits restent allumés.

## Son
Musique « A New Life » (Eugenio Mininni) : quasi-silence dans l’espace, montée pendant la plongée, **drop sur la naissance de la ville (25,3 s)**, et sa respiration suivie du retour sur la **révélation du symbole (45,46 s)**. 4 ambiances réelles (espace, souffle, ville au crépuscule, ville la nuit) + 49 effets (voitures, interrupteur de la fenêtre, hologrammes, clé, impacts…), 39 sons Mixkit différents. −14 LUFS, dynamique de cinéma.

## Licences et crédits
- Musique : « A New Life », Eugenio Mininni — Mixkit *Stock Music Free License* (réseaux sociaux et pub en ligne ; pas TV/radio, CD/DVD, jeux vidéo).
- Effets et ambiances : Mixkit *Sound Effects Free License*. Non redistribués dans le dépôt : `npm run sounds` les retélécharge.
- Géographie : Natural Earth (domaine public). Polices : Cormorant Garamond, Poppins, Inter (OFL). Logo, photo : resy-flex.com.

## Refaire / modifier
```
npm install
npm run sounds && npm run audio
npm run studio
npm run render      # sans GPU : remplacer --gl=angle par --gl=swangle (≈ 15 min)
```
`src/worlds.tsx` : les mondes 3D (globe, carte, ville) et les trajectoires de caméra ; `src/OnePlan.tsx` : titres, intérieur, raccords ; `src/timeline.json` : tous les instants (image et son).
