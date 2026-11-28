import 'package:material_ui/material_ui.dart';

enum BoardPattern { none, korhogo, pagne, stars }

/// Apparence d'un plateau. Le premier est gratuit, les autres se débloquent
/// en regardant une courte vidéo.
class BoardTheme {
  const BoardTheme({
    required this.id,
    required this.name,
    required this.tagline,
    required this.woodLight,
    required this.woodDark,
    required this.grain,
    required this.pitDeep,
    required this.pitRim,
    required this.seeds,
    required this.seedHighlight,
    required this.background,
    required this.ink,
    required this.glow,
    this.pattern = BoardPattern.none,
    this.patternColor = Colors.transparent,
    this.free = false,
  });

  final String id;
  final String name;
  final String tagline;
  final Color woodLight;
  final Color woodDark;
  final Color grain;
  final Color pitDeep;
  final Color pitRim;
  final List<Color> seeds;
  final Color seedHighlight;
  final List<Color> background;
  final Color ink; // texte sur le fond
  final Color glow; // coups possibles
  final BoardPattern pattern;
  final Color patternColor;
  final bool free;

  static BoardTheme byId(String id) =>
      all.firstWhere((t) => t.id == id, orElse: () => all.first);

  static const all = <BoardTheme>[
    BoardTheme(
      id: 'iroko',
      name: 'Iroko',
      tagline: 'Le bois doré des villages',
      woodLight: Color(0xFFC98B4F),
      woodDark: Color(0xFF8A5528),
      grain: Color(0x33401E08),
      pitDeep: Color(0xFF5A3215),
      pitRim: Color(0xFFE2AE72),
      seeds: [
        Color(0xFF9E9A8C),
        Color(0xFFB7B1A1),
        Color(0xFF8B887C),
        Color(0xFFA8A08A),
      ],
      seedHighlight: Color(0xFFF4F1E8),
      background: [Color(0xFFFFF3E2), Color(0xFFF6DDBD)],
      ink: Color(0xFF3B2416),
      glow: Color(0xFFFFD36B),
      free: true,
    ),
    BoardTheme(
      id: 'ebene',
      name: 'Ébène',
      tagline: 'Bois noir et graines d’or',
      woodLight: Color(0xFF4A3023),
      woodDark: Color(0xFF1E120C),
      grain: Color(0x26FFFFFF),
      pitDeep: Color(0xFF0B0604),
      pitRim: Color(0xFF6E4C38),
      seeds: [
        Color(0xFFD9A441),
        Color(0xFFE8BC5A),
        Color(0xFFC48F2E),
        Color(0xFFF0CB73),
      ],
      seedHighlight: Color(0xFFFFF6D8),
      background: [Color(0xFF2B1D16), Color(0xFF120B08)],
      ink: Color(0xFFF7E7CF),
      glow: Color(0xFFFFC34D),
    ),
    BoardTheme(
      id: 'korhogo',
      name: 'Toile de Korhogo',
      tagline: 'Motifs peints du Nord',
      woodLight: Color(0xFFEADBC0),
      woodDark: Color(0xFFCDB792),
      grain: Color(0x1A3B2416),
      pitDeep: Color(0xFF6B4B2E),
      pitRim: Color(0xFFF7EEDD),
      seeds: [
        Color(0xFFF5EDE0),
        Color(0xFFEDE2CF),
        Color(0xFFFAF5EC),
        Color(0xFFE6D8C0),
      ],
      seedHighlight: Color(0xFFFFFFFF),
      background: [Color(0xFFF8F0E2), Color(0xFFE9D9BD)],
      ink: Color(0xFF2E1E12),
      glow: Color(0xFFE8742A),
      pattern: BoardPattern.korhogo,
      patternColor: Color(0xCC2E1E12),
    ),
    BoardTheme(
      id: 'lagune',
      name: 'Lagune Ébrié',
      tagline: 'Bleu lagune, graines de corail',
      woodLight: Color(0xFF2F7D86),
      woodDark: Color(0xFF15474E),
      grain: Color(0x22FFFFFF),
      pitDeep: Color(0xFF0A2A2F),
      pitRim: Color(0xFF5FB3B9),
      seeds: [
        Color(0xFFF2784B),
        Color(0xFFF59A6E),
        Color(0xFFE5603A),
        Color(0xFFF7B08A),
      ],
      seedHighlight: Color(0xFFFFEDE3),
      background: [Color(0xFFE5F5F3), Color(0xFFBFE3E0)],
      ink: Color(0xFF0F3439),
      glow: Color(0xFFFFE08A),
    ),
    BoardTheme(
      id: 'pagne',
      name: 'Pagne',
      tagline: 'Orange, blanc, vert',
      woodLight: Color(0xFFF08A2C),
      woodDark: Color(0xFFC0591A),
      grain: Color(0x22FFFFFF),
      pitDeep: Color(0xFF6E2A07),
      pitRim: Color(0xFFFFC07A),
      seeds: [
        Color(0xFF169B62),
        Color(0xFFF6F2EA),
        Color(0xFF1FB574),
        Color(0xFFFFFFFF),
      ],
      seedHighlight: Color(0xFFFFFFFF),
      background: [Color(0xFFFFF4E8), Color(0xFFFFE0C2)],
      ink: Color(0xFF3B1C08),
      glow: Color(0xFFFFFFFF),
      pattern: BoardPattern.pagne,
      patternColor: Color(0xFF169B62),
    ),
    BoardTheme(
      id: 'nuit',
      name: 'Nuit d’Abidjan',
      tagline: 'Les lumières du Plateau',
      woodLight: Color(0xFF26305C),
      woodDark: Color(0xFF0F1530),
      grain: Color(0x18FFFFFF),
      pitDeep: Color(0xFF05081A),
      pitRim: Color(0xFF4A5A9C),
      seeds: [
        Color(0xFFFFC94D),
        Color(0xFFFFB13B),
        Color(0xFFFFDE85),
        Color(0xFFFF9F43),
      ],
      seedHighlight: Color(0xFFFFFBE6),
      background: [Color(0xFF1A2147), Color(0xFF080B1F)],
      ink: Color(0xFFEFF2FF),
      glow: Color(0xFF7FE3FF),
      pattern: BoardPattern.stars,
      patternColor: Color(0x99FFFFFF),
    ),
  ];
}
