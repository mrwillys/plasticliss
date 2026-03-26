const prisma = require("../config/prisma");
const { getBusinessSettings } = require("../services/settingsService");
const { nextNumber } = require("../services/documentNumbers");
const { withTax, roundCurrency, calculateTotals } = require("../utils/numbers");
const { applyStockChange } = require("../services/inventoryService");
const { PURCHASE_STATUSES_THAT_APPLY_STOCK } = require("../utils/constants");

function mapPurchaseItem(item, taxRate) {
  const quantity = Number(item.quantity);
  const unitCostWithoutTax = roundCurrency(item.unitCostWithoutTax);
  const lineSubtotal = roundCurrency(quantity * unitCostWithoutTax);
  const lineTax = roundCurrency(lineSubtotal * (Number(taxRate) / 100));
  return {
    productId: Number(item.productId),
    quantity,
    unitCostWithoutTax,
    unitCostWithTax: withTax(unitCostWithoutTax, taxRate),
    lineSubtotal,
    lineTax,
    lineTotal: roundCurrency(lineSubtotal + lineTax)
  };
}

async function applyPurchaseInventory(tx, purchase, userId) {
  for (const item of purchase.items) {
    await applyStockChange({
      tx,
      productId: item.productId,
      delta: item.quantity,
      type: "INGRESO_COMPRA",
      userId,
      referenceType: "COMPRA",
      referenceId: purchase.id,
      observation: `Ingreso por compra ${purchase.number}`
    });
  }

  await tx.purchase.update({ where: { id: purchase.id }, data: { inventoryApplied: true } });
}

async function revertPurchaseInventory(tx, purchase, userId) {
  for (const item of purchase.items) {
    await applyStockChange({
      tx,
      productId: item.productId,
      delta: -item.quantity,
      type: "DEVOLUCION",
      userId,
      referenceType: "COMPRA",
      referenceId: purchase.id,
      observation: `Reverso de compra ${purchase.number}`
    });
  }

  await tx.purchase.update({ where: { id: purchase.id }, data: { inventoryApplied: false } });
}

async function listPurchases(req, res) {
  const { search = "" } = req.query;
  const purchases = await prisma.purchase.findMany({
    where: search
      ? {
          OR: [
            { number: { contains: search } },
            { invoiceNumber: { contains: search } },
            { supplier: { name: { contains: search } } }
          ]
        }
      : {},
    include: { supplier: true, items: { include: { product: true } } },
    orderBy: { purchaseDate: "desc" }
  });

  return res.json(purchases);
}

async function getPurchase(req, res) {
  const purchase = await prisma.purchase.findUnique({
    where: { id: Number(req.params.id) },
    include: { supplier: true, items: { include: { product: true } } }
  });

  if (!purchase) {
    return res.status(404).json({ message: "Compra no encontrada." });
  }

  return res.json(purchase);
}

async function createPurchase(req, res) {
  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapPurchaseItem(item, settings.taxRate));
  const totals = calculateTotals(items);
  const status = req.body.status || "BORRADOR";
  const number = req.body.number || (await nextNumber("COMP", "purchase", "number"));

  const purchase = await prisma.$transaction(async (tx) => {
    const created = await tx.purchase.create({
      data: {
        number,
        supplierId: Number(req.body.supplierId),
        purchaseDate: new Date(req.body.purchaseDate || new Date()),
        invoiceNumber: req.body.invoiceNumber || null,
        subtotal: totals.subtotal,
        tax: totals.tax,
        total: totals.total,
        notes: req.body.notes || null,
        status,
        items: { create: items }
      },
      include: { items: true }
    });

    if (PURCHASE_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await applyPurchaseInventory(tx, created, req.user?.id);
    }

    return tx.purchase.findUnique({
      where: { id: created.id },
      include: { supplier: true, items: { include: { product: true } } }
    });
  });

  return res.status(201).json(purchase);
}

async function updatePurchase(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.purchase.findUnique({
    where: { id },
    include: { items: true }
  });

  if (!existing) {
    return res.status(404).json({ message: "Compra no encontrada." });
  }

  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapPurchaseItem(item, settings.taxRate));
  const totals = calculateTotals(items);
  const status = req.body.status || existing.status;

  const purchase = await prisma.$transaction(async (tx) => {
    if (existing.inventoryApplied) {
      await revertPurchaseInventory(tx, existing, req.user?.id);
    }

    await tx.purchaseItem.deleteMany({ where: { purchaseId: id } });
    const updated = await tx.purchase.update({
      where: { id },
      data: {
        supplierId: Number(req.body.supplierId),
        purchaseDate: new Date(req.body.purchaseDate || existing.purchaseDate),
        invoiceNumber: req.body.invoiceNumber || null,
        subtotal: totals.subtotal,
        tax: totals.tax,
        total: totals.total,
        notes: req.body.notes || null,
        status,
        inventoryApplied: false,
        items: { create: items }
      },
      include: { items: true }
    });

    if (PURCHASE_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await applyPurchaseInventory(tx, updated, req.user?.id);
    }

    return tx.purchase.findUnique({
      where: { id },
      include: { supplier: true, items: { include: { product: true } } }
    });
  });

  return res.json(purchase);
}

module.exports = { listPurchases, getPurchase, createPurchase, updatePurchase };
