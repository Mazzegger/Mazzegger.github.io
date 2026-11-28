import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';

import '../services/settings.dart';
import '../services/sound.dart';
import '../ui/board_geometry.dart';
import 'ai.dart';
import 'rules.dart';

enum GameMode { vsAi, duo }

/// Pilote une partie : coups, animation graine par graine, tour de
/// l'ordinateur, annulation, conseils et sauvegarde.
class GameController extends ChangeNotifier {
  GameController.newGame({
    required this.mode,
    this.level = AiLevel.amateur,
    bool humanStarts = true,
  }) : state = GameState.initial(firstPlayer: humanStarts ? 0 : 1) {
    _syncSeeds();
    _save();
    _afterTurn(initial: true);
  }

  GameController._restored(
    this.mode,
    this.level,
    this.state,
    this.history,
    this.freeUndos,
    this.freeHints,
  ) {
    _syncSeeds();
    _afterTurn(initial: true);
  }

  /// Reprend la partie sauvegardée, ou `null`.
  static GameController? restore() {
    final raw = AppSettings.instance.savedGame;
    if (raw == null) return null;
    try {
      final j = jsonDecode(raw) as Map<String, dynamic>;
      final s = GameState.fromJson(j['state']);
      if (s.over) return null;
      return GameController._restored(
        GameMode.values.byName(j['mode']),
        AiLevel.values.byName(j['level']),
        s,
        [for (final h in (j['history'] as List)) GameState.fromJson(h)],
        j['freeUndos'] ?? 1,
        j['freeHints'] ?? 1,
      );
    } catch (_) {
      return null;
    }
  }

  static String? describeSaved() {
    final raw = AppSettings.instance.savedGame;
    if (raw == null) return null;
    try {
      final j = jsonDecode(raw) as Map<String, dynamic>;
      final s = GameState.fromJson(j['state']);
      if (s.over) return null;
      final who = j['mode'] == 'duo'
          ? 'À deux'
          : 'Contre ${AiLevel.values.byName(j['level']).label}';
      return '$who · ${s.scores[0]} – ${s.scores[1]}';
    } catch (_) {
      return null;
    }
  }

  final GameMode mode;
  final AiLevel level;
  GameState state;

  /// États avant chaque coup du joueur humain (pour « Annuler »).
  List<GameState> history = [];
  int freeUndos = 1;
  int freeHints = 1;

  /// Position visuelle des 48 graines.
  final List<SeedSpot> seeds = List.filled(
    kTotalSeeds,
    const SeedSpot(SpotKind.pit, 0, 0),
  );
  int handPit = 0;

  bool animating = false;
  bool aiThinking = false;
  int? lastPit;
  int? hintPit;
  Set<int> flashPits = {};
  String? banner; // message bref (« Grand chelem ! », etc.)
  bool _disposed = false;
  int _token = 0;

  bool get isAiTurn =>
      mode == GameMode.vsAi && state.toMove == 1 && !state.over;
  bool get humanCanPlay =>
      !state.over && !animating && !aiThinking && !isAiTurn;
  bool get busy => animating || aiThinking;
  bool get canUndo => !busy && history.isNotEmpty && !state.over;

  List<int> get playableNow => humanCanPlay ? state.legalMoves() : const [];

  int countIn(int pit) =>
      seeds.where((s) => s.kind == SpotKind.pit && s.index == pit).length;
  int countStore(int player) =>
      seeds.where((s) => s.kind == SpotKind.store && s.index == player).length;
  int get handCount => seeds.where((s) => s.kind == SpotKind.hand).length;

  int _speedMs() => AppSettings.instance.speed.stepMs;

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  @override
  void dispose() {
    _disposed = true;
    _token++;
    super.dispose();
  }

