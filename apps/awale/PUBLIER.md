# Publier Awalé et gagner de l'argent avec la publicité

Ce guide va de l'application terminée jusqu'aux premiers revenus. Les étapes marquées **(toi)** demandent ton compte ou ton paiement : je ne peux pas les faire à ta place. Pour tout ce qui est technique, demande-moi.

---

## 0. Ce qui est déjà prêt

- L'application complète, pour Android et iPhone (Flutter).
- Les publicités Google AdMob : bannière, publicité entre deux parties, vidéos avec récompense, et formulaire de consentement RGPD.
- Une version Android signée : `app-release.aab` pour le Play Store et `app-release.apk` pour tester sur ton téléphone. Elles affichent des **publicités de test**.
- L'icône, l'image de présentation, 8 captures pour Google Play et 8 pour l'App Store : dossier `store/`.
- Les textes de la fiche et les réponses aux questionnaires : `store/FICHE_STORE.md`.
- La page de l'application et sa politique de confidentialité, sur ton site GitHub Pages :
  - https://mazzegger.github.io/awale/
  - https://mazzegger.github.io/awale/confidentialite.html

  Ces pages seront en ligne une fois la branche fusionnée dans la branche principale du dépôt.

---

## 1. Tester sur ton téléphone Android (toi, 5 minutes)

1. Copie `app-release.apk` sur ton téléphone (WhatsApp vers toi-même, câble USB ou Google Drive).
2. Ouvre le fichier. Android demande d'autoriser l'installation depuis cette source : accepte.
3. Joue quelques parties. Les publicités affichent la mention « Test Ad » : c'est normal.

---

## 2. Créer ton compte AdMob et tes blocs d'annonces (toi, 20 minutes)

1. Va sur https://admob.google.com et connecte-toi avec ton compte Google. Renseigne ton pays (Côte d'Ivoire), ton fuseau horaire et ta devise.
2. **Applications > Ajouter une application** : plateforme **Android**, « L'application est-elle publiée ? » : **Non**, nom : `Awalé`.
3. Note l'**ID d'application**. Il ressemble à `ca-app-pub-1234567890123456~1234567890` (avec un `~`).
4. Dans cette application, crée **3 blocs d'annonces** :
   - **Bannière**, nom `Banniere`
   - **Interstitiel**, nom `Fin de partie`
   - **Avec récompense**, nom `Video bonus`, récompense : `1` `bonus`

   Note les 3 ID. Ils ressemblent à `ca-app-pub-1234567890123456/1234567890` (avec un `/`).
5. Recommence pour **iOS** si tu publies aussi sur iPhone.
6. **Confidentialité et messages** :
   - **RGPD** : crée un message, ajoute la politique de confidentialité ci-dessus, puis publie-le. C'est ce formulaire qui s'affiche aux joueurs européens.
   - **Message explicatif IDFA** (iOS) : crée-le et publie-le.
7. **Paiements** : renseigne ton adresse et tes informations fiscales (formulaire W-8BEN pour une personne hors des États-Unis). Google paie par virement bancaire une fois **100 $** de revenus atteints.

➡️ **Envoie-moi l'ID d'application et les 3 ID de blocs** (Android, puis iOS si besoin). Je les mets dans l'application et je recompile la version finale. Ces identifiants ne sont pas secrets.

Si tu préfères le faire toi-même, ils vont dans :
- `lib/ads/ad_ids.dart` : les 3 ID de blocs ;
- `android/gradle.properties` : ligne `ADMOB_APP_ID=` ;
- `ios/Runner/Info.plist` : clé `GADApplicationIdentifier`.

Puis compile avec `--dart-define=REAL_ADS=true` (voir section 7).

⚠️ **Ne clique jamais sur tes propres vraies publicités** : Google peut suspendre le compte. Pour tester, garde la version avec les publicités de test.

### Le fichier app-ads.txt

AdMob le demande pour éviter que d'autres utilisent ton compte. Une fois ton compte créé, AdMob t'affiche une ligne du type :

```
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

Envoie-la-moi : je crée le fichier `app-ads.txt` à la racine de ton site (https://mazzegger.github.io/app-ads.txt). Mets ensuite `https://mazzegger.github.io/awale/` comme site web dans la fiche du Play Store.

---

## 3. Publier sur Google Play (toi, avec mon aide)

