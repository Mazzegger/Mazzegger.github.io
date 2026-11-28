import 'dart:math';

import 'package:awale/game/ai.dart';
import 'package:awale/game/rules.dart';
import 'package:flutter_test/flutter_test.dart';

GameState state(
  List<int> board, {
  int toMove = 0,
  List<int> scores = const [0, 0],
}) {
  // Complète les scores pour que le total reste 48 (cohérence).
  return GameState(board: board, scores: scores, toMove: toMove);
}

int total(GameState s) =>
    s.board.fold(0, (a, b) => a + b) + s.scores[0] + s.scores[1];

void main() {
  test('position initiale', () {
    final s = GameState.initial();
    expect(s.board, List.filled(12, 4));
    expect(s.legalMoves(), [0, 1, 2, 3, 4, 5]);
    expect(total(s), 48);
  });

  test('semis simple dans le sens antihoraire', () {
    final r = GameState.initial().play(4);
    expect(r.sown, [5, 6, 7, 8]);
    expect(r.after.board, [4, 4, 4, 4, 0, 5, 5, 5, 5, 4, 4, 4]);
    expect(r.after.toMove, 1);
    expect(r.captured, isEmpty);
  });

  test('prise de 2 ou 3 et prises en chaîne', () {
    // Le joueur 0 joue la case 5 (3 graines) -> 6, 7, 8.
    // Cases 6, 7, 8 passent à 2, 3, 2 : prise des trois.
    final s = state([4, 4, 4, 4, 4, 3, 1, 2, 1, 5, 5, 5]);
    final r = s.play(5);
    expect(r.captured.map((c) => c.pit), [8, 7, 6]);
    expect(r.after.scores[0], 7);
    expect(r.after.board.sublist(6, 9), [0, 0, 0]);
  });

  test('la chaîne s’arrête sur une case qui ne fait pas 2 ou 3', () {
    final s = state([4, 4, 4, 4, 4, 3, 1, 4, 1, 5, 5, 5]);
    final r = s.play(5);
    expect(r.captured.map((c) => c.pit), [8]);
    expect(r.after.scores[0], 2);
  });

  test('pas de prise dans son propre camp', () {
    final s = state([1, 1, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4], scores: [10, 12]);
    final r = s.play(0);
    expect(r.captured, isEmpty);
  });

  test('la case de départ est sautée avec 12 graines ou plus', () {
    final b = List<int>.filled(12, 0);
    b[0] = 12;
    b[7] = 1;
    final r = state(b, scores: [20, 15]).play(0);
    expect(r.sown.length, 12);
    expect(r.sown.contains(0), isFalse);
    expect(r.after.board[0], 0);
    expect(r.after.board[1], 2); // reçoit deux fois
  });

  test('grand chelem : pas de prise si toutes les graines adverses seraient prises', () {
    // Le camp adverse n'a que les cases 6 et 7 (1 et 2 graines).
    final b = [0, 0, 0, 0, 2, 2, 1, 2, 0, 0, 0, 0];
    final s = state(b, scores: [20, 21]);
    final r = s.play(5); // 5 -> 6, 7 : 2 et 3 -> prendrait tout
    expect(r.grandSlam, isTrue);
    expect(r.captured, isEmpty);
    expect(r.after.scores[0], 20);
    expect(r.after.board[6], 2);
    expect(r.after.board[7], 3);
  });

  test('obligation de nourrir l’adversaire', () {
    // L'adversaire n'a rien : seules les cases qui atteignent son camp sont jouables.
    final b = [3, 1, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0];
    final s = state(b, scores: [20, 21]);
    expect(s.legalMoves(), [4, 5]);
  });

  test('impossible de nourrir : fin de partie et ramassage', () {
    // Joueur 1 joue sa dernière graine chez le joueur 0 ; le joueur 0 ne peut
    // pas le nourrir (une graine en case 0).
    final b = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1];
    final s = state(b, toMove: 1, scores: [22, 24]);
    final r = s.play(11); // 11 -> 0
    expect(r.after.over, isTrue);
    expect(r.after.endReason, EndReason.cannotFeed);
    expect(r.after.scores, [24, 24]);
    expect(r.after.winner, -1);
  });

  test('victoire à 25 graines', () {
    final b = [0, 0, 0, 0, 0, 1, 2, 4, 4, 4, 4, 4];
    final s = state(b, scores: [23, 2]);
    final r = s.play(5);
    expect(r.after.over, isTrue);
    expect(r.after.endReason, EndReason.majority);
    expect(r.after.winner, 0);
  });

  test('coup illégal refusé', () {
    final s = state([0, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4], scores: [4, 0]);
    expect(() => s.play(0), throwsArgumentError);
    expect(() => s.play(7), throwsArgumentError);
  });

  test('sérialisation JSON', () {
    var s = GameState.initial();
    s = s.play(2).after.play(8).after;
    final copy = GameState.fromJson(s.toJson());
    expect(copy.board, s.board);
    expect(copy.scores, s.scores);
    expect(copy.toMove, s.toMove);
    expect(copy.ply, s.ply);
  });

  test('l’IA prend une capture évidente', () {
    // Seule la case 5 prend (cases 7 et 8 : 5 graines).
    final s = state([4, 4, 4, 6, 5, 3, 4, 2, 1, 5, 5, 5]);
    for (final level in [AiLevel.confirme, AiLevel.maitre]) {
      final m = chooseMove(AiRequest(s.board, s.scores, 0, level, 1));
      expect(m, 5, reason: level.name);
    }
  });

  test('l’IA joue toujours un coup légal (joueur du haut aussi)', () {
    final rng = Random(3);
    for (var g = 0; g < 30; g++) {
      var s = GameState.initial(firstPlayer: g % 2);
      while (!s.over) {
        final level = AiLevel.values[rng.nextInt(3)];
        final m = chooseMove(
          AiRequest(s.board, s.scores, s.toMove, level, rng.nextInt(1 << 30)),
        );
        expect(s.legalMoves(), contains(m));
        s = s.play(m).after;
        expect(total(s), 48);
      }
      expect(s.winner, isNotNull);
    }
  });

  test('le Confirmé bat largement le Débutant', () {
    var masterWins = 0;
    for (var g = 0; g < 6; g++) {
      final masterSide = g % 2;
      var s = GameState.initial(firstPlayer: g % 3 == 0 ? 0 : 1);
      while (!s.over) {
        final level = s.toMove == masterSide
            ? AiLevel.confirme
            : AiLevel.debutant;
        final m = chooseMove(
          AiRequest(s.board, s.scores, s.toMove, level, g * 1000 + s.ply),
        );
        s = s.play(m).after;
      }
      if (s.winner == masterSide) masterWins++;
    }
    expect(masterWins, greaterThanOrEqualTo(5));
  });
}
