import 'dart:math';

import 'rules.dart';

/// Niveaux de l'ordinateur.
enum AiLevel {
  debutant('Débutant', 'Idéal pour apprendre'),
  amateur('Amateur', 'Joue les coups évidents'),
  confirme('Confirmé', 'Un adversaire sérieux'),
  maitre('Maître', 'Calcule loin. Bonne chance !');

  const AiLevel(this.label, this.subtitle);
  final String label;
  final String subtitle;
}

/// Paramètres envoyés à l'isolate de calcul.
class AiRequest {
  const AiRequest(this.board, this.scores, this.player, this.level, this.seed);
  final List<int> board;
  final List<int> scores;
  final int player;
  final AiLevel level;
  final int seed;
}

/// Point d'entrée (compatible `compute`). Renvoie la case choisie.
int chooseMove(AiRequest r) {
  final rng = Random(r.seed);
  final moves = legalMovesFor(r.board, r.player);
  if (moves.isEmpty) return -1;
  if (moves.length == 1) return moves.first;

  switch (r.level) {
    case AiLevel.debutant:
      // Souvent au hasard, sinon le coup qui prend le plus tout de suite.
      if (rng.nextDouble() < 0.55) return moves[rng.nextInt(moves.length)];
      return _searchFixed(r, 1, rng, noise: 40);
    case AiLevel.amateur:
      if (rng.nextDouble() < 0.15) return moves[rng.nextInt(moves.length)];
      return _searchFixed(r, 3, rng, noise: 25);
    case AiLevel.confirme:
      return _searchFixed(r, 6, rng, noise: 6);
    case AiLevel.maitre:
      return _searchTimed(r, const Duration(milliseconds: 1400), maxDepth: 18);
  }
}

/// Analyse plus poussée, utilisée pour le bouton « Conseil ».
int bestMoveForHint(AiRequest r) =>
    _searchTimed(r, const Duration(milliseconds: 900), maxDepth: 14);

int _searchFixed(AiRequest r, int depth, Random rng, {required int noise}) {
  final s = _Searcher(Stopwatch()..start(), const Duration(seconds: 30));
  final scored = s.rootScores(r.board, r.scores, r.player, depth, exact: true);
  var best = -1;
  var bestScore = -_win * 4;
  for (final e in scored.entries) {
    final v = e.value + (noise > 0 ? rng.nextInt(noise * 2 + 1) - noise : 0);
    if (v > bestScore) {
      bestScore = v;
      best = e.key;
    }
  }
  return best;
}

int _searchTimed(AiRequest r, Duration budget, {required int maxDepth}) {
  final sw = Stopwatch()..start();
  final s = _Searcher(sw, budget);
  var best = legalMovesFor(r.board, r.player).first;
  for (var depth = 1; depth <= maxDepth; depth++) {
    final scored = s.rootScores(
      r.board,
      r.scores,
      r.player,
      depth,
      first: best,
    );
    if (s.timedOut) break;
    var bestScore = -_win * 4;
    for (final e in scored.entries) {
      if (e.value > bestScore) {
        bestScore = e.value;
        best = e.key;
      }
    }
    // Victoire forcée trouvée : inutile de chercher plus loin.
    if (bestScore > _win - 1000) break;
    if (sw.elapsed > budget * 0.45) break;
  }
  return best;
}

const int _win = 1000000;

class _Searcher {
  _Searcher(this.sw, this.budget);
  final Stopwatch sw;
  final Duration budget;
  bool timedOut = false;
  int _nodes = 0;

  /// Scores des coups à la racine. Avec [exact], chaque coup reçoit son
  /// score exact (utile pour ajouter du bruit aux niveaux faciles) ; sinon
  /// seul le meilleur score est exact (élagage alpha-bêta classique).
  Map<int, int> rootScores(
    List<int> board,
    List<int> scores,
    int player,
    int depth, {
    int? first,
    bool exact = false,
  }) {
    final moves = _ordered(board, player, first);
    final out = <int, int>{};
    var alpha = -_win * 2;
    const beta = _win * 2;
    for (final m in moves) {
      final b = List<int>.of(board);
      final sc = List<int>.of(scores);
      _apply(b, sc, player, m);
      final v = -_negamax(
        b,
        sc,
        1 - player,
        depth - 1,
        -beta,
        exact ? beta : -alpha,
        1,
      );
      if (timedOut) break;
      out[m] = v;
      if (v > alpha) alpha = v;
    }
    return out;
  }

