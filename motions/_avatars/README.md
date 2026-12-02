# Avatars des films ResyFlex

## Responsable Qualité : avatar 3D officiel
![planche](responsable_qualite_3d_planche.jpg)

Avatar 3D fourni par ResyFlex (style Bitmoji), utilisé tel quel. C'est **lui qui joue le Responsable Qualité dans toutes les vidéos de vérification**.

Retouches faites sur l'image d'origine (script `responsable_qualite_3d/make_avatar.py`) :
- détourage du fond jaune ;
- **vrai logo ResyFlex** (symbole + nom) à la place du logo d'origine, en suivant les plis du tissu ;
- virgule Nike effacée des baskets : pas de marque tierce dans une publicité ResyFlex ;
- versions **miroir** (logo toujours lisible) et **yeux fermés** (clignement) ;
- **médaillon** de tête : `qa_tete.png`.

### Tenues
Varier d'une vidéo à l'autre ; la couleur du logo s'adapte au vêtement.

| Fichier | Polo | Logo |
|---|---|---|
| `qa_blanc*.png` | blanc, col et manches verts (l'original) | symbole orange, « Resy » encre + « Flex » orange |
| `qa_orange*.png` | orange, liserés clairs | blanc |
| `qa_noir*.png` | noir, liserés orange | symbole orange, « Resy » blanc + « Flex » orange |

### Animation (Remotion) : `qa3d.tsx`
```tsx
<QA3D t={t} x={540} feetY={1760} h={1180} outfit="blanc" walk={[16.4, 17.9, 760]} />
```
- **Animation** : arrivée à petits pas (`walk` = début, fin, décalage de départ en px), respiration, léger balancement, clignement des yeux et ombre au sol.
- **Fichiers** : les images vont dans `public/img/avatar/`.
- **Médaillon** : `AvatarHead` affiche la tête dans un cercle.

Une seule pose existe pour l'instant (main au menton, bras croisés). D'autres poses (salut de la main, tablette en main, pouce levé, montrer du doigt), générées de la même façon, permettraient de varier les gestes.

## Les autres personnages
Propriétaires, voyageurs, gérante : ils doivent passer dans ce même style 3D. Il faut pour cela des images de chacun, générées comme celle-ci, sur fond uni. En attendant, les films v6 et v7 utilisent encore les personnages illustrés de `people.tsx`.
