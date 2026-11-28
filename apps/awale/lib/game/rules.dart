// Règles de l'Awalé, variante « abapa » (la plus jouée en Côte d'Ivoire
// et en compétition).
//
// Plateau : 2 rangées de 6 cases, 4 graines par case au départ (48 graines).
// Indices : 0..5 = camp du joueur 0 (rangée du bas, de gauche à droite),
//           6..11 = camp du joueur 1 (rangée du haut, de droite à gauche).
// Les graines se sèment dans le sens inverse des aiguilles d'une montre,
// c'est-à-dire par indice croissant (modulo 12).

const int kPits = 12;
const int kPitsPerSide = 6;
const int kSeedsPerPit = 4;
const int kTotalSeeds = kPits * kSeedsPerPit; // 48
const int kWinningScore = kTotalSeeds ~/ 2 + 1; // 25

/// Nombre de coups sans prise au-delà duquel la partie est arrêtée
/// (sécurité anti-boucle, en plus de la détection de positions répétées).
const int kMaxPliesWithoutCapture = 160;

int sideStart(int player) => player * kPitsPerSide;
bool isOwnPit(int player, int pit) =>
    pit >= sideStart(player) && pit < sideStart(player) + kPitsPerSide;

enum EndReason {
  /// Un joueur a plus de 24 graines.
  majority,

  /// Le joueur devait nourrir l'adversaire et ne le pouvait pas :
  /// il ramasse les graines de son camp.
  cannotFeed,

  /// La partie tourne en boucle : chacun ramasse les graines de son camp.
  loop,
}

/// Détail d'un coup, utilisé pour l'animation et le son.
class MoveResult {
  MoveResult({
    required this.player,
    required this.pit,
    required this.before,
    required this.after,
    required this.sown,
    required this.captured,
    required this.grandSlam,
  });

  final int player;
  final int pit;
  final GameState before;
  final GameState after;

  /// Cases recevant une graine, dans l'ordre du semis.
  final List<int> sown;

  /// Cases capturées (de la dernière semée vers l'arrière) et leur contenu.
  final List<({int pit, int seeds})> captured;

  /// Le coup aurait pris toutes les graines adverses : aucune prise (règle
  /// du « grand chelem »).
  final bool grandSlam;

  int get capturedSeeds => captured.fold(0, (s, c) => s + c.seeds);
}

class GameState {
  GameState({
    required List<int> board,
    required List<int> scores,
    required this.toMove,
    this.pliesWithoutCapture = 0,
    this.ply = 0,
    this.over = false,
    this.endReason,
    Set<String>? seenPositions,
  }) : board = List<int>.unmodifiable(board),
       scores = List<int>.unmodifiable(scores),
       _seen = seenPositions ?? <String>{};

  factory GameState.initial({int firstPlayer = 0}) => GameState(
    board: List<int>.filled(kPits, kSeedsPerPit),
    scores: const [0, 0],
    toMove: firstPlayer,
  );

  final List<int> board;
  final List<int> scores;
  final int toMove;
  final int pliesWithoutCapture;
  final int ply;
  final bool over;
  final EndReason? endReason;

  /// Positions rencontrées depuis la dernière prise (détection de boucle).
  final Set<String> _seen;

  int seedsOnSide(int player) {
    var s = 0;
    final start = sideStart(player);
    for (var i = start; i < start + kPitsPerSide; i++) {
      s += board[i];
    }
    return s;
  }

  /// Gagnant : 0, 1, ou -1 pour une égalité. `null` si la partie continue.
  int? get winner {
    if (!over) return null;
    if (scores[0] > scores[1]) return 0;
    if (scores[1] > scores[0]) return 1;
    return -1;
  }

  String get positionKey => '$toMove|${board.join(',')}';

  /// Coups légaux du joueur au trait.
  List<int> legalMoves() {
    if (over) return const [];
    return legalMovesFor(board, toMove);
  }

  bool isLegal(int pit) => legalMoves().contains(pit);

