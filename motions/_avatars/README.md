# Avatars des films ResyFlex

## Responsable Qualité (avatar officiel, style « Bitmoji »)
![planche](responsable_qualite_planche.jpg)

Personnage au rendu lisse et ombré, avec une grosse tête. Il est inspiré de la référence Bitmoji fournie par ResyFlex, mais entièrement redessiné : aucune image Snapchat n'est utilisée, car l'utilisation commerciale des Bitmoji est encadrée par Snap. C'est **lui qui joue le Responsable Qualité dans toutes les vidéos de vérification**.

Ses traits :
- peau brun chaud ;
- coupe courte bouclée, contours nets au front, côtés dégradés ;
- sourcils épais et arqués, grands yeux bruns en amande ;
- fine moustache, bouc, liseré de barbe le long de la mâchoire.

## Tenues : le logo ResyFlex toujours bien visible
Varier la tenue d'une vidéo à l'autre. La couleur du logo suit celle du vêtement :

| Tenue | Logo | Texte |
|---|---|---|
| `orange` | symbole blanc | « ResyFlex » en blanc |
| `white` | symbole orange | « Resy » encre + « Flex » orange |
| `black` | symbole orange | « Resy » blanc + « Flex » orange |

Coupes : `polo` (col, boutons, logo sur la poitrine côté cœur) ou `tee` (t-shirt, grand logo centré).

## Utilisation (Remotion)
Le code est dans `people.tsx` (copie de référence), qui a besoin de `logo_mark_shapes.json` (le symbole officiel vectorisé).
- Personnage entier : `<Person who="qa" outfit="white" top="tee" m={moodAt([[0, 'smile']], t)} pose={poseAt([[0, 'hold']], t)} size={440} />`.
  - Humeurs : `neutral`, `smile`, `happy`, `surprised`, `worried`, `sad`, `frustrated`.
  - Gestes : `none`, `hold`, `wave`, `thumb`, `present`, `chin`.
  - Le logo reste lisible même si le personnage est retourné (`flip`).
- Médaillon (tête seule) : `<AvatarHead d={60} />`.
