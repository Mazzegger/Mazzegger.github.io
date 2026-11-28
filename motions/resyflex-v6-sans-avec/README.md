# Film publicitaire ResyFlex v6 — « Sans ResyFlex / Avec ResyFlex »

Deux formats, 1 min 44, 30 i/s :
- **vertical 9:16** (1080×1920, réseaux sociaux) : [`ResyFlex_SansAvec.mp4`](ResyFlex_SansAvec.mp4) ;
- **horizontal 16:9** (1920×1080, YouTube) : [`ResyFlex_SansAvec_16x9.mp4`](ResyFlex_SansAvec_16x9.mp4). Même film, même son ; dans chaque moitié le personnage passe à gauche et le téléphone à droite, côte à côte.

**Écran partagé permanent** : à gauche 🔴 *Sans ResyFlex*, à droite 🟢 *Avec ResyFlex*. Le même voyageur part de la même situation, mais les deux histoires divergent. Tout est calé au mot près sur la voix off fournie (ElevenLabs, « Adrien »), transcrite avec horodatage. Les sous-titres suivent la voix, mot courant surligné. La moitié qui parle est éclairée ; l'autre reste visible, assombrie, et continue de jouer son contrepoint.

La durée (1 min 44 au lieu de 60 à 90 s) est celle de la voix off, qui dure 101 s.

## Les scènes
| Temps | 🔴 Sans ResyFlex | 🟢 Avec ResyFlex |
|---|---|---|
| 0–7 s | Même voyageur, même téléphone. Badge **VS** sur « deux expériences complètement différentes ». | (identique) |
| 7–19 s | **La recherche** : annonces floues sur un réseau social, appel → « Pas de réponse », message → « Vu »… l'heure défile, goutte de stress. | (en attente) |
| 19–44 s | *Contrepoint* : « 3 heures plus tard… Désolé, c'est déjà occupé. » Il recommence ses recherches. | **Recherche** dans l'appli (vraies captures resy-flex.com), atouts ✔ photos pro, infos claires, équipements, localisation, résidences vérifiées. **Dates**, « Demander la disponibilité ». La propriétaire reçoit **la notification ResyFlex puis le SMS** et confirme ; « Votre résidence est disponible ». |
| 45–55 s | **Le paiement** : transfert d'argent… reçu, confirmation, facture : *aucun*. « Paiement reçu ? » « Réservation confirmée ? » « Arnaque ? » | (en attente) |
| 55–65 s | (en attente) | **Paiement sécurisé** : animation bouclier et cadenas, puis arrivent automatiquement la confirmation, la facture et le QR Code d'arrivée. |
| 65–87 s | *Contrepoint* : « Je ne vois pas votre paiement… » « Mais j'ai payé ! » « Montrez-moi une preuve. » Galerie de captures d'écran, tension. | **Jour du séjour** : la gérante accueille (« Bienvenue ! »), QR Code présenté, scan depuis l'espace partenaire, « Réservation authentifiée », acompte débloqué sur le portefeuille ResyFlex, solde réglé, **remise des clés**, « Bon séjour ! ». |
| 88–97 s | **Résultat** : voyageur *frustré*, propriétaire *méfiant* ; l'écran s'assombrit. | Le voyageur profite de la résidence ; tableau de bord du propriétaire (réservation terminée, paiement sécurisé). **Une ligne lumineuse verte relie les deux téléphones.** |
| 97–104 s | La moitié gauche s'efface. | Toute la lumière passe à droite : **le symbole ResyFlex s'assemble**, nom officiel, « Liberté, Confort et Sérénité » (au rythme de la voix), resy-flex.com, +225 01 01 01 46 04. |

## Son
- Voix off fournie par le client, placée telle quelle.
- Musique « Talent in the Air » (Diego Nava), 122 BPM. Elle est montée pour que sa **coupure sans basse couvre exactement les doutes** de la réservation classique (45–55 s). Elle **repart sur « Avec ResyFlex, le paiement de l'acompte est sécurisé »** et sa fin calme accompagne la conclusion. Elle est baissée automatiquement de 9 dB sous la voix.
- 87 effets, 38 sons Mixkit différents : tonalité d'appel, message, horloge, battements de cœur, notifications, SMS, frappe, papier, scanner, pièces, clés, sonnette, impact final. −14 LUFS.

## Licences et crédits
- Voix off : fournie par le client (ElevenLabs).
- Musique : « Talent in the Air », Diego Nava — Mixkit *Stock Music Free License* (réseaux sociaux et pub en ligne ; pas TV/radio, CD/DVD, jeux vidéo).
- Effets : Mixkit *Sound Effects Free License*, non redistribués ici : `npm run sounds` les retélécharge.
- Captures de l'appli, logo, photo de résidence : resy-flex.com. Personnages et écrans « classiques » dessinés pour le film (aucune vraie marque).

## Refaire / modifier
```
npm install
npm run sounds && npm run audio
npm run studio
npm run render            # 9:16
npm run render:youtube    # 16:9
```
`src/kit.tsx` : tous les instants (calés sur la voix). `src/sides.tsx` : les deux histoires. `src/people.tsx` : les personnages (expressions, gestes). `src/phone.tsx` : les écrans. `src/Film.tsx` : écran partagé, sous-titres, final (mises en page portrait et paysage). `src/yt.tsx` : la version 16:9. `src/captions.json` : la transcription horodatée.
