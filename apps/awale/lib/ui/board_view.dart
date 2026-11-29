import 'package:flutter/foundation.dart';

import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../game/controller.dart';
import '../game/rules.dart';
import '../services/settings.dart';
import '../theme/board_themes.dart';
import 'board_geometry.dart';
import 'board_painter.dart';

/// Zone de jeu animée : greniers, plateau, graines, surbrillances.
class BoardView extends StatefulWidget {
  const BoardView({
    super.key,
    required this.controller,
    required this.theme,
    this.onTapPit,
    this.flipTopLabels = false,
  });
  final GameController controller;
  final BoardTheme theme;
  final void Function(int pit)? onTapPit;

  /// En mode deux joueurs, les nombres du haut sont tournés vers l'adversaire.
  final bool flipTopLabels;

  @override
  State<BoardView> createState() => _BoardViewState();
}

class _BoardViewState extends State<BoardView>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );

  /// La pulsation ne tourne que s'il y a quelque chose à faire briller :
  /// pas de redessin permanent quand l'ordinateur joue.
  void _setPulsing(bool on) {
    if (on == _pulse.isAnimating) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (on && !_pulse.isAnimating) {
        _pulse.repeat(reverse: true);
      } else if (!on && _pulse.isAnimating) {
        _pulse.stop();
      }
    });
  }

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        final w = BoardGeometry.widthFitting(box.biggest);
        final g = BoardGeometry(Size(w, box.maxHeight));
        return Center(
          child: RepaintBoundary(
            child: SizedBox(
              width: w,
              height: g.size.height,
              child: ListenableBuilder(
                listenable: widget.controller,
                builder: (context, _) => _stack(g),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _stack(BoardGeometry g) {
    final c = widget.controller;
    final t = widget.theme;
    final step = AppSettings.instance.speed.stepMs;
    final seedSize = g.seedR * 2;
    final playable = AppSettings.instance.showMoves
        ? c.playableNow.toSet()
        : <int>{};
    _setPulsing(playable.isNotEmpty || c.hintPit != null);

    final children = <Widget>[
      Positioned.fill(
        child: RepaintBoundary(child: CustomPaint(painter: BoardPainter(t, g))),
      ),
      Positioned.fill(
        child: IgnorePointer(
          child: RepaintBoundary(
            child: AnimatedBuilder(
              animation: _pulse,
              builder: (context, _) => CustomPaint(
                painter: _HighlightPainter(
                  g: g,
                  theme: t,
                  pulse: _pulse.value,
                  playable: playable,
                  hint: c.hintPit,
                  last: c.lastPit,
                  flash: c.flashPits,
                ),
              ),
            ),
          ),
        ),
      ),
    ];

    // Nombres de graines par case.
    for (var pit = 0; pit < kPits; pit++) {
      final r = g.pitRect(pit);
      final top = pit >= kPitsPerSide;
      final n = c.countIn(pit);
      final label = Text(
        '$n',
        textAlign: TextAlign.center,
        style: TextStyle(
          fontSize: g.pitW * 0.25,
          height: 1,
          fontWeight: FontWeight.w800,
          color: n == 0 ? Colors.white.withValues(alpha: 0.35) : Colors.white,
          shadows: const [
            Shadow(color: Colors.black54, blurRadius: 3, offset: Offset(0, 1)),
          ],
        ),
      );
      children.add(
        Positioned(
          left: r.left,
          width: r.width,
          top: top ? g.boardRect.top + g.pad * 0.08 : null,
          bottom: top
              ? null
              : g.size.height - g.boardRect.bottom + g.pad * 0.06,
          child: IgnorePointer(
            child: top && widget.flipTopLabels
                ? RotatedBox(quarterTurns: 2, child: label)
                : label,
          ),
        ),
      );
    }

    // Graines.
    for (var id = 0; id < c.seeds.length; id++) {
      final spot = c.seeds[id];
      final pos = g.spotCenter(
        spot.kind == SpotKind.hand
            ? SeedSpot(SpotKind.hand, c.handPit, spot.slot)
            : spot,
      );
      final lifted = spot.kind == SpotKind.hand;
      final dur = spot.kind == SpotKind.store
          ? 560
          : (lifted ? step : (step * 0.9).round());
      final color = t.seeds[(id * 7 + id ~/ 5) % t.seeds.length];
      final angle = (id * 1.37) % pi;
      final size = lifted ? seedSize * 1.18 : seedSize;
      children.add(
        AnimatedPositioned(
          key: ValueKey(id),
          duration: Duration(
            milliseconds:
                dur + (spot.kind == SpotKind.store ? (id % 6) * 35 : 0),
          ),
          curve: spot.kind == SpotKind.store
              ? Curves.easeInOutCubic
              : Curves.easeOutCubic,
          left: pos.dx - size * 0.62,
          top: pos.dy - size * 0.5,
          width: size * 1.24,
          height: size,
          child: IgnorePointer(
            // Chaque graine a sa propre couche : en mouvement, elle est
            // simplement déplacée, sans être redessinée.
            child: RepaintBoundary(
              child: CustomPaint(
                painter: SeedPainter(
                  color,
                  t.seedHighlight,
                  angle,
                  lifted: lifted,
                ),
              ),
            ),
          ),
        ),
      );
    }

    // Nombre de graines en main.
    if (c.handCount > 0) {
      final p = g.seedInHand(c.handPit, 0);
      children.add(
        AnimatedPositioned(
          duration: Duration(milliseconds: step),
          curve: Curves.easeOutCubic,
          left: p.dx + g.pitW * 0.22,
          top: p.dy - g.pitW * 0.42,
          child: IgnorePointer(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 1),
              decoration: BoxDecoration(
                color: t.glow,
                borderRadius: BorderRadius.circular(10),
                boxShadow: const [
                  BoxShadow(color: Colors.black26, blurRadius: 4),
                ],
              ),
              child: Text(
                '${c.handCount}',
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  color: Colors.black87,
                  fontSize: 13,
                  height: 1.3,
                ),
              ),
            ),
          ),
        ),
      );
    }

    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapUp: (d) {
        final pit = g.hitPit(d.localPosition);
        if (pit >= 0) widget.onTapPit?.call(pit);
      },
      child: Semantics(
        label: 'Plateau d’awalé',
        child: Stack(clipBehavior: Clip.none, children: children),
      ),
    );
  }
}

