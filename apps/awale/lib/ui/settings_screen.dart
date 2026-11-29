import 'package:flutter/foundation.dart';
import 'package:in_app_review/in_app_review.dart';
import 'package:material_ui/material_ui.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../ads/ad_service.dart';
import '../config.dart';
import '../services/settings.dart';
import '../services/sound.dart';
import '../theme/app_theme.dart';
import 'widgets/common.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});
  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  String _version = '';

  @override
  void initState() {
    super.initState();
    PackageInfo.fromPlatform()
        .then((i) {
          if (mounted) {
            setState(() => _version = '${i.version} (${i.buildNumber})');
          }
        })
        .catchError((_) {});
  }

  AppSettings get s => AppSettings.instance;

  void _set(void Function(AppSettings) f) => setState(() => s.update(f));

  bool get _canRate => kIsWeb
      ? false
      : (defaultTargetPlatform == TargetPlatform.android ||
            AppConfig.appStoreId.isNotEmpty);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Réglages')),
      body: WarmBackground(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
          children: [
            _Section('Jeu', [
              SwitchListTile(
                title: const Text('Musique'),
                secondary: const Icon(Icons.music_note_rounded),
                value: s.music,
                onChanged: (v) {
                  _set((x) => x.music = v);
                  SoundService.instance.syncMusic();
                },
              ),
              SwitchListTile(
                title: const Text('Effets sonores'),
                secondary: const Icon(Icons.volume_up_rounded),
                value: s.sound,
                onChanged: (v) => _set((x) => x.sound = v),
              ),
              SwitchListTile(
                title: const Text('Vibrations'),
                secondary: const Icon(Icons.vibration_rounded),
                value: s.haptics,
                onChanged: (v) => _set((x) => x.haptics = v),
              ),
              SwitchListTile(
                title: const Text('Montrer les coups possibles'),
                secondary: const Icon(Icons.highlight_rounded),
                value: s.showMoves,
                onChanged: (v) => _set((x) => x.showMoves = v),
              ),
              ListTile(
                leading: const Icon(Icons.speed_rounded),
                title: const Text('Vitesse du semis'),
                trailing: DropdownButton<AnimSpeed>(
                  value: s.speed,
                  underline: const SizedBox(),
                  items: [
                    for (final v in AnimSpeed.values)
                      DropdownMenuItem(value: v, child: Text(v.label)),
                  ],
                  onChanged: (v) => _set((x) => x.speed = v!),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.swap_horiz_rounded),
                title: const Text('Qui commence ?'),
                trailing: DropdownButton<FirstPlayer>(
                  value: s.firstPlayer,
                  underline: const SizedBox(),
                  items: [
                    for (final v in FirstPlayer.values)
                      DropdownMenuItem(value: v, child: Text(v.label)),
                  ],
                  onChanged: (v) => _set((x) => x.firstPlayer = v!),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.school_rounded),
                title: const Text('Revoir le guide de départ'),
                onTap: () {
                  _set((x) => x.tutorialDone = false);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text(
                        'Le guide s’affichera à la prochaine partie.',
                      ),
                    ),
                  );
                },
              ),
            ]),
            _Section('Confidentialité', [
              if (AdService.instance.privacyOptionsRequired)
                ListTile(
                  leading: const Icon(Icons.privacy_tip_rounded),
                  title: const Text('Mes choix publicitaires'),
                  subtitle: const Text('Modifier mon consentement'),
                  onTap: () => AdService.instance.showPrivacyOptions(),
                ),
              ListTile(
                leading: const Icon(Icons.policy_rounded),
                title: const Text('Politique de confidentialité'),
                trailing: const Icon(Icons.open_in_new_rounded, size: 20),
                onTap: () => launchUrl(
                  Uri.parse(AppConfig.privacyUrl),
                  mode: LaunchMode.externalApplication,
                ),
              ),
            ]),
            _Section('À propos', [
              if (_canRate)
                ListTile(
                  leading: const Icon(
                    Icons.star_rounded,
                    color: AppColors.gold,
                  ),
                  title: const Text('Noter l’application'),
                  subtitle: const Text('Votre avis nous aide beaucoup !'),
                  onTap: () => InAppReview.instance.openStoreListing(
                    appStoreId: AppConfig.appStoreId.isEmpty
                        ? null
                        : AppConfig.appStoreId,
                  ),
                ),
              ListTile(
                leading: const Icon(Icons.mail_rounded),
                title: const Text('Nous écrire'),
                subtitle: const Text(AppConfig.contactEmail),
                onTap: () => launchUrl(
                  Uri(
                    scheme: 'mailto',
                    path: AppConfig.contactEmail,
                    queryParameters: {'subject': 'Awalé'},
                  ),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.description_rounded),
                title: const Text('Licences'),
                onTap: () => showLicensePage(
                  context: context,
                  applicationName: 'Awalé',
                  applicationVersion: _version,
                ),
              ),
              ListTile(
                leading: const Icon(Icons.info_outline_rounded),
                title: const Text('Version'),
                trailing: Text(_version, style: const TextStyle(fontSize: 15)),
              ),
            ]),
          ],
        ),
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section(this.title, this.children);
  final String title;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 12),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(left: 8, bottom: 6),
          child: Text(
            title.toUpperCase(),
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: AppColors.brownSoft,
              letterSpacing: 1,
            ),
          ),
        ),
        Material(
          color: Colors.white.withValues(alpha: 0.85),
          borderRadius: BorderRadius.circular(20),
          clipBehavior: Clip.antiAlias,
          child: Column(children: children),
        ),
      ],
    ),
  );
}
