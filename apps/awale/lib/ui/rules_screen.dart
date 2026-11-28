import 'package:material_ui/material_ui.dart';

import '../services/settings.dart';
import '../theme/app_theme.dart';
import '../theme/board_themes.dart';
import 'widgets/common.dart';

class RulesScreen extends StatelessWidget {
  const RulesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final t = BoardTheme.byId(AppSettings.instance.boardTheme);
    return Scaffold(
      appBar: AppBar(title: const Text('Règles du jeu')),
      body: WarmBackground(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(18, 4, 18, 32),
          children: [
            const _P(
              'L’awalé est un jeu de stratégie joué depuis des siècles en Afrique de l’Ouest, '
              'et très populaire en Côte d’Ivoire. Deux joueurs s’affrontent avec 48 graines. '
              'Voici les règles de la variante abapa, utilisée en compétition.',
            ),
            const _H(Icons.flag_rounded, 'Le but'),
            const _P(
              'Capturer plus de graines que l’adversaire : le premier qui en a 25 gagne. À 24 contre 24, c’est une égalité.',
            ),
            const _H(Icons.grid_view_rounded, 'Le plateau'),
            const _P(
              'Deux rangées de 6 cases, avec 4 graines dans chaque case au départ. Votre camp est la rangée du bas, celui de l’adversaire la rangée du haut. Les graines prises vont dans votre grenier.',
            ),
            _Board(
              t,
              const [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
              highlight: const {0, 1, 2, 3, 4, 5},
              caption: 'Votre camp : les 6 cases du bas',
            ),
            const _H(Icons.pan_tool_alt_rounded, 'Semer'),
            const _P(
              'À votre tour, prenez toutes les graines d’une de vos cases et déposez-en une dans chacune des cases suivantes, dans le sens inverse des aiguilles d’une montre : vers la droite en bas, puis vers la gauche en haut.',
            ),
            _Board(
              t,
              const [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
              arrow: 4,
              caption: 'La 5ᵉ case (4 graines) sème une graine dans les 4 cases suivantes',
            ),
            const _P(
              'Si une case contient 12 graines ou plus, le semis fait un tour complet : on saute alors la case de départ, qui reste vide.',
            ),
            const _H(Icons.savings_rounded, 'Prendre des graines'),
            const _P(
              'Si votre dernière graine tombe dans une case adverse qui contient alors 2 ou 3 graines, vous les prenez. Puis regardez la case juste avant : si elle est aussi chez l’adversaire avec 2 ou 3 graines, vous les prenez aussi, et ainsi de suite.',
            ),
            _Board(
              t,
              const [4, 4, 4, 4, 4, 3, 1, 2, 1, 5, 5, 5],
              arrow: 5,
              caption:
                  'La case de droite (3 graines) va semer chez l’adversaire…',
            ),
            _Board(
              t,
              const [4, 4, 4, 4, 4, 0, 2, 3, 2, 5, 5, 5],
              highlight: const {6, 7, 8},
              highlightColor: const Color(0xFF3DDC84),
              caption: '… les cases passent à 2, 3 et 2 : 7 graines prises !',
            ),
            const _H(Icons.restaurant_rounded, 'Nourrir l’adversaire'),
            const _P(
              'Si votre adversaire n’a plus aucune graine, vous devez jouer un coup qui lui en donne. Si c’est impossible, la partie s’arrête et vous ramassez les graines de votre camp.',
            ),
            _Board(
              t,
              const [3, 1, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0],
              scores: const [20, 21],
              highlight: const {4, 5},
              caption: 'Seules les cases qui atteignent le camp adverse sont jouables',
            ),
            const _H(Icons.block_rounded, 'Le grand chelem'),
            const _P(
              'Il est interdit de prendre d’un seul coup toutes les graines de l’adversaire. Le coup reste permis, mais rien n’est pris.',
            ),
            _Board(
              t,
              const [0, 0, 0, 0, 2, 2, 1, 2, 0, 0, 0, 0],
              scores: const [20, 21],
              arrow: 5,
              caption: 'Ce coup prendrait toutes les graines adverses : aucune prise',
            ),
            const _H(Icons.all_inclusive_rounded, 'Fin de partie'),
            const _P(
              'La partie se termine dès qu’un joueur a 25 graines. S’il reste trop peu de graines et que la partie tourne en boucle, elle s’arrête : chacun ramasse les graines de son camp.',
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppColors.brown,
                borderRadius: BorderRadius.circular(18),
              ),
              child: const Row(
                children: [
                  Icon(
                    Icons.tips_and_updates_rounded,
                    color: AppColors.gold,
                    size: 30,
                  ),
                  SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Astuce : gardez une case qui se remplit (un « kroo »). Avec 12 graines ou plus, elle fait le tour du plateau et peut prendre beaucoup de graines d’un coup.',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 15,
                        height: 1.25,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _H extends StatelessWidget {
  const _H(this.icon, this.text);
  final IconData icon;
  final String text;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 18, bottom: 4),
    child: Row(
      children: [
        Icon(icon, color: AppColors.orange),
        const SizedBox(width: 8),
        Text(
          text,
          style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w800),
        ),
      ],
    ),
  );
}

class _P extends StatelessWidget {
  const _P(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 4),
    child: Text(text, style: const TextStyle(fontSize: 16.5, height: 1.35)),
  );
}

class _Board extends StatelessWidget {
  const _Board(
    this.theme,
    this.board, {
    this.scores = const [0, 0],
    this.highlight = const {},
    this.highlightColor,
    this.arrow,
    required this.caption,
  });
  final BoardTheme theme;
  final List<int> board;
  final List<int> scores;
  final Set<int> highlight;
  final Color? highlightColor;
  final int? arrow;
  final String caption;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 8),
    child: Column(
      children: [
        Container(
          height: 160,
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: theme.background,
            ),
          ),
          child: StaticBoard(
            theme: theme,
            board: board,
            scores: scores,
            highlight: highlight,
            highlightColor: highlightColor,
            arrowFrom: arrow,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          caption,
          textAlign: TextAlign.center,
          style: const TextStyle(
            fontSize: 14,
            color: AppColors.brownSoft,
            fontStyle: FontStyle.italic,
          ),
        ),
      ],
    ),
  );
}
