import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../../game/rules.dart';
import '../../services/sound.dart';
import '../../theme/app_theme.dart';
import '../../theme/board_themes.dart';
import '../board_geometry.dart';
import '../board_painter.dart';

/// Fond chaud avec un léger motif de losanges.
class WarmBackground extends StatelessWidget {
  const WarmBackground({super.key, required this.child, this.colors});
  final Widget child;
  final List<Color>? colors;

  @override
  Widget build(BuildContext context) {
    final c = colors ?? const [AppColors.cream, AppColors.sand];
    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: c,
        ),
      ),
      child: Stack(
        children: [
          // Motif dans sa propre couche : jamais redessiné pendant le jeu.
          Positioned.fill(
            child: RepaintBoundary(
              child: CustomPaint(
                painter: _DiamondPattern(
                  c.last.computeLuminance() > 0.4
                      ? Colors.black.withValues(alpha: 0.035)
                      : Colors.white.withValues(alpha: 0.04),
                ),
              ),
            ),
          ),
          Positioned.fill(child: child),
        ],
      ),
    );
  }
}

class _DiamondPattern extends CustomPainter {
  _DiamondPattern(this.color);
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;
    const s = 34.0;
    for (var y = -s; y < size.height + s; y += s) {
      for (
        var x = ((y / s).round().isEven ? 0.0 : s / 2) - s;
        x < size.width + s;
        x += s
      ) {
        final path = Path()
          ..moveTo(x, y - s * 0.3)
          ..lineTo(x + s * 0.3, y)
          ..lineTo(x, y + s * 0.3)
          ..lineTo(x - s * 0.3, y)
          ..close();
        canvas.drawPath(path, p);
      }
    }
  }

  @override
  bool shouldRepaint(_DiamondPattern o) => o.color != color;
}

/// Gros bouton arrondi du menu.
class BigButton extends StatelessWidget {
  const BigButton({
    super.key,
    required this.label,
    required this.icon,
    required this.onTap,
    this.color = AppColors.orange,
    this.subtitle,
    this.dark = false,
  });
  final String label;
  final String? subtitle;
  final IconData icon;
  final VoidCallback onTap;
  final Color color;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final fg = dark ? AppColors.brown : Colors.white;
    return Material(
      color: color,
      borderRadius: BorderRadius.circular(22),
      elevation: 3,
      shadowColor: color.withValues(alpha: 0.5),
      child: InkWell(
        borderRadius: BorderRadius.circular(22),
        onTap: () {
          SoundService.instance.play(Sfx.tap);
          onTap();
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: dark ? 0.6 : 0.22),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: fg, size: 26),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 19,
                        fontWeight: FontWeight.w700,
                        color: fg,
                        height: 1.15,
                      ),
                    ),
                    if (subtitle != null)
                      Text(
                        subtitle!,
                        style: TextStyle(
                          fontSize: 13.5,
                          color: fg.withValues(alpha: 0.85),
                          height: 1.15,
                        ),
                      ),
                  ],
                ),
              ),
              Icon(
                Icons.chevron_right_rounded,
                color: fg.withValues(alpha: 0.9),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Petit bouton rond avec icône et légende (barre d'actions en jeu).
class ActionChipButton extends StatelessWidget {
  const ActionChipButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onTap,
    this.badge,
    this.enabled = true,
    this.color,
  });
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final Widget? badge;
  final bool enabled;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final c = color ?? AppColors.brown;
    return Opacity(
      opacity: enabled ? 1 : 0.4,
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: enabled ? onTap : null,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Stack(
                clipBehavior: Clip.none,
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.85),
                      shape: BoxShape.circle,
                      boxShadow: const [
                        BoxShadow(
                          color: Colors.black12,
                          blurRadius: 6,
                          offset: Offset(0, 2),
                        ),
                      ],
                    ),
                    child: Icon(icon, color: AppColors.brown, size: 25),
                  ),
                  if (badge != null)
                    Positioned(right: -6, top: -4, child: badge!),
                ],
              ),
              const SizedBox(height: 3),
              Text(
                label,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: c,
                  height: 1.1,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Pastille « vidéo » ou « gratuit » sur un bouton.
class AdBadge extends StatelessWidget {
  const AdBadge({super.key, this.freeCount = 0});
  final int freeCount;
  @override
  Widget build(BuildContext context) {
    final free = freeCount > 0;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
      decoration: BoxDecoration(
        color: free ? AppColors.green : AppColors.orange,
        borderRadius: BorderRadius.circular(9),
        border: Border.all(color: Colors.white, width: 1.5),
      ),
      child: free
          ? Text(
              '$freeCount',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 11,
                fontWeight: FontWeight.w800,
                height: 1.25,
              ),
            )
          : const Icon(Icons.play_arrow_rounded, color: Colors.white, size: 13),
    );
  }
}

/// Plateau figé (accueil, règles, aperçu des thèmes).
class StaticBoard extends StatelessWidget {
  const StaticBoard({
    super.key,
    required this.theme,
    required this.board,
    this.scores = const [0, 0],
    this.highlight = const {},
    this.highlightColor,
    this.arrowFrom,
    this.showCounts = true,
    this.showStores = false,
  });
  final BoardTheme theme;
  final List<int> board;
  final List<int> scores;
  final Set<int> highlight;
  final Color? highlightColor;

