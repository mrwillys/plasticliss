const { withTax, roundCurrency } = require("../utils/numbers");

function buildProductPayload(data, taxRate) {
  const priceWithoutTax = roundCurrency(data.priceWithoutTax);

  if (!data.name?.trim()) {
    const error = new Error("El nombre del producto es obligatorio.");
    error.status = 400;
    throw error;
  }

  if (!data.sku?.trim()) {
    const error = new Error("El código o SKU es obligatorio.");
    error.status = 400;
    throw error;
  }

  if (Number(data.stock || 0) < 0 || Number(data.minimumStock || 0) < 0) {
    const error = new Error("Las cantidades no pueden ser negativas.");
    error.status = 400;
    throw error;
  }

  if (Number.isNaN(priceWithoutTax) || priceWithoutTax <= 0) {
    const error = new Error("El precio sin IVA debe ser válido.");
    error.status = 400;
    throw error;
  }

  return {
    sku: data.sku.trim(),
    name: data.name.trim(),
    description: data.description?.trim() || null,
    category: data.category?.trim() || null,
    unit: data.unit?.trim() || "unidad",
    stock: Number(data.stock || 0),
    minimumStock: Number(data.minimumStock || 0),
    priceWithoutTax,
    priceWithTax: withTax(priceWithoutTax, taxRate),
    principalSupplierId: data.principalSupplierId ? Number(data.principalSupplierId) : null,
    status: data.status || "ACTIVO"
  };
}

module.exports = { buildProductPayload };
