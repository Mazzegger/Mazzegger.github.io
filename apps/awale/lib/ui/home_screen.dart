import 'package:material_ui/material_ui.dart';

import '../ads/ad_service.dart';
import '../game/ai.dart';
import '../game/controller.dart';
import '../services/settings.dart';
import '../services/sound.dart';
import '../theme/app_theme.dart';
import '../theme/board_themes.dart';
import 'game_screen.dart';
import 'rules_screen.dart';
import 'settings_screen.dart';
import 'stats_screen.dart';
import 'themes_screen.dart';
import 'widgets/common.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  Future<void> _open(GameController c) async {
    await Navigator.of(context).push(GameScreen.route(c));
    if (mounted) setState(() {});
  }

  void _resume() {
    final c = GameController.restore();
    if (c != null) _open(c);
  }

  Future<void> _vsAi() async {
    final level = await showModalBottomSheet<AiLevel>(
      context: context,
      backgroundColor: AppColors.cream,
      showDragHandle: true,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => const _LevelSheet(),
    );
    if (level == null || !mounted) return;
    AppSettings.instance.update((s) => s.lastLevel = level);
    _open(
      GameController.newGame(
        mode: GameMode.vsAi,
        level: level,
        humanStarts: AppSettings.instance.takeHumanStarts(),
      ),
    );
  }

  void _duo() {
    _open(
      GameController.newGame(
        mode: GameMode.duo,
        humanStarts: AppSettings.instance.duoGames.isEven,
      ),
    );
  }

  Future<void> _push(Widget w) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => w));
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final saved = GameController.describeSaved();
    final theme = BoardTheme.byId(AppSettings.instance.boardTheme);
    return Scaffold(
      body: WarmBackground(
        child: SafeArea(
          bottom: false,
          child: Column(
            children: [
              Align(
                alignment: Alignment.centerRight,
                child: IconButton(
                  tooltip: 'Réglages',
                  icon: const Icon(
                    Icons.settings_rounded,
                    color: AppColors.brown,
                    size: 28,
                  ),
                  onPressed: () => _push(const SettingsScreen()),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(horizontal: 22),
                  child: Column(
                    children: [
                      const _Title(),
                      const SizedBox(height: 10),
                      SizedBox(
                        height: 200,
                        child: StaticBoard(
                          theme: theme,
                          board: const [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
                          showCounts: false,
                        ),
                      ),
                      const SizedBox(height: 18),
                      if (saved != null) ...[
                        BigButton(
                          label: 'Reprendre la partie',
                          subtitle: saved,
                          icon: Icons.play_arrow_rounded,
                          color: AppColors.green,
                          onTap: _resume,
                        ),
                        const SizedBox(height: 12),
                      ],
                      BigButton(
                        label: 'Jouer contre l’ordinateur',
                        subtitle: '4 niveaux, de Débutant à Maître',
                        icon: Icons.smart_toy_rounded,
                        onTap: _vsAi,
                      ),
                      const SizedBox(height: 12),
                      BigButton(
                        label: 'Jouer à deux',
                        subtitle: 'Sur le même téléphone',
                        icon: Icons.people_alt_rounded,
                        color: AppColors.brown,
                        onTap: _duo,
                      ),
                      const SizedBox(height: 18),
                      Row(
                        children: [
                          Expanded(
                            child: _SmallTile(
                              icon: Icons.palette_rounded,
                              label: 'Plateaux',
                              onTap: () => _push(const ThemesScreen()),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: _SmallTile(
                              icon: Icons.menu_book_rounded,
                              label: 'Règles',
                              onTap: () => _push(const RulesScreen()),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: _SmallTile(
                              icon: Icons.bar_chart_rounded,
                              label: 'Statistiques',
                              onTap: () => _push(const StatsScreen()),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                    ],
                  ),
                ),
              ),
              AdService.instance.banner(),
            ],
          ),
        ),
      ),
    );
  }
}

class _Title extends StatelessWidget {
  const _Title();
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ShaderMask(
          shaderCallback: (r) => const LinearGradient(
            colors: [AppColors.orangeDeep, AppColors.orange, AppColors.gold],
          ).createShader(r),
          child: const Text(
            'Awalé',
            style: TextStyle(
              fontSize: 76,
              fontWeight: FontWeight.w800,
              color: Colors.white,
              height: 1,
              letterSpacing: -1,
            ),
          ),
        ),
        const Text(
          'Le jeu des graines',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: AppColors.brownSoft,
            height: 1,
          ),
        ),
      ],
    );
  }
}

class _SmallTile extends StatelessWidget {
  const _SmallTile({
    required this.icon,
    required this.label,
    required this.onTap,
  });
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white.withValues(alpha: 0.75),
      borderRadius: BorderRadius.circular(18),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: () {
          SoundService.instance.play(Sfx.tap);
          onTap();
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 12),
          child: Column(
            children: [
              Icon(icon, color: AppColors.orange, size: 28),
              const SizedBox(height: 2),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 14.5,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _LevelSheet extends StatelessWidget {
  const _LevelSheet();
  static const _icons = [
    Icons.eco_rounded,
    Icons.local_florist_rounded,
    Icons.park_rounded,
    Icons.workspace_premium_rounded,
  ];
  static const _colors = [
    Color(0xFF6BBF59),
    AppColors.gold,
    AppColors.orange,
    Color(0xFFB23A48),
  ];

  @override
  Widget build(BuildContext context) {
    final stats = AppSettings.instance.stats;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Choisissez votre adversaire',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 12),
            for (final l in AiLevel.values) ...[
              Material(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                child: InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () {
                    SoundService.instance.play(Sfx.tap);
                    Navigator.pop(context, l);
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: l == AppSettings.instance.lastLevel
                            ? _colors[l.index]
                            : Colors.transparent,
                        width: 2,
                      ),
                    ),
                    child: Row(
                      children: [
                        CircleAvatar(
                          radius: 22,
                          backgroundColor: _colors[l.index],
                          child: Icon(_icons[l.index], color: Colors.white),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                l.label,
                                style: const TextStyle(
                                  fontSize: 19,
                                  fontWeight: FontWeight.w700,
                                  height: 1.1,
                                ),
                              ),
                              Text(
                                l.subtitle,
                                style: const TextStyle(
                                  fontSize: 14,
                                  color: AppColors.brownSoft,
                                  height: 1.1,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (stats[l]!.played > 0)
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                '${stats[l]!.won} / ${stats[l]!.played}',
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              const Text(
                                'victoires',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: AppColors.brownSoft,
                                  height: 1,
                                ),
                              ),
                            ],
                          ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 10),
            ],
          ],
        ),
      ),
    );
  }
}