  /// Case de départ d'une flèche de semis (illustrations des règles).
  final int? arrowFrom;
  final bool showCounts;
  final bool showStores;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        final avail = Size(
          box.maxWidth,
          box.maxHeight.isFinite ? box.maxHeight : 1e9,
        );
        final w = BoardGeometry.widthFitting(avail, trays: showStores);
        // Hauteur naturelle (sans étirer les cases) pour un aperçu fidèle.
        final g = BoardGeometry(Size(w, 0), trays: showStores);
        return Center(
          child: SizedBox(
            width: w,
            height: g.size.height,
            child: CustomPaint(
              painter: BoardPainter(theme, g),
              foregroundPainter: _StaticSeeds(
                g,
                theme,
                board,
                scores,
                highlight,
                highlightColor ?? theme.glow,
                arrowFrom,
                showCounts,
              ),
            ),
          ),
        );
      },
    );
  }
}

class _StaticSeeds extends CustomPainter {
  _StaticSeeds(
    this.g,
    this.t,
    this.board,
    this.scores,
    this.highlight,
    this.hColor,
    this.arrowFrom,
    this.showCounts,
  );
  final BoardGeometry g;
  final BoardTheme t;
  final List<int> board;
  final List<int> scores;
  final Set<int> highlight;
  final Color hColor;
  final int? arrowFrom;
  final bool showCounts;

  @override
  void paint(Canvas canvas, Size size) {
    for (final p in highlight) {
      final r = g.pitRect(p).inflate(3);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          r,
          Radius.elliptical(r.width / 2, r.height / 2),
        ),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3
          ..color = hColor
          ..maskFilter = const MaskFilter.blur(BlurStyle.solid, 3),
      );
    }
    final sz = g.seedR * 2;
    var id = 0;
    void seedAt(Offset c) {
      final paintSize = Size(sz * 1.24, sz);
      canvas.save();
      canvas.translate(c.dx - paintSize.width / 2, c.dy - paintSize.height / 2);
      SeedPainter(
        t.seeds[(id * 7 + id ~/ 5) % t.seeds.length],
        t.seedHighlight,
        (id * 1.37) % pi,
      ).paint(canvas, paintSize);
      canvas.restore();
      id++;
    }

    for (var pit = 0; pit < kPits; pit++) {
      for (var k = 0; k < board[pit]; k++) {
        seedAt(g.seedInPit(pit, k));
      }
      if (showCounts) {
        final r = g.pitRect(pit);
        final tp = TextPainter(
          text: TextSpan(
            text: '${board[pit]}',
            style: TextStyle(
              fontFamily: 'Baloo2',
              fontSize: g.pitW * 0.25,
              fontWeight: FontWeight.w800,
              color: Colors.white.withValues(alpha: board[pit] == 0 ? 0.35 : 1),
              shadows: const [Shadow(color: Colors.black54, blurRadius: 3)],
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        final y = pit < kPitsPerSide
            ? g.boardRect.bottom - g.pad * 0.06 - tp.height
            : g.boardRect.top + g.pad * 0.08;
        tp.paint(canvas, Offset(r.center.dx - tp.width / 2, y));
      }
    }
    if (g.trays) {
      for (final p in [0, 1]) {
        for (var k = 0; k < scores[p]; k++) {
          seedAt(g.seedInStore(p, k));
        }
      }
    }
    if (arrowFrom != null) _arrow(canvas);
  }

  void _arrow(Canvas canvas) {
    final from = arrowFrom!;
    final n = board[from] == 0 ? 4 : board[from];
    final pts = <Offset>[g.pitCenter(from)];
    var i = from;
    for (var k = 0; k < n; k++) {
      i = (i + 1) % kPits;
      pts.add(g.pitCenter(i));
    }
    final path = Path()..moveTo(pts.first.dx, pts.first.dy);
    for (var k = 1; k < pts.length; k++) {
      final a = pts[k - 1], b = pts[k];
      final mid = Offset((a.dx + b.dx) / 2, (a.dy + b.dy) / 2);
      final bend = (a.dy - b.dy).abs() > 1
          ? Offset(a.dx < g.size.width / 2 ? -g.pitW * 0.5 : g.pitW * 0.5, 0)
          : Offset(
              0,
              a.dy > g.boardRect.center.dy ? g.pitW * 0.12 : -g.pitW * 0.12,
            );
      path.quadraticBezierTo(mid.dx + bend.dx, mid.dy + bend.dy, b.dx, b.dy);
    }
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round
      ..color = const Color(0xFFFFE082);
    canvas.drawPath(path, paint);
    final end = pts.last, prev = pts[pts.length - 2];
    final ang = atan2(end.dy - prev.dy, end.dx - prev.dx);
    final head = Path()
      ..moveTo(end.dx, end.dy)
      ..lineTo(end.dx - cos(ang - 0.5) * 12, end.dy - sin(ang - 0.5) * 12)
      ..moveTo(end.dx, end.dy)
      ..lineTo(end.dx - cos(ang + 0.5) * 12, end.dy - sin(ang + 0.5) * 12);
    canvas.drawPath(head, paint);
  }

  @override
  bool shouldRepaint(_StaticSeeds o) => true;
}
