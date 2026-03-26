function roundCurrency(value) {
  return Number(Number(value || 0).toFixed(2));
}

function withTax(amount, taxRate) {
  return roundCurrency(Number(amount || 0) * (1 + Number(taxRate || 0) / 100));
}

function calculateTotals(items) {
  const subtotal = roundCurrency(items.reduce((sum, item) => sum + Number(item.lineSubtotal || 0), 0));
  const tax = roundCurrency(items.reduce((sum, item) => sum + Number(item.lineTax || 0), 0));
  const total = roundCurrency(subtotal + tax);

  return { subtotal, tax, total };
}

module.exports = { roundCurrency, withTax, calculateTotals };