1. Crée un compte développeur sur https://play.google.com/console : **25 $, une seule fois**. Google vérifie ton identité (pièce d'identité), ce qui peut prendre quelques jours.
2. **Créer une application** : nom `Awalé : le jeu des graines`, langue par défaut **Français**, type **Jeu**, **Gratuit**.
3. Remplis la **fiche principale** et les **questionnaires** avec `store/FICHE_STORE.md`, puis ajoute les visuels du dossier `store/`.
4. **Signature de l'application** : accepte la « signature d'application par Google Play » (proposée par défaut).
5. **Test fermé obligatoire** : les comptes personnels récents doivent faire tester l'application par **au moins 12 personnes pendant 14 jours** avant de pouvoir publier pour tout le monde.
   - **Tester > Test fermé > Créer une version** : envoie le fichier `.aab`.
   - Ajoute les adresses Gmail de 12 testeurs ou plus (famille, amis, groupe WhatsApp). Ils acceptent l'invitation par le lien de test, installent l'application et la gardent 14 jours.
6. Après 14 jours : **Production > Demander l'accès**, puis crée une version de production avec le `.aab` qui contient les **vrais identifiants AdMob**.
7. Validation par Google : en général de quelques heures à quelques jours.
8. Une fois l'application en ligne, retourne dans AdMob et **associe l'application au Play Store** (Applications > Paramètres de l'application > Associer).

### Ta clé de signature (très important)

Je t'ai remis deux fichiers : `upload-keystore.jks` et `cle_signature_infos.txt` (avec le mot de passe).
- Garde-les **en lieu sûr**, en 2 exemplaires (par exemple Google Drive et une clé USB).
- Ne les mets jamais sur GitHub et ne les partage pas.
- Il en faut une copie pour chaque mise à jour de l'application. En cas de perte, Google peut la remplacer (Play Console > Intégrité de l'application), mais c'est long.

---

## 4. Publier sur l'App Store (iPhone)

1. Compte Apple Developer : https://developer.apple.com/programs/ : **99 $ par an**.
2. Il faut un Mac pour compiler une application iPhone. Sans Mac, utilise **Codemagic** (https://codemagic.io, offre gratuite de 500 minutes par mois) : le fichier `codemagic.yaml`, à la racine du dépôt, est prêt.
   - Connecte Codemagic à ton dépôt GitHub.
   - Dans Codemagic : **Teams > Integrations > App Store Connect**, ajoute une clé d'API App Store Connect nommée `awale_asc`.
   - Dans App Store Connect, crée l'application avec l'identifiant `com.mazzegger.awale`.
   - Lance le workflow **« Awalé iOS »** : Codemagic compile, signe et envoie l'application sur TestFlight.
3. Remplis la fiche avec `store/FICHE_STORE.md` et les captures de `store/captures_app_store/`, puis soumets l'application à la validation d'Apple.

La partie iPhone n'a pas pu être compilée ici (il faut un Mac ou Codemagic) : prévois un premier essai sur TestFlight avant de soumettre.

---

## 5. Les mises à jour

Avant chaque nouvelle version, augmente le numéro dans `pubspec.yaml` : `version: 1.0.1+2`. Le chiffre après le `+` doit toujours augmenter. Demande-moi, je m'en occupe.

---

## 6. Faire venir des joueurs (c'est là que se font les revenus)

- **Partage** : envoie le lien du Play Store dans tes groupes WhatsApp et Facebook, et publie une courte vidéo d'une partie sur TikTok ou Instagram. Je peux préparer ces vidéos.
- **Avis** : l'application demande une note après 3 victoires. Les premières notes 5 étoiles de tes testeurs aident beaucoup.
- **Fiche** : les mots « awalé », « awale », « oware » et « mancala » sont dans le titre et la description, pour être trouvé dans les recherches.
- **Suivi** : dans AdMob, regarde le revenu pour 1000 impressions (eCPM) par pays. Dans la Play Console, regarde les installations et les désinstallations.
- **Dans la même famille** : une fois le premier jeu en ligne, les suivants vont plus vite (même compte, même méthode). C'est souvent en publiant plusieurs applications que les revenus deviennent intéressants.

---

## 7. Pour la partie technique (pour moi ou un développeur)

```bash
cd apps/awale
flutter test                                     # 19 tests : règles, IA, interface
flutter build apk --release                      # APK de test (publicités de test)
flutter build appbundle --release --dart-define=REAL_ADS=true   # version Play Store finale
```

- Signature Android : `android/key.properties` (non versionné) pointe vers `android/app/upload-keystore.jks`. Modèle :

  ```
  storePassword=…
  keyPassword=…
  keyAlias=upload
  storeFile=upload-keystore.jks
  ```

- Sans `REAL_ADS=true`, ou tant que `lib/ads/ad_ids.dart` contient les zéros, l'application utilise les identifiants de test de Google.
