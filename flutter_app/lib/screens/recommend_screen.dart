import 'package:flutter/material.dart';
import '../services/api.dart';
import '../models/deposit_product.dart';
import 'product_detail_screen.dart';

class RecommendScreen extends StatefulWidget {
  const RecommendScreen({super.key});
  @override
  State<RecommendScreen> createState() => _RecommendScreenState();
}

class _RecommendScreenState extends State<RecommendScreen> {
  String _term = '12';
  String _minRate = '2.5';
  bool _noCond = true;
  List<DepositProduct> _items = [];
  bool _loading = false;

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await Api.products(
        termMonths: int.tryParse(_term),
        minBaseRate: double.tryParse(_minRate),
        requireNoConditions: _noCond,
      );
      setState(() => _items = list);
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('로드 실패: $e')));
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _runLLM() async {
    try {
      final content = await Api.recommend({
        'termMonths': int.tryParse(_term),
        'minBaseRate': double.tryParse(_minRate),
        'requireNoConditions': _noCond,
      });
      if (mounted) showDialog(context: context, builder: (_) => AlertDialog(
        title: const Text('LLM 추천(JSON)'),
        content: SingleChildScrollView(child: Text(content)),
      ));
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('LLM 실패: $e')));
    }
  }

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B1220),
      appBar: AppBar(title: const Text('맞춤 추천'), backgroundColor: const Color(0xFF111827)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 10,
              runSpacing: 8,
              children: [
                ChoiceChip(
                  label: const Text('12개월'),
                  selected: _term == '12',
                  onSelected: (_) => setState(() { _term = '12'; _load(); }),
                ),
                ChoiceChip(
                  label: const Text('24개월'),
                  selected: _term == '24',
                  onSelected: (_) => setState(() { _term = '24'; _load(); }),
                ),
                const Text('최소금리', style: TextStyle(color: Colors.white70)),
                SizedBox(
                  width: 80,
                  child: TextField(
                    controller: TextEditingController(text: _minRate),
                    onChanged: (v){ _minRate = v; },
                    onSubmitted: (_){ _load(); },
                    keyboardType: TextInputType.numberWithOptions(decimal: true),
                    style: const TextStyle(color: Colors.white),
                    decoration: const InputDecoration(
                      filled: true, fillColor: Color(0xFF111827),
                      border: OutlineInputBorder(borderSide: BorderSide.none),
                    ),
                  ),
                ),
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text('조건없음', style: TextStyle(color: Colors.white70)),
                    Switch(
                      value: _noCond,
                      onChanged: (v){ setState(()=>_noCond=v); _load(); },
                    ),
                  ],
                ),
                ElevatedButton(onPressed: _runLLM, child: const Text('LLM 추천'))
              ],
            ),
          ),
          if (_loading) const LinearProgressIndicator(),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _items.length,
              itemBuilder: (_, i) {
                final p = _items[i];
                return Card(
                  color: const Color(0xFF111827),
                  child: ListTile(
                    title: Text('${p.bank} · ${p.name}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                    subtitle: Text('기본 ${p.baseRate}% (최대 ${p.maxRate}%) · ${p.termMonths}개월\n조건: ${p.conditions ?? '없음'}',
                      style: const TextStyle(color: Colors.white70)),
                    onTap: (){
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => ProductDetailScreen(product: p)));
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