  /// Replace les graines selon l'état (sans animation de semis).
  void _syncSeeds() {
    var id = 0;
    for (var pit = 0; pit < kPits; pit++) {
      for (var k = 0; k < state.board[pit]; k++) {
        seeds[id++] = SeedSpot(SpotKind.pit, pit, k);
      }
    }
    for (final p in [0, 1]) {
      for (var k = 0; k < state.scores[p]; k++) {
        seeds[id++] = SeedSpot(SpotKind.store, p, k);
      }
    }
  }

  Future<void> _wait(int ms, int token) async {
    await Future<void>.delayed(Duration(milliseconds: ms));
    if (token != _token || _disposed) throw _Cancelled();
  }

  /// Le joueur humain touche une case.
  Future<String?> tapPit(int pit) async {
    if (!humanCanPlay) return null;
    if (!state.isLegal(pit)) {
      if (!isOwnPit(state.toMove, pit)) return null;
      if (state.board[pit] == 0) return 'Cette case est vide.';
      return 'Votre adversaire n’a plus de graines : vous devez le nourrir !';
    }
    history.add(state);
    await _play(pit);
    return null;
  }

  Future<void> _play(int pit) async {
    final token = ++_token;
    hintPit = null;
    banner = null;
    final r = state.play(pit);
    animating = true;
    _notify();
    try {
      await _animate(r, token);
    } on _Cancelled {
      return;
    }
    state = r.after;
    animating = false;
    if (state.over) {
      _syncSeeds();
      _recordResult();
    }
    _save();
    _notify();
    _afterTurn();
  }

  Future<void> _animate(MoveResult r, int token) async {
    final step = _speedMs();
    lastPit = r.pit;
    // 1. On ramasse les graines.
    final picked = <int>[];
    for (var i = 0; i < seeds.length; i++) {
      if (seeds[i].kind == SpotKind.pit && seeds[i].index == r.pit) {
        picked.add(i);
      }
    }
    picked.sort((a, b) => seeds[a].slot.compareTo(seeds[b].slot));
    handPit = r.pit;
    for (var k = 0; k < picked.length; k++) {
      seeds[picked[k]] = SeedSpot(SpotKind.hand, r.pit, k);
    }
    SoundService.instance.play(Sfx.pick, volume: 0.8);
    _notify();
    await _wait(step + 120, token);

    // 2. Semis, une graine par case.
    var remaining = List<int>.of(picked);
    for (final target in r.sown) {
      final id = remaining.removeLast();
      handPit = target;
      seeds[id] = SeedSpot(SpotKind.pit, target, countIn(target));
      for (var k = 0; k < remaining.length; k++) {
        seeds[remaining[k]] = SeedSpot(SpotKind.hand, target, k);
      }
      _notify();
      await _wait((step * 0.55).round(), token);
      SoundService.instance.seed();
      await _wait((step * 0.45).round(), token);
    }

    // 3. Prises.
    if (r.grandSlam) {
      banner = 'Grand chelem : prendre toutes les graines adverses est interdit, aucune prise !';
      _notify();
      await _wait(900, token);
    }
    if (r.captured.isNotEmpty) {
      flashPits = {for (final c in r.captured) c.pit};
      _notify();
      await _wait(380, token);
      for (final c in r.captured) {
        for (var i = 0; i < seeds.length; i++) {
          if (seeds[i].kind == SpotKind.pit && seeds[i].index == c.pit) {
            seeds[i] = SeedSpot(SpotKind.store, r.player, countStore(r.player));
          }
        }
      }
      flashPits = {};
      SoundService.instance.play(Sfx.capture);
      _notify();
      await _wait(620, token);
    }

    // 4. Fin de partie : chacun ramasse les graines de son camp.
    final after = r.after;
    if (after.over && after.endReason != EndReason.majority) {
      await _wait(300, token);
      for (var i = 0; i < seeds.length; i++) {
        if (seeds[i].kind == SpotKind.pit) {
          final owner = seeds[i].index < kPitsPerSide ? 0 : 1;
          seeds[i] = SeedSpot(SpotKind.store, owner, countStore(owner));
        }
      }
      SoundService.instance.play(Sfx.capture, volume: 0.8);
      _notify();
      await _wait(700, token);
    }
  }

