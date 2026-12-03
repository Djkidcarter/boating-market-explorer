export function formatUsdBillions(value: number): string {
  return `$${value.toFixed(1)}B`;
}

export function formatUsdCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, signed = false): string {
  const prefix = signed && value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(1)}%`;
}

export function formatFleetThousands(thousands: number): string {
  if (thousands >= 1000) {
    return `${(thousands / 1000).toFixed(2)}M`;
  }
  return `${thousands.toLocaleString('en-US')}k`;
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function computeLandedCost(
  cifValue: number,
  importDutyPercent: number,
  vatOrGstPercent: number
): { duty: number; vat: number; totalTaxes: number; totalLanded: number } {
  const duty = cifValue * (importDutyPercent / 100);
  const vatBase = cifValue + duty;
  const vat = vatBase * (vatOrGstPercent / 100);
  const totalTaxes = duty + vat;
  return {
    duty,
    vat,
    totalTaxes,
    totalLanded: cifValue + totalTaxes,
  };
}
