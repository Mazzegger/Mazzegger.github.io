import 'dart:async';
import 'dart:math';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'settings.dart';

enum Sfx { pick, capture, win, lose, draw, unlock, tap, hint }

/// Un son court joué par quelques lecteurs préchargés, utilisés à tour de
/// rôle. Aucun lecteur n'est créé pendant la partie : la mémoire et le
/// nombre de canaux audio restent constants.
class _Bank {
  _Bank(this.players);
  final List<AudioPlayer> players;
  int _next = 0;

  void play(double volume) {
    final p = players[_next];
    _next = (_next + 1) % players.length;
    unawaited(() async {
      try {
        await p.stop();
        await p.setVolume(volume);
        await p.resume();
      } catch (_) {}
    }());
  }
}

/// Sons du jeu, musique d'ambiance (créés par synthèse, libres de droits)
/// et vibrations.
class SoundService {
  SoundService._();
  static final instance = SoundService._();

  final _rng = Random();
  final List<_Bank> _seeds = [];
  final Map<Sfx, _Bank> _banks = {};
  AudioPlayer? _music;
  bool _ready = false;
  bool _musicPlaying = false;
  bool _appVisible = true;
  int _suspended = 0; // pubs plein écran en cours
  AppLifecycleListener? _lifecycle;
  Timer? _fade;

  static const _musicVolume = 0.30;

  Future<void> init() async {
    try {
      // Les sons du jeu se mélangent à la musique de l'utilisateur au lieu
      // de la couper.
      await AudioPlayer.global.setAudioContext(
        AudioContextConfig(focus: AudioContextConfigFocus.mixWithOthers)
            .build(),
      );
      final cache = AudioCache(prefix: 'assets/sounds/');
      Future<_Bank> bank(String file, int voices) async {
        final players = <AudioPlayer>[];
        for (var i = 0; i < voices; i++) {
          final p = AudioPlayer()..audioCache = cache;
          await p.setPlayerMode(PlayerMode.lowLatency);
          await p.setReleaseMode(ReleaseMode.stop);
          await p.setSource(AssetSource(file));
          players.add(p);
        }
        return _Bank(players);
      }

      for (var i = 1; i <= 4; i++) {
        _seeds.add(await bank('seed_$i.wav', 3));
      }
      for (final s in Sfx.values) {
        _banks[s] = await bank('${s.name}.wav', s == Sfx.tap ? 2 : 1);
      }
      _ready = true;
    } catch (e) {
      debugPrint('Sons indisponibles : $e');
    }

    _lifecycle = AppLifecycleListener(
      onStateChange: (state) {
        _appVisible = state == AppLifecycleState.resumed;
        syncMusic();
      },
    );
    syncMusic();
  }

  bool get _sfxOn => _ready && AppSettings.instance.sound;

  /// Une graine tombe dans une case.
  void seed() {
    if (_sfxOn && _seeds.isNotEmpty) {
      _seeds[_rng.nextInt(_seeds.length)].play(0.75 + _rng.nextDouble() * 0.25);
    }
    if (AppSettings.instance.haptics) HapticFeedback.selectionClick();
  }

  void play(Sfx s, {double volume = 1}) {
    if (_sfxOn) _banks[s]?.play(volume);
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

  // ------------------------------------------------------------- Musique

  /// Coupe la musique pendant une publicité plein écran.
  void suspendMusic() {
    _suspended++;
    syncMusic();
  }

  void resumeMusic() {
    _suspended = max(0, _suspended - 1);
    syncMusic();
  }

  /// Joue ou met en pause la musique selon les réglages, la visibilité de
  /// l'application et les publicités.
  Future<void> syncMusic() async {
    final want = AppSettings.instance.music && _appVisible && _suspended == 0;
    if (want == _musicPlaying) return;
    _musicPlaying = want;
    try {
      if (want) {
        final m = _music ?? await _createMusic();
        await m.setVolume(0);
        await m.resume();
        _fadeTo(m, _musicVolume, const Duration(milliseconds: 1500));
      } else if (_music != null) {
        _fade?.cancel();
        await _music!.pause();
      }
    } catch (e) {
      debugPrint('Musique indisponible : $e');
    }
  }

  Future<AudioPlayer> _createMusic() async {
    final p = AudioPlayer(playerId: 'musique')
      ..audioCache = AudioCache(prefix: 'assets/music/');
    await p.setReleaseMode(ReleaseMode.loop);
    // OGG boucle sans blanc sur Android ; iOS ne lit pas l'OGG.
    final file = !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS
        ? 'ambiance.m4a'
        : 'ambiance.ogg';
    await p.setSource(AssetSource(file));
    return _music = p;
  }

  void _fadeTo(AudioPlayer p, double target, Duration d) {
    _fade?.cancel();
    const steps = 15;
    var i = 0;
    _fade = Timer.periodic(d ~/ steps, (t) {
      i++;
      if (!_musicPlaying) {
        t.cancel();
        return;
      }
      p.setVolume(target * i / steps);
      if (i >= steps) t.cancel();
    });
  }

  void dispose() {
    _lifecycle?.dispose();
    _fade?.cancel();
  }
}
