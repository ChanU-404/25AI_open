import 'package:flutter/material.dart';
import '../services/api.dart';

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});
  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final List<Map<String, String>> _msgs = [
    {'role':'assistant','content':'안녕하세요! 예금 조건을 적어주세요. (예: "12개월, 조건없음, 2.5% 이상")'}
  ];
  final _ctrl = TextEditingController();
  bool _loading = false;

  Future<void> _send() async {
    final t = _ctrl.text.trim();
    if (t.isEmpty || _loading) return;
    setState(() {
      _msgs.add({'role':'user','content':t});
      _loading = true;
      _ctrl.clear();
    });
    try {
      final ans = await Api.ask(t);
      setState(() => _msgs.add({'role':'assistant','content': ans.isEmpty ? '(응답없음)' : ans}));
    } catch (e) {
      setState(() => _msgs.add({'role':'assistant','content': '에러: $e'}));
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B1220),
      appBar: AppBar(title: const Text('LLM 채팅 상담'), backgroundColor: const Color(0xFF111827)),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _msgs.length,
              itemBuilder: (_, i) {
                final m = _msgs[i];
                final isUser = m['role'] == 'user';
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.symmetric(vertical: 6),
                    padding: const EdgeInsets.all(10),
                    constraints: const BoxConstraints(maxWidth: 600),
                    decoration: BoxDecoration(
                      color: isUser ? const Color(0xFF2563EB) : const Color(0xFF111827),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(m['content'] ?? '', style: const TextStyle(color: Colors.white)),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _ctrl,
                    style: const TextStyle(color: Colors.white),
                    decoration: const InputDecoration(
                      hintText: '질문 입력',
                      hintStyle: TextStyle(color: Colors.white54),
                      filled: true,
                      fillColor: Color(0xFF1F2937),
                      border: OutlineInputBorder(borderSide: BorderSide.none, borderRadius: BorderRadius.all(Radius.circular(10))),
                    ),
                    onSubmitted: (_) => _send(),
                  ),
                ),
                const SizedBox(width: 8),
                ElevatedButton(
                  onPressed: _send,
                  child: Text(_loading ? '전송중' : '전송'),
                )
              ],
            ),
          )
        ],
      ),
    );
  }
}
