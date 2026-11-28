// Identifiants AdMob.
//
// Par défaut, l'application utilise les identifiants de TEST officiels de
// Google : les pubs s'affichent avec la mention « Test Ad » et ne rapportent
// rien. C'est obligatoire pendant le développement (cliquer sur ses propres
// vraies pubs peut faire suspendre le compte AdMob).
//
// Pour la version publiée :
//   1. Créez l'application dans AdMob (une fois Android, une fois iOS).
//   2. Créez 3 blocs d'annonces par plateforme : Bannière, Interstitiel,
//      Avec récompense.
//   3. Collez les identifiants ci-dessous (ca-app-pub-XXXXXXXX/YYYYYYYY).
//   4. Compilez avec : --dart-define=REAL_ADS=true
// L'identifiant d'APPLICATION (avec un « ~ ») se met, lui, dans
// android/gradle.properties et ios/Runner/Info.plist (voir PUBLIER.md).

import 'dart:io' show Platform;

const bool kRealAds = bool.fromEnvironment('REAL_ADS');

class _Ids {
  const _Ids(this.banner, this.interstitial, this.rewarded);
  final String banner;
  final String interstitial;
  final String rewarded;
}

// ---- À REMPLIR avec vos identifiants AdMob -------------------------------
const _androidProd = _Ids(
  'ca-app-pub-0000000000000000/0000000000', // Bannière Android
  'ca-app-pub-0000000000000000/0000000000', // Interstitiel Android
  'ca-app-pub-0000000000000000/0000000000', // Avec récompense Android
);
const _iosProd = _Ids(
  'ca-app-pub-0000000000000000/0000000000', // Bannière iOS
  'ca-app-pub-0000000000000000/0000000000', // Interstitiel iOS
  'ca-app-pub-0000000000000000/0000000000', // Avec récompense iOS
);
// ---------------------------------------------------------------------------

// Identifiants de test officiels de Google (ne pas modifier).
const _androidTest = _Ids(
  'ca-app-pub-3940256099942544/9214589741',
  'ca-app-pub-3940256099942544/1033173712',
  'ca-app-pub-3940256099942544/5224354917',
);
const _iosTest = _Ids(
  'ca-app-pub-3940256099942544/2435281174',
  'ca-app-pub-3940256099942544/4411468910',
  'ca-app-pub-3940256099942544/1712485313',
);

bool _filled(_Ids ids) => !ids.banner.contains('0000000000000000');

_Ids get _ids {
  final ios = Platform.isIOS;
  final prod = ios ? _iosProd : _androidProd;
  if (kRealAds && _filled(prod)) return prod;
  return ios ? _iosTest : _androidTest;
}

String get bannerUnitId => _ids.banner;
String get interstitialUnitId => _ids.interstitial;
String get rewardedUnitId => _ids.rewarded;
bool get usingTestAds =>
    !(kRealAds && _filled(Platform.isIOS ? _iosProd : _androidProd));
