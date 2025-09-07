import 'package:flutter/material.dart';
import '../models/deposit_product.dart';
import '../services/api.dart';

class ProductDetailScreen extends StatefulWidget {
  final DepositProduct product;
  const ProductDetailScreen({super.key, required this.product});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  String _principal = '10000000';
  String _mode = '단리(만기일시지급)';
  Map<String, dynamic>? _out;
  bool _loading = false;

  Future<void> _calc() async {
    setState(() { _loading = true; });
    try {
      final r = await Api.calc(
        productId: widget.product.id,
        principal: int.tryParse(_principal) ?? 0,
        mode: _mode,
      );
      setState(() => _out = r['output'] as Map<String, dynamic>?);
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('계산 실패: $e')));
    } finally {
      setState(() { _loading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.product;
    return Scaffold(
      backgroundColor: const Color(0xFF0B1220),
      appBar: AppBar(title: const Text('상품 상세/계산'), backgroundColor: const Color(0xFF111827)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Card(
              color: const Color(0xFF111827),
              child: ListTile(
                title: Text('${p.bank} · ${p.name}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                subtitle: Text('기본 ${p.baseRate}% (최대 ${p.maxRate}%) · ${p.termMonths}개월\n조건: ${p.conditions ?? '없음'}',
                  style: const TextStyle(color: Colors.white70)),
              ),
            ),
            const SizedBox(height: 12),
            Card(
              color: const Color(0xFF111827),
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  children: [
                    const Align(alignment: Alignment.centerLeft, child: Text('원금(원)', style: TextStyle(color: Colors.white70))),
                    const SizedBox(height: 6),
                    TextField(
                      controller: TextEditingController(text: _principal),
                      onChanged: (v)=>_principal=v,
                      keyboardType: TextInputType.number,
                      style: const TextStyle(color: Colors.white),
                      decoration: const InputDecoration(
                        filled: true, fillColor: Color(0xFF1F2937),
                        border: OutlineInputBorder(borderSide: BorderSide.none),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        ChoiceChip(
                          label: const Text('단리'),
                          selected: _mode == '단리(만기일시지급)',
                          onSelected: (_)=> setState(()=> _mode='단리(만기일시지급)'),
                        ),
                        const SizedBox(width: 8),
                        ChoiceChip(
                          label: const Text('월복리'),
                          selected: _mode == '월복리',
                          onSelected: (_)=> setState(()=> _mode='월복리'),
                        ),
                        const Spacer(),
                        ElevatedButton(onPressed: _loading ? null : _calc, child: Text(_loading ? '계산중' : '만기 금액 계산')),
                      ],
                    ),
                    if (_out != null) ...[
                      const SizedBox(height: 12),
                      Align(alignment: Alignment.centerLeft, child: Text('세전 이자: ${(_out!['grossInterest'] as num).round().toString()}원', style: const TextStyle(color: Colors.white))),
                      Align(alignment: Alignment.centerLeft, child: Text('세금: ${(_out!['tax'] as num).round().toString()}원', style: const TextStyle(color: Colors.white))),
                      Align(alignment: Alignment.centerLeft, child: Text('세후 수령: ${(_out!['net'] as num).round().toString()}원', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
                    ],
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
