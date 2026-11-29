import 'dart:async';
import 'dart:io' show Platform;

import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:material_ui/material_ui.dart';

import '../services/sound.dart';
import 'ad_ids.dart';
import 'ad_service.dart';

AdService createAdService() =>
    (Platform.isAndroid || Platform.isIOS) ? AdMobService() : NoAdService();

class AdMobService implements AdService {
  bool _started = false;
  bool _privacyRequired = false;
  final _ready = ValueNotifier<bool>(false);

  InterstitialAd? _interstitial;
  RewardedAd? _rewarded;
  bool _loadingInterstitial = false;
  bool _loadingRewarded = false;

  // Fréquence des interstitiels : jamais pendant les 2 premières parties,
  // puis au plus une fois toutes les 2 parties et toutes les 2 minutes.
  int _breaks = 0;
  int _breaksSinceLast = 0;
  DateTime _lastShown = DateTime.fromMillisecondsSinceEpoch(0);
  static const _minGap = Duration(minutes: 2);

  @override
  Future<void> init() async {
    final done = Completer<void>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () {
        ConsentForm.loadAndShowConsentFormIfRequired((FormError? error) async {
          await _startIfAllowed();
          if (!done.isCompleted) done.complete();
        });
      },
      (FormError error) async {
        debugPrint('Consentement : ${error.message}');
        await _startIfAllowed();
        if (!done.isCompleted) done.complete();
      },
    );
    // Si le consentement a déjà été donné lors d'une session précédente,
    // on peut démarrer tout de suite.
    unawaited(_startIfAllowed());
    return done.future.timeout(const Duration(seconds: 12), onTimeout: () {});
  }

  Future<void> _startIfAllowed() async {
    _privacyRequired =
        await ConsentInformation.instance
            .getPrivacyOptionsRequirementStatus() ==
        PrivacyOptionsRequirementStatus.required;
    if (_started) return;
    if (!await ConsentInformation.instance.canRequestAds()) return;
    _started = true;
    await MobileAds.instance.updateRequestConfiguration(
      RequestConfiguration(maxAdContentRating: MaxAdContentRating.pg),
    );
    await MobileAds.instance.initialize();
    _ready.value = true;
    _loadInterstitial();
    _loadRewarded();
  }

  @override
  bool get privacyOptionsRequired => _privacyRequired;

  @override
  Future<void> showPrivacyOptions() async {
    final done = Completer<void>();
    await ConsentForm.showPrivacyOptionsForm((FormError? e) async {
      await _startIfAllowed();
      done.complete();
    });
    return done.future;
  }

  // ---------------------------------------------------------------- Interstitiel

  void _loadInterstitial() {
    if (!_started || _interstitial != null || _loadingInterstitial) return;
    _loadingInterstitial = true;
    InterstitialAd.load(
      adUnitId: interstitialUnitId,
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) {
          _loadingInterstitial = false;
          _interstitial = ad;
        },
        onAdFailedToLoad: (err) {
          _loadingInterstitial = false;
          debugPrint('Interstitiel non chargé : ${err.message}');
          Future.delayed(const Duration(seconds: 45), _loadInterstitial);
        },
      ),
    );
  }

  @override
  Future<void> maybeShowInterstitial() async {
    _breaks++;
    _breaksSinceLast++;
    final ad = _interstitial;
    if (ad == null) {
      _loadInterstitial();
      return;
    }
    if (_breaks < 3 || _breaksSinceLast < 2) return;
    if (DateTime.now().difference(_lastShown) < _minGap) return;

    final closed = Completer<void>();
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (ad) {
        ad.dispose();
        if (!closed.isCompleted) closed.complete();
      },
      onAdFailedToShowFullScreenContent: (ad, err) {
        ad.dispose();
        if (!closed.isCompleted) closed.complete();
      },
    );
    _interstitial = null;
    _breaksSinceLast = 0;
    _lastShown = DateTime.now();
    SoundService.instance.suspendMusic();
    await ad.show();
    await closed.future.timeout(const Duration(minutes: 2), onTimeout: () {});
    SoundService.instance.resumeMusic();
    _loadInterstitial();
  }

  // ---------------------------------------------------------------- Récompense

  void _loadRewarded() {
    if (!_started || _rewarded != null || _loadingRewarded) return;
    _loadingRewarded = true;
    RewardedAd.load(
      adUnitId: rewardedUnitId,
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) {
          _loadingRewarded = false;
          _rewarded = ad;
        },
        onAdFailedToLoad: (err) {
          _loadingRewarded = false;
          debugPrint('Vidéo récompensée non chargée : ${err.message}');
          Future.delayed(const Duration(seconds: 30), _loadRewarded);
        },
      ),
    );
  }

  @override
  bool get rewardedReady => _rewarded != null;

  @override
  Future<bool> showRewarded({bool grantIfUnavailable = true}) async {
    final ad = _rewarded;
    if (ad == null) {
      _loadRewarded();
      return grantIfUnavailable;
    }
    var earned = false;
    final closed = Completer<void>();
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (ad) {
        ad.dispose();
        if (!closed.isCompleted) closed.complete();
      },
      onAdFailedToShowFullScreenContent: (ad, err) {
        ad.dispose();
        earned = grantIfUnavailable;
        if (!closed.isCompleted) closed.complete();
      },
    );
    _rewarded = null;
    SoundService.instance.suspendMusic();
    await ad.show(onUserEarnedReward: (_, _) => earned = true);
    await closed.future.timeout(const Duration(minutes: 3), onTimeout: () {});
    SoundService.instance.resumeMusic();
    _loadRewarded();
    return earned;
  }

  // ---------------------------------------------------------------- Bannière

  @override
  Widget banner() => ValueListenableBuilder<bool>(
    valueListenable: _ready,
    builder: (context, ready, _) =>
        ready ? const _AdaptiveBanner() : const SizedBox.shrink(),
  );
}

class _AdaptiveBanner extends StatefulWidget {
  const _AdaptiveBanner();
  @override
  State<_AdaptiveBanner> createState() => _AdaptiveBannerState();
}

class _AdaptiveBannerState extends State<_AdaptiveBanner> {
  BannerAd? _ad;
  AdSize? _size;
  bool _loaded = false;
  int? _width;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final w = MediaQuery.sizeOf(context).width.truncate();
    if (w != _width) {
      _width = w;
      _load(w);
    }
  }

  Future<void> _load(int width) async {
    final size = await AdSize.getLargeAnchoredAdaptiveBannerAdSize(width);
    if (!mounted || size == null) return;
    await _ad?.dispose();
    setState(() {
      _size = size;
      _loaded = false;
    });
    final ad = BannerAd(
      adUnitId: bannerUnitId,
      size: size,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (_) {
          if (mounted) setState(() => _loaded = true);
        },
        onAdFailedToLoad: (ad, err) {
          ad.dispose();
          if (mounted) setState(() => _size = null);
        },
      ),
    );
    _ad = ad;
    await ad.load();
  }

  @override
  void dispose() {
    _ad?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final size = _size;
    if (size == null) return const SizedBox.shrink();
    // L'espace est réservé dès que la taille est connue : la mise en page ne
    // saute pas quand la pub arrive (évite les clics accidentels).
    return SafeArea(
      top: false,
      child: SizedBox(
        width: size.width.toDouble(),
        height: size.height.toDouble(),
        child: _loaded && _ad != null ? AdWidget(ad: _ad!) : null,
      ),
    );
  }
}
