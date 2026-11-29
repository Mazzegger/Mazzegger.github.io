import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'ads/ad_service.dart';
import 'services/settings.dart';
import 'services/sound.dart';
import 'theme/app_theme.dart';
import 'ui/home_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  LicenseRegistry.addLicense(() async* {
    final ofl = await rootBundle.loadString('assets/fonts/OFL.txt');
    yield LicenseEntryWithLineBreaks(['Baloo 2 (police)'], ofl);
  });
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: AppColors.sand,
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );
  await AppSettings.load();
  runApp(const AwaleApp());
  // Sons et musique chargés en arrière-plan : l'accueil s'affiche tout de suite.
  unawaited(SoundService.instance.init());
  // Consentement (RGPD) puis pubs, une fois l'interface affichée.
  WidgetsBinding.instance.addPostFrameCallback(
    (_) => AdService.instance.init(),
  );
}

class AwaleApp extends StatelessWidget {
  const AwaleApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Awalé',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(),
      locale: const Locale('fr'),
      supportedLocales: const [Locale('fr')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: const HomeScreen(),
    );
  }
}
