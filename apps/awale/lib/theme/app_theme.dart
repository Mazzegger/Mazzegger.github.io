import 'package:material_ui/material_ui.dart';

class AppColors {
  static const orange = Color(0xFFE8742A);
  static const orangeDeep = Color(0xFFC2541A);
  static const green = Color(0xFF169B62);
  static const cream = Color(0xFFFFF6E9);
  static const sand = Color(0xFFF6DDBD);
  static const brown = Color(0xFF3B2416);
  static const brownSoft = Color(0xFF7A5238);
  static const gold = Color(0xFFF2B53A);
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.orange,
    primary: AppColors.orange,
    secondary: AppColors.green,
    surface: AppColors.cream,
    onSurface: AppColors.brown,
  );
  final base = ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    fontFamily: 'Baloo2',
    scaffoldBackgroundColor: AppColors.cream,
  );
  return base.copyWith(
    textTheme: base.textTheme.apply(
      bodyColor: AppColors.brown,
      displayColor: AppColors.brown,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      foregroundColor: AppColors.brown,
      centerTitle: true,
      titleTextStyle: TextStyle(
        fontFamily: 'Baloo2',
        fontSize: 22,
        fontWeight: FontWeight.w700,
        color: AppColors.brown,
      ),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: AppColors.brown,
      contentTextStyle: const TextStyle(
        fontFamily: 'Baloo2',
        fontSize: 15,
        color: Colors.white,
      ),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ),
    switchTheme: SwitchThemeData(
      thumbColor: WidgetStateProperty.resolveWith(
        (s) => s.contains(WidgetState.selected) ? Colors.white : null,
      ),
      trackColor: WidgetStateProperty.resolveWith(
        (s) => s.contains(WidgetState.selected) ? AppColors.green : null,
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: AppColors.cream,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
    ),
  );
}