class _HighlightPainter extends CustomPainter {
  _HighlightPainter({
    required this.g,
    required this.theme,
    required this.pulse,
    required this.playable,
    required this.hint,
    required this.last,
    required this.flash,
  });
  final BoardGeometry g;
  final BoardTheme theme;
  final double pulse;
  final Set<int> playable;
  final int? hint;
  final int? last;
  final Set<int> flash;

  RRect _oval(Rect r) =>
      RRect.fromRectAndRadius(r, Radius.elliptical(r.width / 2, r.height / 2));

  @override
  void paint(Canvas canvas, Size size) {
    for (final p in playable) {
      final r = g.pitRect(p).inflate(3);
      canvas.drawRRect(
        _oval(r),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 7
          ..color = theme.glow.withValues(alpha: 0.10 + 0.12 * pulse),
      );
      canvas.drawRRect(
        _oval(r),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.4
          ..color = theme.glow.withValues(alpha: 0.5 + 0.4 * pulse),
      );
    }
    if (last != null) {
      final r = g.pitRect(last!);
      canvas.drawCircle(
        Offset(
          r.center.dx,
          last! < kPitsPerSide ? r.bottom + g.pad * 0.12 : r.top - g.pad * 0.12,
        ),
        2.6,
        Paint()..color = Colors.white.withValues(alpha: 0.8),
      );
    }
    if (hint != null) {
      final r = g.pitRect(hint!).inflate(5 + 4 * pulse);
      canvas.drawRRect(
        _oval(r),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 10
          ..color = const Color(0xFF3DDC84)
              .withValues(alpha: 0.18 + 0.15 * pulse),
      );
      canvas.drawRRect(
        _oval(r),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 4
          ..color = const Color(0xFF3DDC84)
              .withValues(alpha: 0.7 + 0.3 * pulse),
      );
    }
    for (final p in flash) {
      final r = g.pitRect(p);
      canvas.drawRRect(
        _oval(r),
        Paint()
          ..color = const Color(0xFFFFD54F).withValues(alpha: 0.55)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8),
      );
    }
  }

  @override
  bool shouldRepaint(_HighlightPainter o) =>
      o.pulse != pulse ||
      o.hint != hint ||
      o.last != last ||
      !setEquals(o.playable, playable) ||
      !setEquals(o.flash, flash) ||
      o.theme != theme ||
      o.g.size != g.size;
}
