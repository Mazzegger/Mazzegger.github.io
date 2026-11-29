import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../game/ai.dart';

enum AnimSpeed {
  normal('Normale', 250),
  rapide('Rapide', 150),
  eclair('Éclair', 70);

  const AnimSpeed(this.label, this.stepMs);
  final String label;
  final int stepMs;
}

enum FirstPlayer {
  alterner('Chacun son tour'),
  moi('Moi'),
  ordinateur("L'ordinateur");

  const FirstPlayer(this.label);
  final String label;
}

class LevelStats {
  LevelStats({
    this.played = 0,
    this.won = 0,
    this.lost = 0,
    this.drawn = 0,
    this.best = 0,
    this.streak = 0,
    this.bestStreak = 0,
  });
  int played, won, lost, drawn, best, streak, bestStreak;

  Map<String, int> toJson() => {
    'p': played,
    'w': won,
    'l': lost,
    'd': drawn,
    'b': best,
    's': streak,
    'bs': bestStreak,
  };
  factory LevelStats.fromJson(Map<String, dynamic> j) => LevelStats(
    played: j['p'] ?? 0,
    won: j['w'] ?? 0,
    lost: j['l'] ?? 0,
    drawn: j['d'] ?? 0,
    best: j['b'] ?? 0,
    streak: j['s'] ?? 0,
    bestStreak: j['bs'] ?? 0,
  );
}

/// Réglages, progression et partie en cours, enregistrés sur l'appareil.
class AppSettings extends ChangeNotifier {
  AppSettings._(this._p);
  final SharedPreferences _p;

  static late AppSettings instance;

  static Future<AppSettings> load() async {
    final p = await SharedPreferences.getInstance();
    return instance = AppSettings._(p).._read();
  }

  bool sound = true;
  bool music = true;
  bool haptics = true;
  bool showMoves = true;
  AnimSpeed speed = AnimSpeed.normal;
  FirstPlayer firstPlayer = FirstPlayer.alterner;
  String boardTheme = 'iroko';
  Set<String> unlocked = {'iroko'};
  Map<AiLevel, LevelStats> stats = {
    for (final l in AiLevel.values) l: LevelStats(),
  };
  int duoGames = 0;
  int gamesFinished = 0;
  int humanStartsNext = 1; // pour « à tour de rôle »
  bool tutorialDone = false;
  bool reviewAsked = false;
  AiLevel lastLevel = AiLevel.amateur;

  void _read() {
    sound = _p.getBool('sound') ?? true;
    music = _p.getBool('music') ?? true;
    haptics = _p.getBool('haptics') ?? true;
    showMoves = _p.getBool('showMoves') ?? true;
    speed =
        AnimSpeed.values.asNameMap()[_p.getString('speed')] ?? AnimSpeed.normal;
    firstPlayer =
        FirstPlayer.values.asNameMap()[_p.getString('first')] ??
        FirstPlayer.alterner;
    boardTheme = _p.getString('board') ?? 'iroko';
    unlocked = {'iroko', ...?_p.getStringList('unlocked')};
    if (!unlocked.contains(boardTheme)) boardTheme = 'iroko';
    final s = _p.getString('stats');
    if (s != null) {
      final m = jsonDecode(s) as Map<String, dynamic>;
      for (final l in AiLevel.values) {
        if (m[l.name] != null) stats[l] = LevelStats.fromJson(m[l.name]);
      }
    }
    duoGames = _p.getInt('duo') ?? 0;
    gamesFinished = _p.getInt('finished') ?? 0;
    humanStartsNext = _p.getInt('hsn') ?? 1;
    tutorialDone = _p.getBool('tuto') ?? false;
    reviewAsked = _p.getBool('review') ?? false;
    lastLevel =
        AiLevel.values.asNameMap()[_p.getString('lastLevel')] ??
        AiLevel.amateur;
  }

  void update(void Function(AppSettings s) change) {
    change(this);
    _write();
    notifyListeners();
  }

  void _write() {
    _p.setBool('sound', sound);
    _p.setBool('music', music);
    _p.setBool('haptics', haptics);
    _p.setBool('showMoves', showMoves);
    _p.setString('speed', speed.name);
    _p.setString('first', firstPlayer.name);
    _p.setString('board', boardTheme);
    _p.setStringList('unlocked', unlocked.toList());
    _p.setString(
      'stats',
      jsonEncode({for (final e in stats.entries) e.key.name: e.value.toJson()}),
    );
    _p.setInt('duo', duoGames);
    _p.setInt('finished', gamesFinished);
    _p.setInt('hsn', humanStartsNext);
    _p.setBool('tuto', tutorialDone);
    _p.setBool('review', reviewAsked);
    _p.setString('lastLevel', lastLevel.name);
  }

  /// Le joueur humain commence-t-il la prochaine partie contre l'ordinateur ?
  bool takeHumanStarts() {
    switch (firstPlayer) {
      case FirstPlayer.moi:
        return true;
      case FirstPlayer.ordinateur:
        return false;
      case FirstPlayer.alterner:
        final r = humanStartsNext == 1;
        humanStartsNext = r ? 0 : 1;
        _p.setInt('hsn', humanStartsNext);
        return r;
    }
  }

  void resetStats() => update((s) {
    s.stats = {for (final l in AiLevel.values) l: LevelStats()};
    s.duoGames = 0;
  });

  // ---- Partie sauvegardée ----
  String? get savedGame => _p.getString('saved');
  set savedGame(String? v) {
    if (v == null) {
      _p.remove('saved');
    } else {
      _p.setString('saved', v);
    }
    notifyListeners();
  }
}
