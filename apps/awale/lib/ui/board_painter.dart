import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../game/rules.dart';
import '../theme/board_themes.dart';
import 'board_geometry.dart';

/// Le plateau en bois sculpté et les deux greniers (statique).
class BoardPainter extends CustomPainter {
  BoardPainter(this.theme, this.g);
  final BoardTheme theme;
  final BoardGeometry g;

  @override
  void paint(Canvas canvas, Size size) {
    final body = RRect.fromRectAndRadius(
      g.boardRect.deflate(g.pad * 0.15),
      Radius.circular(g.pitW * 0.42),
    );

    // Ombre portée.
    canvas.drawRRect(
      body.shift(Offset(0, g.pitW * 0.12)),
      Paint()
        ..color = Colors.black.withValues(alpha: 0.28)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, g.pitW * 0.14),
    );

    // Bois.
    canvas.drawRRect(
      body,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            theme.woodLight,
            Color.lerp(theme.woodLight, theme.woodDark, 0.55)!,
            theme.woodDark,
          ],
          stops: const [0, 0.55, 1],
        ).createShader(body.outerRect),
    );

    canvas.save();
    canvas.clipRRect(body);
    _grain(canvas, body.outerRect);
    _pattern(canvas, body.outerRect);
    canvas.restore();

    // Biseau.
    canvas.drawRRect(
      body.deflate(1.2),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Colors.white.withValues(alpha: 0.45),
            Colors.black.withValues(alpha: 0.35),
          ],
        ).createShader(body.outerRect),
    );

    // Rainure centrale.
    final midY = (g.pitRect(0).top + g.pitRect(6).bottom) / 2;
    final groove = Rect.fromLTRB(
      body.left + g.pitW * 0.5,
      midY - 1.5,
      body.right - g.pitW * 0.5,
      midY + 1.5,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(groove, const Radius.circular(2)),
      Paint()..color = Colors.black.withValues(alpha: 0.18),
    );
    canvas.drawLine(
      groove.bottomLeft.translate(0, 1),
      groove.bottomRight.translate(0, 1),
      Paint()
        ..color = Colors.white.withValues(alpha: 0.18)
        ..strokeWidth = 1,
    );

    for (var i = 0; i < kPits; i++) {
      _hollow(canvas, g.pitRect(i), oval: true);
    }
    if (g.trays) {
      for (final p in [0, 1]) {
        _tray(canvas, g.trayOf(p));
      }
    }
  }

  void _grain(Canvas canvas, Rect r) {
    final rng = Random(theme.id.hashCode);
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..color = theme.grain;
    final lines = (r.height / 3.2).round();
    for (var i = 0; i < lines; i++) {
      final y0 = r.top + rng.nextDouble() * r.height;
      final amp = 1.5 + rng.nextDouble() * 5;
      final freq = 0.004 + rng.nextDouble() * 0.012;
      final ph = rng.nextDouble() * 6.28;
      paint.strokeWidth = 0.5 + rng.nextDouble() * 1.4;
      final path = Path()..moveTo(r.left, y0);
      for (var x = r.left; x <= r.right; x += 6) {
        path.lineTo(
          x,
          y0 + sin(x * freq + ph) * amp + sin(x * freq * 3.1) * amp * 0.3,
        );
      }
      canvas.drawPath(path, paint);
    }
    // Quelques nœuds du bois.
    for (var i = 0; i < 3; i++) {
      final c = Offset(
        r.left + rng.nextDouble() * r.width,
        r.top + rng.nextDouble() * r.height,
      );
      for (var k = 1; k <= 4; k++) {
        canvas.drawOval(
          Rect.fromCenter(center: c, width: k * 7.0, height: k * 3.2),
          paint..strokeWidth = 0.8,
        );
      }
    }
  }

  void _pattern(Canvas canvas, Rect r) {
    final p = Paint()..color = theme.patternColor;
    switch (theme.pattern) {
      case BoardPattern.none:
        return;
      case BoardPattern.korhogo:
        // Frises de triangles et de points, comme sur les toiles peintes.
        final band = g.pad * 0.55;
        for (final y in [r.top + band * 0.9, r.bottom - band * 0.9]) {
          final up = y < r.center.dy;
          for (
            var x = r.left + g.pitW * 0.6;
            x < r.right - g.pitW * 0.6;
            x += band * 1.25
          ) {
            final path = Path()
              ..moveTo(x, y + (up ? band * 0.45 : -band * 0.45))
              ..lineTo(x + band * 0.55, y + (up ? -band * 0.45 : band * 0.45))
              ..lineTo(x + band * 1.1, y + (up ? band * 0.45 : -band * 0.45))
              ..close();
            canvas.drawPath(path, p);
          }
        }
        for (final x in [r.left + band * 1.1, r.right - band * 1.1]) {
          for (
            var y = r.top + g.pitW * 0.7;
            y < r.bottom - g.pitW * 0.6;
            y += band * 1.1
          ) {
            canvas.drawCircle(Offset(x, y), band * 0.22, p);
          }
        }
      case BoardPattern.pagne:
        // Bandes verte et blanche aux deux extrémités.
        final w = g.pad * 0.34;
        for (final x0 in [
          r.left + g.pad * 0.35,
          r.right - g.pad * 0.35 - w * 3,
        ]) {
          canvas.drawRect(
            Rect.fromLTWH(x0, r.top, w, r.height),
            Paint()..color = const Color(0xFF169B62),
          );
          canvas.drawRect(
            Rect.fromLTWH(x0 + w, r.top, w, r.height),
            Paint()..color = const Color(0xFFFFFFFF),
          );
          canvas.drawRect(
            Rect.fromLTWH(x0 + w * 2, r.top, w, r.height),
            Paint()..color = const Color(0xFF169B62),
          );
        }
        final dots = Paint()..color = Colors.white.withValues(alpha: 0.35);
        for (
          var x = r.left + g.pitW * 0.8;
          x < r.right - g.pitW * 0.8;
          x += g.pitW * 0.33
        ) {
          canvas.drawCircle(Offset(x, r.top + g.pad * 0.45), 1.6, dots);
          canvas.drawCircle(Offset(x, r.bottom - g.pad * 0.45), 1.6, dots);
        }
      case BoardPattern.stars:
        final rng = Random(42);
        for (var i = 0; i < 70; i++) {
          final c = Offset(
            r.left + rng.nextDouble() * r.width,
            r.top + rng.nextDouble() * r.height,
          );
          canvas.drawCircle(
            c,
            0.5 + rng.nextDouble() * 1.1,
            p
              ..color = theme.patternColor.withValues(
                alpha: 0.2 + rng.nextDouble() * 0.6,
              ),
          );
        }
    }
  }

  /// Creux sculpté (case ou grenier).
  void _hollow(Canvas canvas, Rect r, {required bool oval}) {
    final rr = oval
        ? RRect.fromRectAndRadius(
            r,
            Radius.elliptical(r.width / 2, r.height / 2),
          )
        : RRect.fromRectAndRadius(r, Radius.circular(r.height * 0.42));
    // Lèvre claire.
    canvas.drawRRect(
      rr.inflate(2.2),
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Colors.black.withValues(alpha: 0.30),
            theme.pitRim.withValues(alpha: 0.95),
          ],
        ).createShader(r.inflate(3)),
    );
    // Fond du creux.
    canvas.drawRRect(
      rr,
      Paint()
        ..shader = RadialGradient(
          center: const Alignment(0, 0.25),
          radius: 0.85,
          colors: [
            Color.lerp(theme.pitDeep, theme.woodDark, 0.55)!,
            theme.pitDeep,
          ],
        ).createShader(r),
    );
    // Ombre intérieure en haut.
    canvas.save();
    canvas.clipRRect(rr);
    canvas.drawRRect(
      rr.shift(Offset(0, r.height * 0.10)).inflate(r.height * 0.06),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = r.height * 0.16
        ..color = Colors.black.withValues(alpha: 0.35)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, r.height * 0.06),
    );
    canvas.restore();
  }

  void _tray(Canvas canvas, Rect r) {
    final outer = RRect.fromRectAndRadius(r, Radius.circular(r.height * 0.5));
    canvas.drawRRect(
      outer.shift(Offset(0, g.pitW * 0.08)),
      Paint()
        ..color = Colors.black.withValues(alpha: 0.22)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, g.pitW * 0.1),
    );
    canvas.drawRRect(
      outer,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [theme.woodLight, theme.woodDark],
        ).createShader(r),
    );
    canvas.save();
    canvas.clipRRect(outer);
    _grain(canvas, r);
    canvas.restore();
    _hollow(canvas, r.deflate(r.height * 0.13), oval: false);
  }

  @override
  bool shouldRepaint(BoardPainter old) =>
      old.theme != theme || old.g.size != g.size;
}

