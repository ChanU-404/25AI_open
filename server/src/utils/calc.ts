export type CalcMode = '단리(만기일시지급)' | '월복리';

export function maturityAmount({
  principal,
  annualRatePct,
  months,
  mode = '단리(만기일시지급)',
  taxWithholdingPct = 15.4,
}: {
  principal: number;
  annualRatePct: number;
  months: number;
  mode?: CalcMode;
  taxWithholdingPct?: number;
}) {
  const r = annualRatePct / 100;
  let grossInterest = 0;

  if (mode === '월복리') {
    const fv = principal * Math.pow(1 + r / 12, months);
    grossInterest = fv - principal;
  } else {
    const years = months / 12;
    grossInterest = principal * r * years;
  }

  const tax = grossInterest * (taxWithholdingPct / 100);
  const net = principal + (grossInterest - tax);
  return { principal, grossInterest, tax, net };
}
