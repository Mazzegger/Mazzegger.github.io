import 'package:material_ui/material_ui.dart';

import 'ad_service_stub.dart'
    if (dart.library.io) 'ad_service_mobile.dart'
    as impl;

/// Tout ce que le jeu demande aux publicités. L'implémentation mobile
/// utilise Google AdMob ; sur le web (aperçu) et en test, rien ne s'affiche.
abstract class AdService {
  static AdService instance = impl.createAdService();

  /// Consentement (RGPD / iOS) puis initialisation du SDK.
  Future<void> init();

  /// Vrai si l'utilisateur doit pouvoir rouvrir ses choix de confidentialité
  /// (obligatoire en Europe : bouton dans les réglages).
  bool get privacyOptionsRequired;
  Future<void> showPrivacyOptions();

  /// Une vidéo avec récompense est-elle prête ?
  bool get rewardedReady;

  /// Affiche une vidéo avec récompense. Renvoie `true` si la récompense est
  /// acquise. Si aucune vidéo n'est disponible (hors ligne, pas de
  /// consentement…), renvoie [grantIfUnavailable].
  Future<bool> showRewarded({bool grantIfUnavailable = true});

  /// À appeler à une pause naturelle (fin de partie). Affiche un
  /// interstitiel seulement si la fréquence le permet.
  Future<void> maybeShowInterstitial();

  /// Bannière adaptative en bas d'écran (hauteur 0 si aucune pub).
  Widget banner();
}

/// Aucune publicité (web, tests).
class NoAdService implements AdService {
  @override
  Future<void> init() async {}
  @override
  bool get privacyOptionsRequired => false;
  @override
  Future<void> showPrivacyOptions() async {}
  @override
  bool get rewardedReady => false;
  @override
  Future<bool> showRewarded({bool grantIfUnavailable = true}) async =>
      grantIfUnavailable;
  @override
  Future<void> maybeShowInterstitial() async {}
  @override
  Widget banner() => const SizedBox.shrink();
}