/// Une graine (ovale, brillante, légèrement irrégulière).
class SeedPainter extends CustomPainter {
  SeedPainter(this.color, this.highlight, this.angle, {this.lifted = false});
  final Color color;
  final Color highlight;
  final double angle;
  final bool lifted;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final w = size.width * 0.78, h = size.height * 0.64;
    canvas.save();
    canvas.translate(c.dx, c.dy);
    // Ombre (dégradé radial : bien moins coûteux qu'un flou).
    final sh = Rect.fromCenter(
      center: Offset(lifted ? 3 : 1.2, lifted ? 5 : 2.2),
      width: w * (lifted ? 1.35 : 1.2),
      height: h * (lifted ? 1.45 : 1.3),
    );
    canvas.drawOval(
      sh,
      Paint()
        ..shader = RadialGradient(
          colors: [
            Colors.black.withValues(alpha: lifted ? 0.34 : 0.45),
            Colors.black.withValues(alpha: 0),
          ],
          stops: const [0.45, 1],
        ).createShader(sh),
    );
    canvas.rotate(angle);
    final rect = Rect.fromCenter(center: Offset.zero, width: w, height: h);
    canvas.drawOval(
      rect,
      Paint()
        ..shader = RadialGradient(
          center: const Alignment(-0.35, -0.45),
          radius: 0.95,
          colors: [
            Color.lerp(color, highlight, 0.35)!,
            color,
            Color.lerp(color, Colors.black, 0.45)!,
          ],
          stops: const [0, 0.55, 1],
        ).createShader(rect),
    );
    // Reflet.
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset(-w * 0.17, -h * 0.2),
        width: w * 0.34,
        height: h * 0.22,
      ),
      Paint()..color = highlight.withValues(alpha: 0.75),
    );
    // Hile (petite marque de la graine).
    canvas.drawCircle(
      Offset(w * 0.3, h * 0.05),
      w * 0.045,
      Paint()..color = Colors.black.withValues(alpha: 0.25),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(SeedPainter old) =>
      old.color != color ||
      old.lifted != lifted ||
      old.angle != angle ||
      old.highlight != highlight;
}
