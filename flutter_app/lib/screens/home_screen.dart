import 'package:flutter/material.dart';
import '../services/api.dart';
import 'chat_screen.dart';
import 'recommend_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String _health = 'checking...';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final h = await Api.health();
      setState(() => _health = h.toString());
    } catch (_) {
      setState(() => _health = 'fail');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B1220),
      appBar: AppBar(
        title: const Text('예금 AI 어드바이저'),
        backgroundColor: const Color(0xFF111827),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('server: $_health', style: const TextStyle(color: Colors.white70)),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ChatScreen()));
              },
              child: const Text('LLM 채팅 상담'),
            ),
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: () {
                Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RecommendScreen()));
              },
              child: const Text('필터/추천 보기'),
            ),
          ],
        ),
      ),
    );
  }
}
