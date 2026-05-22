const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

export function formatRupees(value) {
  return INR_FORMATTER.format(Number(value || 0));
}