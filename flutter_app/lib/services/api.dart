import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config.dart';
import '../models/deposit_product.dart';

class Api {
  static Uri _u(String path, [Map<String, String>? q]) =>
      Uri.parse("$apiBase$path").replace(queryParameters: q);

  static Future<Map<String, dynamic>> health() async {
    final r = await http.get(_u("/api/health"));
    if (r.statusCode >= 400) { throw Exception("health ${r.statusCode} ${r.body}"); }
    return jsonDecode(r.body) as Map<String, dynamic>;
    }

  static Future<List<DepositProduct>> products({
    int? termMonths,
    double? minBaseRate,
    bool requireNoConditions = false,
    List<String>? bankWhitelist,
  }) async {
    final q = <String, String>{};
    if (termMonths != null) q['termMonths'] = termMonths.toString();
    if (minBaseRate != null) q['minBaseRate'] = minBaseRate.toString();
    if (requireNoConditions) q['requireNoConditions'] = 'true';
    if (bankWhitelist != null && bankWhitelist.isNotEmpty) {
      q['bankWhitelist'] = bankWhitelist.join(',');
    }
    final r = await http.get(_u("/api/products", q));
    if (r.statusCode >= 400) { throw Exception("products ${r.statusCode} ${r.body}"); }
    final m = jsonDecode(r.body) as Map<String, dynamic>;
    final items = (m['items'] as List).cast<Map<String, dynamic>>();
    return items.map((e) => DepositProduct.fromJson(e)).toList();
  }

  static Future<String> ask(String question) async {
    final r = await http.post(
      _u("/api/ask"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'question': question}),
    );
    if (r.statusCode >= 400) { throw Exception("ask ${r.statusCode} ${r.body}"); }
    final m = jsonDecode(r.body) as Map<String, dynamic>;
    return (m['answer'] ?? '') as String;
  }

  static Future<String> recommend(Map<String, dynamic> constraints) async {
    final r = await http.post(
      _u("/api/recommend"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'constraints': constraints}),
    );
    if (r.statusCode >= 400) { throw Exception("recommend ${r.statusCode} ${r.body}"); }
    final m = jsonDecode(r.body) as Map<String, dynamic>;
    return (m['content'] ?? '') as String;
  }

  static Future<Map<String, dynamic>> calc({
    String? productId,
    required int principal,
    String mode = '단리(만기일시지급)',
    double? customRatePct,
  }) async {
    final r = await http.post(
      _u("/api/calc"),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'productId': productId,
        'principal': principal,
        'mode': mode,
        'customRatePct': customRatePct
      }),
    );
    if (r.statusCode >= 400) { throw Exception("calc ${r.statusCode} ${r.body}"); }
    return jsonDecode(r.body) as Map<String, dynamic>;
  }
}