  int _negamax(
    List<int> b,
    List<int> sc,
    int player,
    int depth,
    int alpha,
    int beta,
    int ply,
  ) {
    if ((++_nodes & 1023) == 0 && sw.elapsed > budget) {
      timedOut = true;
      return 0;
    }
    final opp = 1 - player;
    if (sc[player] >= kWinningScore) return _win - ply;
    if (sc[opp] >= kWinningScore) return -_win + ply;

    final moves = legalMovesFor(b, player);
    if (moves.isEmpty) {
      // Impossible de nourrir : chacun ramasse son camp (ici seul le joueur
      // au trait a des graines).
      final mine = sc[player] + _side(b, player);
      final theirs = sc[opp] + _side(b, opp);
      if (mine > theirs) return _win - ply;
      if (mine < theirs) return -_win + ply;
      return 0;
    }
    if (depth <= 0) return _evaluate(b, sc, player);

    _order(b, player, moves);
    var best = -_win * 2;
    for (final m in moves) {
      final nb = List<int>.of(b);
      final ns = List<int>.of(sc);
      _apply(nb, ns, player, m);
      final v = -_negamax(nb, ns, opp, depth - 1, -beta, -alpha, ply + 1);
      if (timedOut) return 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  List<int> _ordered(List<int> b, int player, int? first) {
    final moves = legalMovesFor(b, player);
    _order(b, player, moves);
    if (first != null && moves.remove(first)) moves.insert(0, first);
    return moves;
  }

  /// Ordonne les coups : prises d'abord (meilleure élagage alpha-bêta).
  void _order(List<int> b, int player, List<int> moves) {
    if (moves.length < 2) return;
    final gain = <int, int>{};
    for (final m in moves) {
      final nb = List<int>.of(b);
      final ns = [0, 0];
      _apply(nb, ns, player, m);
      gain[m] = ns[player] * 16 + (b[m] >= 12 ? 8 : 0);
    }
    moves.sort((x, y) => gain[y]!.compareTo(gain[x]!));
  }
}

int _side(List<int> b, int player) {
  var s = 0;
  final start = player * kPitsPerSide;
  for (var i = start; i < start + kPitsPerSide; i++) {
    s += b[i];
  }
  return s;
}

/// Évaluation du point de vue de [player] (au trait).
int _evaluate(List<int> b, List<int> sc, int player) {
  final opp = 1 - player;
  var v = (sc[player] - sc[opp]) * 100;

  final myStart = player * kPitsPerSide;
  final opStart = opp * kPitsPerSide;
  var myVulnerable = 0, opVulnerable = 0, myMoves = 0, opMoves = 0;
  var myBig = 0, opBig = 0;
  for (var k = 0; k < kPitsPerSide; k++) {
    final mine = b[myStart + k];
    final theirs = b[opStart + k];
    if (mine == 1 || mine == 2) myVulnerable++;
    if (theirs == 1 || theirs == 2) opVulnerable++;
    if (mine > 0) myMoves++;
    if (theirs > 0) opMoves++;
    if (mine >= 12) myBig += mine;
    if (theirs >= 12) opBig += theirs;
  }
  // Être au trait face à des cases fragiles est un avantage.
  v += opVulnerable * 9 - myVulnerable * 6;
  v += (myMoves - opMoves) * 4;
  // Une grosse case (« kroo ») est une menace de grande prise.
  v += (myBig - opBig) * 2;
  // Les graines de son camp comptent un peu (ramassées en fin de partie).
  v += (_side(b, player) - _side(b, opp)) * 3;
  return v;
}

/// Version rapide du coup, sans historique (pour la recherche).
void _apply(List<int> b, List<int> sc, int player, int pit) {
  final opp = 1 - player;
  var seeds = b[pit];
  b[pit] = 0;
  var i = pit;
  while (seeds > 0) {
    i = (i + 1) % kPits;
    if (i == pit) continue;
    b[i]++;
    seeds--;
  }
  final opStart = opp * kPitsPerSide;
  bool inOpp(int x) => x >= opStart && x < opStart + kPitsPerSide;
  var total = 0;
  var j = i;
  while (inOpp(j) && (b[j] == 2 || b[j] == 3)) {
    total += b[j];
    j = (j - 1 + kPits) % kPits;
  }
  if (total == 0) return;
  if (total == _side(b, opp)) return; // grand chelem : pas de prise
  j = i;
  while (inOpp(j) && (b[j] == 2 || b[j] == 3)) {
    b[j] = 0;
    j = (j - 1 + kPits) % kPits;
  }
  sc[player] += total;
}
