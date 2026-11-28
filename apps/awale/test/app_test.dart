import 'package:awale/ads/ad_service.dart';
import 'package:awale/game/ai.dart';
import 'package:awale/game/controller.dart';
import 'package:awale/main.dart';
import 'package:awale/services/settings.dart';
import 'package:awale/ui/game_screen.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<void> setUpApp(WidgetTester tester) async {
  SharedPreferences.setMockInitialValues({'tuto': true, 'speed': 'eclair'});
  AdService.instance = NoAdService();
  await AppSettings.load();
  await tester.binding.setSurfaceSize(const Size(390, 844));
}

void main() {
  testWidgets('l’accueil s’affiche avec ses boutons', (tester) async {
    await setUpApp(tester);
    await tester.pumpWidget(const AwaleApp());
    await tester.pumpAndSettle();
    expect(find.text('Awalé'), findsOneWidget);
    expect(find.text('Jouer contre l’ordinateur'), findsOneWidget);
    expect(find.text('Jouer à deux'), findsOneWidget);
    expect(find.text('Règles'), findsOneWidget);
  });

  testWidgets('les écrans secondaires s’ouvrent', (tester) async {
    await setUpApp(tester);
    await tester.pumpWidget(const AwaleApp());
    await tester.pumpAndSettle();
    for (final label in ['Plateaux', 'Règles', 'Statistiques']) {
      await tester.tap(find.text(label));
      await tester.pumpAndSettle();
      expect(find.byType(BackButton), findsOneWidget, reason: label);
      await tester.tap(find.byType(BackButton));
      await tester.pumpAndSettle();
    }
  });

  testWidgets('une partie à deux se joue au toucher et se sauvegarde', (
    tester,
  ) async {
    await setUpApp(tester);
    final c = GameController.newGame(mode: GameMode.duo);
    await tester.pumpWidget(MaterialApp(home: GameScreen(controller: c)));
    await tester.pump();
    expect(c.state.toMove, 0);
    c.tapPit(2);
    for (var i = 0; i < 30; i++) {
      await tester.pump(const Duration(milliseconds: 100));
    }
    expect(c.state.toMove, 1);
    expect(c.state.board[2], 0);
    expect(AppSettings.instance.savedGame, isNotNull);
    final restored = GameController.restore()!;
    expect(restored.state.board, c.state.board);
    restored.dispose();
    // Annuler revient à la position de départ.
    c.undo();
    expect(c.state.board, List.filled(12, 4));
    await tester.pumpWidget(const SizedBox());
    await tester.pump(const Duration(seconds: 3));
  });

  test('contre l’ordinateur, il répond après le coup du joueur', () async {
    TestWidgetsFlutterBinding.ensureInitialized();
    SharedPreferences.setMockInitialValues({'speed': 'eclair'});
    await AppSettings.load();
    final c = GameController.newGame(
      mode: GameMode.vsAi,
      level: AiLevel.debutant,
    );
    await c.tapPit(0);
    for (var i = 0; i < 80 && c.state.toMove != 0; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    expect(c.state.ply, 2);
    expect(c.state.toMove, 0);
    expect(c.humanCanPlay, isTrue);
    c.dispose();
  });
}
