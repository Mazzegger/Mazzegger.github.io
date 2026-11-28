import 'package:material_ui/material_ui.dart';

import '../ads/ad_service.dart';
import '../services/settings.dart';
import '../services/sound.dart';
import '../theme/app_theme.dart';
import '../theme/board_themes.dart';
import 'widgets/common.dart';

class ThemesScreen extends StatefulWidget {
  const ThemesScreen({super.key});
  @override
  State<ThemesScreen> createState() => _ThemesScreenState();
}

class _ThemesScreenState extends State<ThemesScreen> {
  static const _preview = [3, 5, 1, 4, 0, 7, 2, 4, 6, 1, 3, 2];

  Future<void> _unlock(BoardTheme t) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: const Icon(
          Icons.lock_open_rounded,
          size: 40,
          color: AppColors.orange,
        ),
        title: Text('Débloquer « ${t.name} » ?', textAlign: TextAlign.center),
        content: const Text(
          'Regardez une courte vidéo pour débloquer ce plateau pour toujours.',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 16),
        ),
        actionsAlignment: MainAxisAlignment.center,
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Plus tard'),
          ),
          FilledButton.icon(
            onPressed: () => Navigator.pop(ctx, true),
            icon: const Icon(Icons.play_arrow_rounded),
            label: const Text('Regarder'),
          ),
        ],
      ),
    );
    if (ok != true) return;
    final earned = await AdService.instance.showRewarded();
    if (!earned || !mounted) return;
    SoundService.instance.play(Sfx.unlock);
    AppSettings.instance.update((s) {
      s.unlocked.add(t.id);
      s.boardTheme = t.id;
    });
    setState(() {});
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text('Plateau « ${t.name} » débloqué !')));
  }

  @override
  Widget build(BuildContext context) {
    final s = AppSettings.instance;
    return Scaffold(
      appBar: AppBar(title: const Text('Plateaux')),
      body: WarmBackground(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                children: [
                  for (final t in BoardTheme.all) ...[
                    _card(t, s),
                    const SizedBox(height: 14),
                  ],
                ],
              ),
            ),
            AdService.instance.banner(),
          ],
        ),
      ),
    );
  }

  Widget _card(BoardTheme t, AppSettings s) {
    final unlocked = s.unlocked.contains(t.id);
    final selected = s.boardTheme == t.id;
    return Material(
      color: Colors.white.withValues(alpha: 0.85),
      borderRadius: BorderRadius.circular(22),
      child: InkWell(
        borderRadius: BorderRadius.circular(22),
        onTap: () {
          if (!unlocked) {
            _unlock(t);
            return;
          }
          SoundService.instance.play(Sfx.tap);
          s.update((x) => x.boardTheme = t.id);
          setState(() {});
        },
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            border: Border.all(
              color: selected ? AppColors.orange : Colors.transparent,
              width: 2.5,
            ),
          ),
          child: Column(
            children: [
              Container(
                height: 140,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(14),
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: t.background,
                  ),
                ),
                padding: const EdgeInsets.all(8),
                child: StaticBoard(theme: t, board: _preview),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t.name,
                          style: const TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w700,
                            height: 1.1,
                          ),
                        ),
                        Text(
                          t.tagline,
                          style: const TextStyle(
                            fontSize: 14,
                            color: AppColors.brownSoft,
                            height: 1.1,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (selected)
                    const Chip(
                      avatar: Icon(
                        Icons.check_circle_rounded,
                        color: AppColors.green,
                      ),
                      label: Text('Choisi'),
                    )
                  else if (unlocked)
                    const Chip(label: Text('Choisir'))
                  else
                    FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.orange,
                      ),
                      onPressed: () => _unlock(t),
                      icon: const Icon(Icons.play_arrow_rounded, size: 20),
                      label: const Text('Débloquer'),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
