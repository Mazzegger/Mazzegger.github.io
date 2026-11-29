import 'dart:math';

import 'package:in_app_review/in_app_review.dart';
import 'package:material_ui/material_ui.dart';

import '../ads/ad_service.dart';
import '../game/controller.dart';
import '../game/rules.dart';
import '../services/settings.dart';
import '../services/sound.dart';
import '../theme/app_theme.dart';
import '../theme/board_themes.dart';
import 'board_view.dart';
import 'widgets/common.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key, required this.controller});
  final GameController controller;

  static Route<void> route(GameController c) => PageRouteBuilder(
    transitionDuration: const Duration(milliseconds: 380),
    pageBuilder: (_, _, _) => GameScreen(controller: c),
    transitionsBuilder: (_, a, _, child) => FadeTransition(
      opacity: a,
      child: ScaleTransition(
        scale: Tween(
          begin: 0.96,
          end: 1.0,
        ).animate(CurvedAnimation(parent: a, curve: Curves.easeOutCubic)),
        child: child,
      ),
    ),
  );

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  GameController get c => widget.controller;
  bool _overShown = false;
  bool _tutorial = false;

  @override
  void initState() {
    super.initState();
    _tutorial = !AppSettings.instance.tutorialDone && c.mode == GameMode.vsAi;
    c.addListener(_onChange);
  }

  @override
  void dispose() {
    c.removeListener(_onChange);
    c.dispose();
    super.dispose();
  }

  void _onChange() {
    if (c.state.over && !c.animating && !_overShown) {
      _overShown = true;
      Future.delayed(const Duration(milliseconds: 450), () {
        if (mounted) _showGameOver();
      });
    }
    final b = c.banner;
    if (b != null) {
      c.banner = null;
      _toast(b);
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(msg),
          duration: const Duration(milliseconds: 2600),
        ),
      );
  }

  Future<void> _tap(int pit) async {
    final wasTurn = c.humanCanPlay;
    final msg = await c.tapPit(pit);
    if (msg != null) {
      SoundService.instance.play(Sfx.tap);
      _toast(msg);
    } else if (wasTurn && _tutorial && c.state.ply > 0) {
      setState(() => _tutorial = false);
      AppSettings.instance.update((s) => s.tutorialDone = true);
    }
  }

  // ---------------------------------------------------------------- Actions

  Future<bool> _askVideo(String title, String text) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: const Icon(
          Icons.ondemand_video_rounded,
          size: 40,
          color: AppColors.orange,
        ),
        title: Text(title, textAlign: TextAlign.center),
        content: Text(
          text,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 16),
        ),
        actionsAlignment: MainAxisAlignment.center,
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Non merci'),
          ),
          FilledButton.icon(
            onPressed: () => Navigator.pop(ctx, true),
            icon: const Icon(Icons.play_arrow_rounded),
            label: const Text('Regarder'),
          ),
        ],
      ),
    );
    if (ok != true) return false;
    return AdService.instance.showRewarded();
  }

  Future<void> _undo() async {
    if (!c.canUndo) return;
    if (c.mode == GameMode.duo) {
      c.undo();
      return;
    }
    if (c.freeUndos > 0) {
      c.freeUndos--;
      c.undo();
      return;
    }
    final ok = await _askVideo(
      'Annuler votre coup ?',
      'Regardez une courte vidéo pour revenir avant votre dernier coup.',
    );
    if (ok && mounted) c.undo();
  }

  Future<void> _hint() async {
    if (!c.humanCanPlay) return;
    if (c.freeHints > 0) {
      c.freeHints--;
      c.saveNow();
      await c.computeHint();
      return;
    }
    final ok = await _askVideo(
      'Besoin d’un conseil ?',
      'Regardez une courte vidéo : le Maître vous montrera le meilleur coup.',
    );
    if (ok && mounted) await c.computeHint();
  }

  Future<void> _restart() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Nouvelle partie ?'),
        content: const Text(
          'La partie en cours sera abandonnée.',
          style: TextStyle(fontSize: 16),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Continuer'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Recommencer'),
          ),
        ],
      ),
    );
    if (ok == true && mounted) _newGame();
  }

  void _newGame() {
    final next = c.mode == GameMode.vsAi
        ? GameController.newGame(
            mode: GameMode.vsAi,
            level: c.level,
            humanStarts: AppSettings.instance.takeHumanStarts(),
          )
        : GameController.newGame(
            mode: GameMode.duo,
            humanStarts: AppSettings.instance.duoGames.isEven,
          );
    Navigator.of(context).pushReplacement(GameScreen.route(next));
  }

  Future<void> _showGameOver() async {
    final s = c.state;
    final w = s.winner;
    final duo = c.mode == GameMode.duo;
    final String title;
    final Sfx sfx;
    if (w == -1) {
      title = 'Égalité !';
      sfx = Sfx.draw;
    } else if (duo) {
      title = 'Joueur ${w! + 1} gagne !';
      sfx = Sfx.win;
    } else if (w == 0) {
      title = 'Victoire !';
      sfx = Sfx.win;
    } else {
      title = 'Défaite…';
      sfx = Sfx.lose;
    }
    SoundService.instance.play(sfx);
    final reason = switch (s.endReason) {
      EndReason.cannotFeed => 'Plus aucun coup ne pouvait nourrir l’adversaire : chacun a ramassé les graines de son camp.',
      EndReason.loop => 'La partie tournait en boucle : chacun a ramassé les graines de son camp.',
      _ => null,
    };
    final st = duo ? null : AppSettings.instance.stats[c.level];

    final choice = await showGeneralDialog<String>(
      context: context,
      barrierDismissible: false,
      barrierColor: Colors.black54,
      transitionDuration: const Duration(milliseconds: 420),
      pageBuilder: (ctx, _, _) => _GameOverCard(
        title: title,
        win: w == 0 || (duo && w != -1),
        scores: s.scores,
        names: duo ? const ['Joueur 1', 'Joueur 2'] : ['Vous', 'Ordinateur'],
        reason: reason,
        extra: st == null
            ? null
            : (st.streak >= 2
                  ? 'Série de ${st.streak} victoires d’affilée !'
                  : '${c.level.label} : ${st.won} victoire${st.won > 1 ? 's' : ''} sur ${st.played} partie${st.played > 1 ? 's' : ''}'),
      ),
      transitionBuilder: (ctx, a, _, child) => ScaleTransition(
        scale: CurvedAnimation(parent: a, curve: Curves.easeOutBack),
        child: FadeTransition(opacity: a, child: child),
      ),
    );
    if (!mounted) return;
    await AdService.instance.maybeShowInterstitial();
    if (!mounted) return;
    if (w == 0 && !duo) _maybeAskReview();
    if (choice == 'again') {
      _newGame();
    } else {
      Navigator.of(context).pop();
    }
  }

  Future<void> _maybeAskReview() async {
    final s = AppSettings.instance;
    final wins = s.stats.values.fold(0, (a, b) => a + b.won);
    if (s.reviewAsked || wins < 3) return;
    s.update((x) => x.reviewAsked = true);
    try {
      final r = InAppReview.instance;
      if (await r.isAvailable()) await r.requestReview();
    } catch (_) {}
  }

  // ---------------------------------------------------------------- Interface

  @override
  Widget build(BuildContext context) {
    final theme = BoardTheme.byId(AppSettings.instance.boardTheme);
    final duo = c.mode == GameMode.duo;
    return Scaffold(
      body: WarmBackground(
        colors: theme.background,
        child: SafeArea(
          bottom: false,
          child: ListenableBuilder(
            listenable: c,
            builder: (context, _) => Column(
              children: [
                _topBar(theme),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  child: duo
                      ? RotatedBox(
                          quarterTurns: 2,
                          child: _plate(
                            1,
                            'Joueur 2',
                            Icons.person_rounded,
                            theme,
                          ),
                        )
                      : _plate(
                          1,
                          'Ordinateur',
                          Icons.smart_toy_rounded,
                          theme,
                          subtitle: c.level.label,
                        ),
                ),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 8,
                    ),
                    child: BoardView(
                      controller: c,
                      theme: theme,
                      onTapPit: _tap,
                      flipTopLabels: duo,
                    ),
                  ),
                ),
                AnimatedSwitcher(
                  duration: const Duration(milliseconds: 250),
                  child: _tutorial && c.humanCanPlay
                      ? _coach(theme)
                      : const SizedBox(height: 0, width: double.infinity),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  child: _plate(
                    0,
                    duo ? 'Joueur 1' : 'Vous',
                    Icons.person_rounded,
                    theme,
                  ),
                ),
                const SizedBox(height: 6),
                _actions(theme),
                AdService.instance.banner(),
                if (MediaQuery.paddingOf(context).bottom > 0)
                  SizedBox(height: MediaQuery.paddingOf(context).bottom * 0.3),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _topBar(BoardTheme t) {
    final title = c.mode == GameMode.duo
        ? 'Partie à deux'
        : 'Contre l’ordinateur';
    return Padding(
      padding: const EdgeInsets.fromLTRB(4, 2, 4, 2),
      child: Row(
        children: [
          IconButton(
            tooltip: 'Menu',
            icon: Icon(Icons.arrow_back_rounded, color: t.ink),
            onPressed: () => Navigator.of(context).pop(),
          ),
          Expanded(
            child: Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 19,
                fontWeight: FontWeight.w700,
                color: t.ink,
              ),
            ),
          ),
          IconButton(
            tooltip: AppSettings.instance.music
                ? 'Couper la musique'
                : 'Activer la musique',
            icon: Icon(
              AppSettings.instance.music
                  ? Icons.music_note_rounded
                  : Icons.music_off_rounded,
              color: t.ink,
            ),
            onPressed: () {
              setState(
                () => AppSettings.instance.update((s) => s.music = !s.music),
              );
              SoundService.instance.syncMusic();
            },
          ),
          IconButton(
            tooltip: AppSettings.instance.sound
                ? 'Couper les effets sonores'
                : 'Activer les effets sonores',
            icon: Icon(
              AppSettings.instance.sound
                  ? Icons.volume_up_rounded
                  : Icons.volume_off_rounded,
              color: t.ink,
            ),
            onPressed: () => setState(
              () => AppSettings.instance.update((s) => s.sound = !s.sound),
            ),
          ),
        ],
      ),
    );
  }

  Widget _plate(
    int player,
    String name,
    IconData icon,
    BoardTheme t, {
    String? subtitle,
  }) {
    final active = !c.state.over && c.state.toMove == player;
    final thinking = player == 1 && c.aiThinking && c.mode == GameMode.vsAi;
    final score = c.countStore(player);
    final dark = t.background.last.computeLuminance() < 0.3;
    final fg = dark ? Colors.white : AppColors.brown;
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: Colors.white.withValues(
          alpha: dark ? (active ? 0.16 : 0.07) : (active ? 0.9 : 0.5),
        ),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: active ? t.glow : Colors.transparent,
          width: 2.2,
        ),
        boxShadow: active
            ? [BoxShadow(color: t.glow.withValues(alpha: 0.35), blurRadius: 12)]
            : const [],
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 17,
            backgroundColor: player == 0 ? AppColors.orange : AppColors.green,
            child: Icon(icon, color: Colors.white, size: 20),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: TextStyle(
                    fontSize: 16.5,
                    fontWeight: FontWeight.w700,
                    color: fg,
                    height: 1.1,
                  ),
                ),
                Text(
                  thinking
                      ? 'Réfléchit…'
                      : active
                      ? (c.mode == GameMode.vsAi && player == 0
                            ? 'À vous de jouer'
                            : 'À son tour')
                      : (subtitle ?? ' '),
                  style: TextStyle(
                    fontSize: 13,
                    color: fg.withValues(alpha: 0.75),
                    height: 1.1,
                  ),
                ),
              ],
            ),
          ),
          if (thinking)
            Padding(
              padding: const EdgeInsets.only(right: 10),
              child: SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(
                  strokeWidth: 2.4,
                  color: t.glow,
                ),
              ),
            ),
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 280),
            transitionBuilder: (child, a) => ScaleTransition(
              scale: Tween(begin: 1.6, end: 1.0).animate(a),
              child: FadeTransition(opacity: a, child: child),
            ),
            child: Text(
              '$score',
              key: ValueKey(score),
              style: TextStyle(
                fontSize: 26,
                fontWeight: FontWeight.w800,
                color: fg,
                height: 1,
              ),
            ),
          ),
          if (score < 25)
            Text(
              ' / 25',
              style: TextStyle(fontSize: 13, color: fg.withValues(alpha: 0.6)),
            ),
        ],
      ),
    );
  }

  Widget _coach(BoardTheme t) => Padding(
    key: const ValueKey('coach'),
    padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
    child: Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.brown,
        borderRadius: BorderRadius.circular(14),
      ),
      child: const Row(
        children: [
          Icon(Icons.touch_app_rounded, color: AppColors.gold),
          SizedBox(width: 10),
          Expanded(
            child: Text(
              'Votre camp est la rangée du bas. Touchez une case qui brille pour semer ses graines.',
              style: TextStyle(
                color: Colors.white,
                fontSize: 14.5,
                height: 1.2,
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _actions(BoardTheme t) {
    final dark = t.background.last.computeLuminance() < 0.3;
    final labelColor = dark ? Colors.white : AppColors.brown;
    final duo = c.mode == GameMode.duo;
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          ActionChipButton(
            icon: Icons.undo_rounded,
            label: 'Annuler',
            color: labelColor,
            enabled: c.canUndo,
            badge: duo ? null : AdBadge(freeCount: c.freeUndos),
            onTap: _undo,
          ),
          ActionChipButton(
            icon: Icons.lightbulb_rounded,
            label: 'Conseil',
            color: labelColor,
            enabled: c.humanCanPlay,
            badge: AdBadge(freeCount: c.freeHints),
            onTap: _hint,
          ),
          ActionChipButton(
            icon: Icons.refresh_rounded,
            label: 'Rejouer',
            color: labelColor,
            enabled: !c.animating,
            onTap: _restart,
          ),
        ],
      ),
    );
  }
}

class _GameOverCard extends StatefulWidget {
  const _GameOverCard({
    required this.title,
    required this.win,
    required this.scores,
    required this.names,
    this.reason,
    this.extra,
  });
  final String title;
  final bool win;
  final List<int> scores;
  final List<String> names;
  final String? reason;
  final String? extra;

  @override
  State<_GameOverCard> createState() => _GameOverCardState();
}

class _GameOverCardState extends State<_GameOverCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _confetti = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 4),
  );

  @override
  void initState() {
    super.initState();
    if (widget.win) _confetti.forward();
  }

  @override
  void dispose() {
    _confetti.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        if (widget.win)
          Positioned.fill(
            child: IgnorePointer(
              child: AnimatedBuilder(
                animation: _confetti,
                builder: (context, _) =>
                    CustomPaint(painter: _ConfettiPainter(_confetti.value)),
              ),
            ),
          ),
        Center(
          child: Material(
            color: Colors.transparent,
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 28),
              padding: const EdgeInsets.fromLTRB(22, 24, 22, 18),
              constraints: const BoxConstraints(maxWidth: 420),
              decoration: BoxDecoration(
                color: AppColors.cream,
                borderRadius: BorderRadius.circular(28),
                boxShadow: const [
                  BoxShadow(
                    color: Colors.black38,
                    blurRadius: 30,
                    offset: Offset(0, 12),
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    widget.win ? Icons.emoji_events_rounded : Icons.spa_rounded,
                    size: 58,
                    color: widget.win ? AppColors.gold : AppColors.brownSoft,
                  ),
                  Text(
                    widget.title,
                    style: const TextStyle(
                      fontSize: 32,
                      fontWeight: FontWeight.w800,
                      color: AppColors.brown,
                      height: 1.1,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      _score(
                        widget.names[0],
                        widget.scores[0],
                        AppColors.orange,
                      ),
                      const Padding(
                        padding: EdgeInsets.symmetric(horizontal: 14),
                        child: Text(
                          ':',
                          style: TextStyle(
                            fontSize: 30,
                            color: AppColors.brownSoft,
                          ),
                        ),
                      ),
                      _score(
                        widget.names[1],
                        widget.scores[1],
                        AppColors.green,
                      ),
                    ],
                  ),
                  if (widget.reason != null) ...[
                    const SizedBox(height: 12),
                    Text(
                      widget.reason!,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 14,
                        color: AppColors.brownSoft,
                        height: 1.25,
                      ),
                    ),
                  ],
                  if (widget.extra != null) ...[
                    const SizedBox(height: 10),
                    Text(
                      widget.extra!,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                        color: AppColors.brown,
                      ),
                    ),
                  ],
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    height: 52,
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.orange,
                        textStyle: const TextStyle(
                          fontFamily: 'Baloo2',
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      onPressed: () => Navigator.pop(context, 'again'),
                      icon: const Icon(Icons.replay_rounded),
                      label: const Text('Rejouer'),
                    ),
                  ),
                  const SizedBox(height: 6),
                  TextButton(
                    onPressed: () => Navigator.pop(context, 'menu'),
                    child: const Text(
                      'Retour au menu',
                      style: TextStyle(fontSize: 16, color: AppColors.brown),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _score(String name, int v, Color c) => Column(
    children: [
      Text(
        '$v',
        style: TextStyle(
          fontSize: 40,
          fontWeight: FontWeight.w800,
          color: c,
          height: 1,
        ),
      ),
      Text(
        name,
        style: const TextStyle(fontSize: 14, color: AppColors.brownSoft),
      ),
    ],
  );
}

/// Confettis aux couleurs orange, blanc, vert.
class _ConfettiPainter extends CustomPainter {
  _ConfettiPainter(this.t);
  final double t;
  static const _colors = [
    AppColors.orange,
    Colors.white,
    AppColors.green,
    AppColors.gold,
  ];

  @override
  void paint(Canvas canvas, Size size) {
    if (t <= 0 || t >= 1) return;
    final rng = Random(5);
    for (var i = 0; i < 110; i++) {
      final x0 = rng.nextDouble() * size.width;
      final speed = 0.6 + rng.nextDouble() * 0.8;
      final delay = rng.nextDouble() * 0.25;
      final tt = ((t - delay) / (1 - delay)).clamp(0.0, 1.0);
      if (tt <= 0) continue;
      final y = -20 + tt * speed * (size.height + 60);
      final x = x0 + sin(tt * 10 + i) * 24;
      final p = Paint()
        ..color = _colors[i % _colors.length].withValues(
          alpha: (1 - tt * 0.8).clamp(0, 1),
        );
      canvas.save();
      canvas.translate(x, y);
      canvas.rotate(tt * 12 + i);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          const Rect.fromLTWH(-5, -3, 10, 6),
          const Radius.circular(2),
        ),
        p,
      );
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_ConfettiPainter o) => o.t != t;
}
