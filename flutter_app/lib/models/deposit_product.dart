class DepositProduct {
  final String id;
  final String bank;
  final String name;
  final int termMonths;
  final double baseRate;
  final double maxRate;
  final String? conditions;
  final String? notes;

  DepositProduct({
    required this.id,
    required this.bank,
    required this.name,
    required this.termMonths,
    required this.baseRate,
    required this.maxRate,
    this.conditions,
    this.notes,
  });

  factory DepositProduct.fromJson(Map<String, dynamic> j) {
    return DepositProduct(
      id: j['id'] as String,
      bank: j['bank'] as String,
      name: j['name'] as String,
      termMonths: (j['termMonths'] as num).toInt(),
      baseRate: (j['baseRate'] as num).toDouble(),
      maxRate: (j['maxRate'] as num).toDouble(),
      conditions: j['conditions'] as String?,
      notes: j['notes'] as String?,
    );
  }
}
