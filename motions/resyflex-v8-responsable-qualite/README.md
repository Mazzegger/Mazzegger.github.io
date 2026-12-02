# Motion ResyFlex v8 — « Votre Responsable Qualité »

Présentation ultra dynamique du Responsable Qualité ResyFlex, joué par l'avatar 3D officiel (voir `motions/_avatars/`). 36 s, 30 i/s, deux formats :
- **vertical 9:16** (1080×1920) : [`ResyFlex_ResponsableQualite_9x16.mp4`](ResyFlex_ResponsableQualite_9x16.mp4) ;
- **horizontal 16:9** (1920×1080) : [`ResyFlex_ResponsableQualite_16x9.mp4`](ResyFlex_ResponsableQualite_16x9.mp4).

Tout est calé sur la musique (124 BPM) : un mot, un geste ou une coche par temps, et une transition par mesure.

## Déroulé
| Temps | Scène |
|---|---|
| 0–4 s | **Accroche** : un mot-flash par temps, avec fond de couleur et effet glitch. RESYFLEX · VÉRIFIE · INSPECTE · CONTRÔLE · CERTIFIE · RASSURE · VOS RÉSIDENCES. |
| 4–8 s | **Révélation** : l'avatar surgit en « sticker », avec rayons, confettis et secousse. « VOTRE RESPONSABLE QUALITÉ » claque lettre par lettre, puis la pastille ResyFlex arrive. |
| 8–15,6 s | **Sa mission**, une mesure chacune, avec changement de tenue à chaque fois (blanc, orange, noir, blanc) : *Il se déplace* (visite sur place) · *Il inspecte* (chaque pièce, chaque détail) · *Il vérifie* (photos conformes à la réalité) · *Il certifie* (le badge « Vérifiée »). Puis « 13 POINTS DE CONTRÔLE » clignote sous la montée. |
| 15,6–23,4 s | **Le drop** : flash blanc. Les 13 points de contrôle tombent un par temps, avec compteur 01 → 13 et tampon « 13 / 13 VALIDÉS ». |
| 23,4–27,3 s | **La récompense** : la médaille « Vérifiée » avec rayons et confettis dorés. « Le badge Vérifiée · Il inspire confiance ». |
| 27,3–31,1 s | **Ses valeurs** : RIGUEUR. · TRANSPARENCE. · CONFIANCE. (texte défilant en fond, l'avatar change de tenue). |
| 31,1–36,6 s | **Final** : le trio d'avatars (noir, blanc, orange), le symbole ResyFlex qui s'assemble, « Votre Responsable Qualité », « Liberté, Confort et Sérénité », resy-flex.com. |

## Son
- Musique « House Fest » (Alejandro Magaña), 124 BPM, avec son vrai drop à 15,65 s.
- 64 effets (22 sons Mixkit) : glitchs de l'accroche, impacts, whooshes de transition, montée avant le drop, coches, chœur et étincelles de la médaille.
- −14 LUFS.

## Licences et crédits
- Musique : « House Fest », Alejandro Magaña — Mixkit *Stock Music Free License* (réseaux sociaux et pub en ligne ; pas TV/radio, CD/DVD, jeux vidéo).
- Effets : Mixkit *Sound Effects Free License*, non redistribués : `npm run sounds` les retélécharge.
- Avatar 3D : fourni par ResyFlex (vrai logo ResyFlex posé sur le polo).

## Refaire / modifier
```
npm install
npm run sounds && npm run audio
npm run render            # 9:16
npm run render:youtube    # 16:9
```
Tout est dans `src/Promo.tsx` : la grille musicale (`B(mesure)`, `bt(temps)`), les scènes et l'avatar « sticker ».
