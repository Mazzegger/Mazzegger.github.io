import 'package:material_ui/material_ui.dart';

import '../game/ai.dart';
import '../services/settings.dart';
import '../theme/app_theme.dart';
import 'widgets/common.dart';

class StatsScreen extends StatefulWidget {
  const StatsScreen({super.key});
  @override
  State<StatsScreen> createState() => _StatsScreenState();
}

class _StatsScreenState extends State<StatsScreen> {
  Future<void> _reset() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Effacer les statistiques ?'),
        content: const Text(
          'Toutes vos victoires et séries seront remises à zéro.',
          style: TextStyle(fontSize: 16),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Annuler'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Effacer'),
          ),
        ],
      ),
    );
    if (ok == true) setState(AppSettings.instance.resetStats);
  }

  @override
  Widget build(BuildContext context) {
    final s = AppSettings.instance;
    final total = s.stats.values.fold(0, (a, b) => a + b.played);
    final wins = s.stats.values.fold(0, (a, b) => a + b.won);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Statistiques'),
        actions: [
          IconButton(
            tooltip: 'Effacer',
            onPressed: _reset,
            icon: const Icon(Icons.delete_outline_rounded),
          ),
        ],
      ),
      body: WarmBackground(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 6, 16, 24),
          children: [
            IntrinsicHeight(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Expanded(child: _Big('$total', 'parties contre l’ordi')),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _Big(
                      total == 0 ? '–' : '${(wins * 100 / total).round()} %',
                      'de victoires',
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(child: _Big('${s.duoGames}', 'parties à deux')),
                ],
              ),
            ),
            const SizedBox(height: 14),
            for (final l in AiLevel.values) _LevelCard(l, s.stats[l]!),
          ],
        ),
      ),
    );
  }
}

class _Big extends StatelessWidget {
  const _Big(this.value, this.label);
  final String value, label;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 6),
    decoration: BoxDecoration(
      color: Colors.white.withValues(alpha: 0.85),
      borderRadius: BorderRadius.circular(18),
    ),
    child: Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w800,
            color: AppColors.orange,
            height: 1.1,
          ),
        ),
        Text(
          label,
          textAlign: TextAlign.center,
          style: const TextStyle(
            fontSize: 13,
            color: AppColors.brownSoft,
            height: 1.1,
          ),
        ),
      ],
    ),
  );
}

class _LevelCard extends StatelessWidget {
  const _LevelCard(this.level, this.st);
  final AiLevel level;
  final LevelStats st;

  @override
  Widget build(BuildContext context) {
    final rate = st.played == 0 ? 0.0 : st.won / st.played;
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.85),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                level.label,
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  st.played == 0
                      ? 'Pas encore joué'
                      : '${(rate * 100).round()} % de victoires',
                  style: const TextStyle(
                    fontSize: 14,
                    color: AppColors.brownSoft,
                  ),
                  textAlign: TextAlign.right,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(
              value: rate,
              minHeight: 10,
              backgroundColor: AppColors.sand,
              color: AppColors.green,
            ),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 18,
            runSpacing: 4,
            children: [
              _kv('Parties', st.played),
              _kv('Victoires', st.won),
              _kv('Défaites', st.lost),
              _kv('Égalités', st.drawn),
              _kv('Meilleure série', st.bestStreak),
              _kv('Meilleur score', st.best),
            ],
          ),
        ],
      ),
    );
  }

  Widget _kv(String k, int v) => Text.rich(
    TextSpan(
      children: [
        TextSpan(
          text: '$k : ',
          style: const TextStyle(color: AppColors.brownSoft),
        ),
        TextSpan(
          text: '$v',
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
      ],
    ),
    style: const TextStyle(fontSize: 15),
  );
}