  /// Joue la case [pit]. Lève une [ArgumentError] si le coup est illégal.
  MoveResult play(int pit) {
    if (!isLegal(pit)) {
      throw ArgumentError('Coup illégal : case $pit');
    }
    final player = toMove;
    final opponent = 1 - player;
    final b = List<int>.of(board);
    final sc = List<int>.of(scores);

    final sown = <int>[];
    var seeds = b[pit];
    b[pit] = 0;
    var i = pit;
    while (seeds > 0) {
      i = (i + 1) % kPits;
      if (i == pit) continue; // on saute la case de départ
      b[i]++;
      sown.add(i);
      seeds--;
    }

    // Prises : à partir de la dernière case semée, en remontant,
    // tant que l'on est chez l'adversaire et que la case contient 2 ou 3.
    final captured = <({int pit, int seeds})>[];
    var j = i;
    while (isOwnPit(opponent, j) && (b[j] == 2 || b[j] == 3)) {
      captured.add((pit: j, seeds: b[j]));
      j = (j - 1 + kPits) % kPits;
    }

    var grandSlam = false;
    if (captured.isNotEmpty) {
      final capturedTotal = captured.fold(0, (s, c) => s + c.seeds);
      final opponentSeeds = _sideSum(b, opponent);
      if (capturedTotal == opponentSeeds) {
        // Grand chelem : le coup est joué mais ne prend rien.
        grandSlam = true;
        captured.clear();
      } else {
        for (final c in captured) {
          b[c.pit] = 0;
        }
        sc[player] += capturedTotal;
      }
    }

    final didCapture = captured.isNotEmpty;
    var next = GameState(
      board: b,
      scores: sc,
      toMove: opponent,
      pliesWithoutCapture: didCapture ? 0 : pliesWithoutCapture + 1,
      ply: ply + 1,
      seenPositions: didCapture ? <String>{} : {..._seen, positionKey},
    );
    next = next._resolveEnd();

    return MoveResult(
      player: player,
      pit: pit,
      before: this,
      after: next,
      sown: sown,
      captured: captured,
      grandSlam: grandSlam,
    );
  }

  /// Vérifie les conditions de fin après un coup.
  GameState _resolveEnd() {
    if (scores[0] >= kWinningScore ||
        scores[1] >= kWinningScore ||
        (scores[0] == kTotalSeeds ~/ 2 && scores[1] == kTotalSeeds ~/ 2)) {
      return _finish(EndReason.majority, collect: false);
    }
    // Le joueur au trait doit nourrir l'adversaire s'il n'a plus de graines.
    if (legalMovesFor(board, toMove).isEmpty) {
      return _finish(EndReason.cannotFeed, collect: true);
    }
    if (_seen.contains(positionKey) ||
        pliesWithoutCapture >= kMaxPliesWithoutCapture) {
      return _finish(EndReason.loop, collect: true);
    }
    return this;
  }

  GameState _finish(EndReason reason, {required bool collect}) {
    final b = List<int>.of(board);
    final sc = List<int>.of(scores);
    if (collect) {
      for (var p = 0; p < 2; p++) {
        final start = sideStart(p);
        for (var k = start; k < start + kPitsPerSide; k++) {
          sc[p] += b[k];
          b[k] = 0;
        }
      }
    }
    return GameState(
      board: b,
      scores: sc,
      toMove: toMove,
      pliesWithoutCapture: pliesWithoutCapture,
      ply: ply,
      over: true,
      endReason: reason,
      seenPositions: _seen,
    );
  }

  Map<String, dynamic> toJson() => {
    'board': board,
    'scores': scores,
    'toMove': toMove,
    'pwc': pliesWithoutCapture,
    'ply': ply,
    'over': over,
    'end': endReason?.name,
    'seen': _seen.toList(),
  };

  factory GameState.fromJson(Map<String, dynamic> j) {
    final end = j['end'] as String?;
    return GameState(
      board: (j['board'] as List).cast<int>(),
      scores: (j['scores'] as List).cast<int>(),
      toMove: j['toMove'] as int,
      pliesWithoutCapture: j['pwc'] as int? ?? 0,
      ply: j['ply'] as int? ?? 0,
      over: j['over'] as bool? ?? false,
      endReason: end == null ? null : EndReason.values.byName(end),
      seenPositions: ((j['seen'] as List?) ?? const []).cast<String>().toSet(),
    );
  }
}

int _sideSum(List<int> b, int player) {
  var s = 0;
  final start = sideStart(player);
  for (var i = start; i < start + kPitsPerSide; i++) {
    s += b[i];
  }
  return s;
}

/// Coups légaux de [player] sur le plateau [b] (sans tenir compte de la fin
/// de partie). Si l'adversaire n'a plus de graines, seuls les coups qui lui
/// en donnent sont permis.
List<int> legalMovesFor(List<int> b, int player) {
  final start = sideStart(player);
  final mustFeed = _sideSum(b, 1 - player) == 0;
  final moves = <int>[];
  for (var i = start; i < start + kPitsPerSide; i++) {
    final s = b[i];
    if (s == 0) continue;
    if (mustFeed) {
      // Distance jusqu'à la première case adverse.
      final distance = start + kPitsPerSide - i;
      if (s < distance) continue;
    }
    moves.add(i);
  }
  return moves;
}
