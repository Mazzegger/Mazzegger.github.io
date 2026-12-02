# Avatars des films ResyFlex

## Responsable Qualité (avatar officiel)
![planche](responsable_qualite_planche.jpg)

Dessiné d'après la photo d'un collaborateur de ResyFlex (la photo n'est pas versionnée ici). C'est **lui qui joue le Responsable Qualité dans toutes les vidéos de vérification**.

Ses traits :
- visage ovale allongé, peau brun foncé ;
- cheveux très courts ;
- barbe taillée le long de la mâchoire, moustache reliée ;
- sourcils droits, regard calme aux paupières mi-closes, lèvres pleines ;
- chemise noire à col, badge ResyFlex sur la poitrine.

## Utilisation (Remotion)
Le code est dans `people.tsx` (copie de référence ; chaque film en a sa copie dans `src/`).
- Personnage entier : `<Person who="qa" m={moodAt([[0, 'smile']], t)} pose={poseAt([[0, 'hold']], t)} size={440} />`.
  - Humeurs : `neutral`, `smile`, `happy`, `worried`, `sad`, `frustrated`, `angry`, `surprised`, `suspicious`.
  - Gestes : `none`, `hold` (tablette/téléphone), `wave`, `thumb`, `present`, `give`, `chin`, `phoneEar`, `headHand`.
- Médaillon (tête dans un cercle) : `<AvatarHead d={60} />`.
