import 'package:flutter/material.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const DepositAdvisorApp());
}

class DepositAdvisorApp extends StatelessWidget {
  const DepositAdvisorApp({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ThemeData(
      brightness: Brightness.dark,
      scaffoldBackgroundColor: const Color(0xFF0B1220),
      colorScheme: const ColorScheme.dark(
        primary: Color(0xFF60A5FA),
        surface: Color(0xFF111827),
      ),
    );

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: '예금 AI 어드바이저',
      theme: theme,
      home: const HomeScreen(),
    );
  }
}
