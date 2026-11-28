import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../game/rules.dart';

/// Où se trouve une graine à l'écran.
enum SpotKind { pit, hand, store }

class SeedSpot {
  const SeedSpot(this.kind, this.index, this.slot);
  final SpotKind kind;

  /// Case (pit/hand) ou joueur (store).
  final int index;
  final int slot;
}

/// Géométrie de la zone de jeu : grenier adverse, plateau, grenier du joueur.
class BoardGeometry {
  /// [size] : place disponible. La largeur fixe la taille des cases ; la
  /// hauteur disponible permet d'allonger les cases et les greniers.
  BoardGeometry(Size available, {this.trays = true}) {
    final w = available.width;
    pad = w * 0.035;
    pitW = (w - pad * 2 - pad * 0.6) / 6;
    gap = trays ? pitW * 0.16 : 0;
    final h = available.height;
    final trayBase = trays ? pitW : 0.0;
    // Hauteur minimale : cases 1,22 × largeur, greniers 1 × largeur.
    final minH = trayBase * 2 + gap * 2 + pitW * 1.22 * 2 + pad * 2.4;
    final extra = (h.isFinite ? h - minH : 0.0).clamp(0.0, double.infinity);
    // L'espace en plus va aux cases (jusqu'à 2 × largeur) puis aux greniers.
    final pitExtra = min(extra / 2, pitW * (2.0 - 1.22));
    pitH = pitW * 1.22 + pitExtra;
    final trayExtra = trays
        ? min((extra - pitExtra * 2) / 2, pitW * 0.45)
        : 0.0;
    trayH = trayBase + max(0.0, trayExtra);
    boardRect = Rect.fromLTWH(0, trayH + gap, w, pitH * 2 + pad * 2.4);
    topTray = Rect.fromLTWH(pad * 1.2, 0, w - pad * 2.4, trayH);
    bottomTray = Rect.fromLTWH(
      pad * 1.2,
      boardRect.bottom + gap,
      w - pad * 2.4,
      trayH,
    );
    seedR = pitW * (0.118 + 0.03 * (pitExtra / (pitW * 0.78)));
    size = Size(w, bottomTray.bottom);
  }

  /// Hauteur minimale pour une largeur donnée.
  static double heightFor(double width, {bool trays = true}) =>
      BoardGeometry(Size(width, 0), trays: trays).size.height;

  /// Largeur maximale qui tient dans [box].
  static double widthFitting(Size box, {bool trays = true}) {
    final h1 = heightFor(box.width, trays: trays);
    if (h1 <= box.height) return box.width;
    return box.width * box.height / h1;
  }

  final bool trays;
  late final Size size;
  late final double pad, pitW, pitH, trayH, gap, seedR;
  late final Rect boardRect, topTray, bottomTray;

  /// Colonne (0..5, de gauche à droite) et rangée (0 = haut) d'une case.
  (int col, int row) cell(int pit) =>
      pit < kPitsPerSide ? (pit, 1) : (kPits - 1 - pit, 0);

  Rect pitRect(int pit) {
    final (col, row) = cell(pit);
    final x = pad + pad * 0.3 + col * pitW;
    final y = boardRect.top + pad * 0.9 + row * (pitH + pad * 0.6);
    return Rect.fromLTWH(x, y, pitW, pitH).deflate(pitW * 0.06);
  }

  Rect trayOf(int player) => player == 0 ? bottomTray : topTray;

  Offset pitCenter(int pit) => pitRect(pit).center;

  /// Position (centre) d'une graine dans une case selon son rang : motif en
  /// tournesol, puis empilement léger au-delà de 12 graines.
  Offset seedInPit(int pit, int slot) {
    final r = pitRect(pit);
    final rx = r.width * 0.30, ry = min(r.height * 0.33, r.width * 0.46);
    final layer = slot ~/ 12;
    final k = slot % 12;
    final phase = pit * 0.7 + layer * 1.1;
    final rr = sqrt((k + 0.55) / 12.0) * (layer == 0 ? 1.0 : 0.72);
    final th = k * 2.39996 + phase;
    return Offset(
      r.center.dx + cos(th) * rx * rr,
      r.center.dy + sin(th) * ry * rr - layer * seedR * 0.35,
    );
  }

  /// Graines tenues « dans la main », au-dessus de la case en cours.
  Offset seedInHand(int pit, int slot) {
    final c = pitCenter(pit);
    final (_, row) = cell(pit);
    final lift = (row == 1 ? -1 : 1) * min(pitH * 0.42, pitW * 0.62);
    final rr = sqrt((slot % 14 + 0.5) / 14.0) * pitW * 0.26;
    final th = slot * 2.39996;
    return Offset(
      c.dx + cos(th) * rr,
      c.dy + lift + sin(th) * rr * 0.8 - (slot ~/ 14) * 3,
    );
  }

  /// Graines dans un grenier : répartition quasi aléatoire régulière.
  Offset seedInStore(int player, int slot) {
    final t = trayOf(player).deflate(seedR * 1.6);
    final fx = (0.5 + slot * 0.6180339887) % 1.0;
    final h = sin(slot * 12.9898 + 78.233) * 43758.5453;
    final fy = h - h.floorToDouble();
    return Offset(t.left + fx * t.width, t.top + fy * t.height);
  }

  Offset spotCenter(SeedSpot s) => switch (s.kind) {
    SpotKind.pit => seedInPit(s.index, s.slot),
    SpotKind.hand => seedInHand(s.index, s.slot),
    SpotKind.store => seedInStore(s.index, s.slot),
  };

  /// Case touchée, ou -1.
  int hitPit(Offset p) {
    for (var i = 0; i < kPits; i++) {
      if (pitRect(i).inflate(pitW * 0.05).contains(p)) return i;
    }
    return -1;
  }
}
