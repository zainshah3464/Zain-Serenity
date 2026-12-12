export function formatCurrency(amount: number, currency = "USD", locale?: string): string {
  const normalizedCurrency = /^[A-Z]{3}$/i.test(currency) ? currency.toUpperCase() : "USD";
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: normalizedCurrency }).format(safeAmount);
  } catch {
    return normalizedCurrency + " " + safeAmount.toFixed(2);
  }
}
