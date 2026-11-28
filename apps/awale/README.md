# Awalé : le jeu des graines

Jeu d'awalé (variante abapa) pour Android et iOS, écrit en Flutter, financé par Google AdMob.

➡️ **Pour publier l'application et activer les revenus : [PUBLIER.md](PUBLIER.md).**
➡️ Textes et visuels des stores : [store/FICHE_STORE.md](store/FICHE_STORE.md).

## Fonctionnalités

- Contre l'ordinateur : 4 niveaux (Débutant, Amateur, Confirmé, Maître), IA alpha-bêta calculée dans un isolate.
- À deux sur le même téléphone (informations du joueur du haut retournées).
- Règles officielles abapa : semis anti-horaire, saut de la case de départ à 12 graines ou plus, prises de 2 ou 3 en chaîne, obligation de nourrir, grand chelem interdit, fin sur boucle.
- Animation graine par graine, sons de bois et de balafon (créés par synthèse, libres de droits), vibrations.
- Conseil du Maître, annulation, partie sauvegardée, statistiques, guide de départ, règles illustrées.
- 6 plateaux (1 gratuit, 5 à débloquer par vidéo).
- Publicités : bannière adaptative, interstitiel en fin de partie (au plus une fois toutes les 2 parties et 2 minutes, jamais pendant les 2 premières), vidéos avec récompense facultatives. Consentement RGPD/IDFA via Google UMP.

## Structure

```
lib/
  game/rules.dart        règles et état de partie (pur Dart, testé)
  game/ai.dart           IA négamax alpha-bêta, 4 niveaux
  game/controller.dart   déroulement d'une partie, animation, sauvegarde
  ads/                   AdMob (mobile) ou rien (web, tests)
  services/              réglages et sons
  ui/                    écrans, plateau, peintres
assets/                  polices (Baloo 2, OFL), sons, images
store/                   visuels et textes des stores
test/                    tests des règles, de l'IA et de l'interface
```

## Commandes

```bash
flutter pub get
flutter test
flutter run                                  # sur un téléphone branché
flutter build apk --release                  # APK de test
flutter build appbundle --release --dart-define=REAL_ADS=true
```

Identifiants AdMob : `lib/ads/ad_ids.dart` (blocs), `android/gradle.properties` et `ios/Runner/Info.plist` (identifiant d'application).
