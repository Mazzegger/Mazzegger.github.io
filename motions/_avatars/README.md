# Avatars des films ResyFlex

## Responsable Qualité : avatar 3D v2, 28 poses (tenue actuelle)
![poses](responsable_qualite_3d_v2/poses_planche.jpg)

C'est la tenue de référence depuis la v9 : polo blanc, col et manches orange, pantalon cargo gris, baskets blanches. Les deux planches d'origine sont fournies par ResyFlex (`planche_1.jpg`, `planche_2.jpg`). Elles ont été découpées en **28 poses** prêtes à animer, dans `responsable_qualite_3d_v2/poses/*.webp` (fond transparent).

Poses disponibles :
- **salut** : A11, B10 ;
- **mains ouvertes** (présenter) : A12, A29, B21 ;
- **pouce levé** : A10, B09 ;
- **montrer du doigt** : A19, B17, B22 ;
- **réfléchir** : A09 ;
- **bras croisés** : A08 ;
- **tablette** : A23 ;
- **téléphone** : B15 ;
- **QR code** : B18 ;
- **clés** : A17, B19 ;
- **panneau « Résidence Vérifiée »** : A21 ;
- **joie** : A24, B24 ;
- **surprise** : A26 ;
- **clin d'œil** : A28 ;
- **lunettes de soleil** : B20 ;
- **debout** : A07, B06 ;
- **marche** : B11 ;
- **course** : B12 ;
- **portrait** : A06.

Retouches (scripts dans `responsable_qualite_3d_v2/outils/`, chemins relatifs au dossier de travail d'origine) :
- **vrai logo ResyFlex** à la place du logo illisible, sur toutes les poses où la poitrine est visible.
  - `logo3.py` traite les poses de face et de trois-quarts : le logo est compressé et incliné comme le torse.
  - `fix_side.py` traite la marche et la course.
- virgule Nike effacée des baskets ;
- `detect.py` repère la tête de chaque pose ;
- `export.py` écrit les images et `poses.json`. Pour chaque pose, ce fichier donne la taille, le centre et le haut de la tête, la largeur de la tête et la position de la bouche (pli des lèvres, largeur, dents visibles ou non).

### Animation (Remotion) : `motions/resyflex-v9-presentation/src/presenter.tsx`
```tsx
<Presenter t={t} keys={[{t: 0.95, p: 'A11'}, {t: 2.35, p: 'A07'}, {t: 3.85, p: 'A12'}]} frameOf={(k) => ({x: 540, y: 1040, hw: 232, bottom: 1920})} />
```
- **Pose à pose** : une liste de gestes horodatés.
  - Fondu court avec rebond entre deux gestes.
  - Coupe avec léger zoom si le cadrage change.
- **Placement** : calé sur la tête, qui garde la même taille et la même place d'une pose à l'autre.
- **Mouvement continu** : respiration et balancement.
- **Bouche qui parle** : la mâchoire s'ouvre selon le volume de la voix (`mouth_env.json`).
- **Plans larges** : `Figure` affiche l'avatar en pied, avec son ombre (marche, course).

## Responsable Qualité : avatar 3D v1 (polo blanc à col vert, une seule pose)
![planche](responsable_qualite_3d_planche.jpg)

Avatar 3D fourni par ResyFlex (style Bitmoji), utilisé tel quel. Utilisé dans les films v7 et v8.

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

Une seule pose (main au menton, bras croisés) : pour les gestes, utiliser l'avatar v2 ci-dessus.

## Les autres personnages
Propriétaires, voyageurs, gérante : ils doivent passer dans ce même style 3D. Il faut pour cela des images de chacun, générées comme celle-ci, sur fond uni. En attendant, les films v6 et v7 utilisent encore les personnages illustrés de `people.tsx`.
