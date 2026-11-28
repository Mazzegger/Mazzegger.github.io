import 'dart:math';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'settings.dart';

enum Sfx { pick, capture, win, lose, draw, unlock, tap, hint }

/// Sons du jeu (créés par synthèse, libres de droits) et vibrations.
class SoundService {
  SoundService._();
  static final instance = SoundService._();

  final _rng = Random();
  final List<AudioPool> _seedPools = [];
  final Map<Sfx, AudioPool> _pools = {};
  bool _ready = false;

  Future<void> init() async {
    try {
      // Les sons du jeu se mélangent à la musique de l'utilisateur au lieu
      // de la couper.
      await AudioPlayer.global.setAudioContext(
        AudioContextConfig(focus: AudioContextConfigFocus.mixWithOthers)
            .build(),
      );
      final cache = AudioCache(prefix: 'assets/sounds/');
      for (var i = 1; i <= 4; i++) {
        _seedPools.add(
          await AudioPool.create(
            source: AssetSource('seed_$i.wav'),
            maxPlayers: 4,
            audioCache: cache,
            playerMode: PlayerMode.lowLatency,
          ),
        );
      }
      for (final s in Sfx.values) {
        _pools[s] = await AudioPool.create(
          source: AssetSource('${s.name}.wav'),
          maxPlayers: 2,
          audioCache: cache,
          playerMode: PlayerMode.lowLatency,
        );
      }
      _ready = true;
    } catch (e) {
      debugPrint('Sons indisponibles : $e');
    }
  }

  bool get _on => _ready && AppSettings.instance.sound;

  /// Une graine tombe dans une case.
  void seed() {
    if (_on) {
      _seedPools[_rng.nextInt(_seedPools.length)].start(
        volume: 0.75 + _rng.nextDouble() * 0.25,
      );
    }
    if (AppSettings.instance.haptics) HapticFeedback.selectionClick();
  }

  void play(Sfx s, {double volume = 1}) {
    if (_on) _pools[s]?.start(volume: volume);
    if (!AppSettings.instance.haptics) return;
    switch (s) {
      case Sfx.capture:
        HapticFeedback.mediumImpact();
      case Sfx.win:
      case Sfx.unlock:
        HapticFeedback.heavyImpact();
      default:
        break;
    }
  }
}