  void _afterTurn({bool initial = false}) {
    if (state.over || _disposed) return;
    if (isAiTurn) {
      _aiMove(initial: initial);
    } else if (mode == GameMode.vsAi && state.legalMoves().isNotEmpty) {
      final opp = state.seedsOnSide(1);
      if (opp == 0) {
        banner = 'L’ordinateur n’a plus de graines : vous devez le nourrir !';
        _notify();
      }
    } else if (mode == GameMode.duo &&
        state.seedsOnSide(1 - state.toMove) == 0) {
      banner = 'Il faut nourrir l’adversaire : il n’a plus de graines !';
      _notify();
    }
  }

  Future<void> _aiMove({bool initial = false}) async {
    final token = _token;
    aiThinking = true;
    _notify();
    final sw = Stopwatch()..start();
    final req = AiRequest(
      List.of(state.board),
      List.of(state.scores),
      1,
      level,
      Random().nextInt(1 << 30),
    );
    int move;
    try {
      move = kIsWeb ? chooseMove(req) : await compute(chooseMove, req);
    } catch (_) {
      move = chooseMove(req);
    }
    final minThink = initial ? 900 : 550;
    final left = minThink - sw.elapsedMilliseconds;
    if (left > 0) await Future<void>.delayed(Duration(milliseconds: left));
    if (token != _token || _disposed) return;
    aiThinking = false;
    final legal = state.legalMoves();
    if (legal.isEmpty) {
      _notify();
      return;
    }
    // Sécurité : ne jamais bloquer la partie si l'IA renvoie un coup invalide.
    if (!legal.contains(move)) move = legal.first;
    await _play(move);
  }

  /// Annule le dernier coup du joueur (et la réponse de l'ordinateur).
  void undo() {
    if (!canUndo) return;
    _token++;
    state = history.removeLast();
    lastPit = null;
    hintPit = null;
    banner = null;
    flashPits = {};
    aiThinking = false;
    animating = false;
    _syncSeeds();
    _save();
    _notify();
    _afterTurn();
  }

  /// Calcule le meilleur coup pour le joueur au trait.
  Future<void> computeHint() async {
    if (!humanCanPlay) return;
    final token = _token;
    aiThinking = true;
    _notify();
    final req = AiRequest(
      List.of(state.board),
      List.of(state.scores),
      state.toMove,
      AiLevel.maitre,
      0,
    );
    int m;
    try {
      m = kIsWeb ? bestMoveForHint(req) : await compute(bestMoveForHint, req);
    } catch (_) {
      m = bestMoveForHint(req);
    }
    if (token != _token || _disposed) return;
    aiThinking = false;
    hintPit = m;
    SoundService.instance.play(Sfx.hint);
    _notify();
  }

  void _recordResult() {
    AppSettings.instance.update((s) {
      s.gamesFinished++;
      if (mode == GameMode.duo) {
        s.duoGames++;
        return;
      }
      final st = s.stats[level]!;
      st.played++;
      switch (state.winner) {
        case 0:
          st.won++;
          st.streak++;
          st.bestStreak = max(st.bestStreak, st.streak);
        case 1:
          st.lost++;
          st.streak = 0;
        default:
          st.drawn++;
      }
      st.best = max(st.best, state.scores[0]);
    });
  }

  void clearBanner() {
    banner = null;
    _notify();
  }

  void _save() {
    final s = AppSettings.instance;
    if (state.over) {
      s.savedGame = null;
      return;
    }
    s.savedGame = jsonEncode({
      'mode': mode.name,
      'level': level.name,
      'state': state.toJson(),
      'history': [
        for (final h
            in history.length > 30
                ? history.sublist(history.length - 30)
                : history)
          h.toJson(),
      ],
      'freeUndos': freeUndos,
      'freeHints': freeHints,
    });
  }

  void saveNow() => _save();
}

class _Cancelled implements Exception {}
