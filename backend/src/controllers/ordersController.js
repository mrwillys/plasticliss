const prisma = require("../config/prisma");
const { getBusinessSettings } = require("../services/settingsService");
const { nextNumber } = require("../services/documentNumbers");
const { withTax, roundCurrency, calculateTotals } = require("../utils/numbers");
const { applyStockChange } = require("../services/inventoryService");
const { ORDER_STATUSES_THAT_APPLY_STOCK } = require("../utils/constants");

function mapOrderItem(item, taxRate) {
  const quantity = Number(item.quantity);
  const unitPriceWithoutTax = roundCurrency(item.unitPriceWithoutTax);
  const lineSubtotal = roundCurrency(quantity * unitPriceWithoutTax);
  const lineTax = roundCurrency(lineSubtotal * (Number(taxRate) / 100));
  return {
    productId: Number(item.productId),
    quantity,
    unitPriceWithoutTax,
    unitPriceWithTax: withTax(unitPriceWithoutTax, taxRate),
    lineSubtotal,
    lineTax,
    lineTotal: roundCurrency(lineSubtotal + lineTax)
  };
}

async function ensureStockForOrderItems(tx, items) {
  for (const item of items) {
    const product = await tx.product.findUnique({ where: { id: item.productId } });
    if (!product || product.stock < item.quantity) {
      const error = new Error(`Stock insuficiente para ${product?.name || "un producto"}.`);
      error.status = 400;
      throw error;
    }
  }
}

async function applyOrderInventory(tx, order, userId) {
  await ensureStockForOrderItems(tx, order.items);

  for (const item of order.items) {
    await applyStockChange({
      tx,
      productId: item.productId,
      delta: -item.quantity,
      type: "SALIDA_PEDIDO",
      userId,
      referenceType: "PEDIDO",
      referenceId: order.id,
      observation: `Salida por pedido ${order.number}`
    });
  }

  await tx.order.update({ where: { id: order.id }, data: { inventoryApplied: true } });
}

async function revertOrderInventory(tx, order, userId) {
  for (const item of order.items) {
    await applyStockChange({
      tx,
      productId: item.productId,
      delta: item.quantity,
      type: "DEVOLUCION",
      userId,
      referenceType: "PEDIDO",
      referenceId: order.id,
      observation: `Devolucion por pedido ${order.number}`
    });
  }

  await tx.order.update({ where: { id: order.id }, data: { inventoryApplied: false } });
}

async function listOrders(req, res) {
  const { search = "" } = req.query;
  const orders = await prisma.order.findMany({
    where: search
      ? {
          OR: [
            { number: { contains: search } },
            { customer: { name: { contains: search } } }
          ]
        }
      : {},
    include: { customer: true, items: { include: { product: true } } },
    orderBy: { orderDate: "desc" }
  });

  return res.json(orders);
}

async function getOrder(req, res) {
  const order = await prisma.order.findUnique({
    where: { id: Number(req.params.id) },
    include: { customer: true, items: { include: { product: true } } }
  });

  if (!order) {
    return res.status(404).json({ message: "Pedido no encontrado." });
  }

  return res.json(order);
}

async function createOrder(req, res) {
  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapOrderItem(item, settings.taxRate));
  const totals = calculateTotals(items);
  const status = req.body.status || "PENDIENTE";
  const number = req.body.number || (await nextNumber("PED", "order", "number"));

  const order = await prisma.$transaction(async (tx) => {
    if (ORDER_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await ensureStockForOrderItems(tx, items);
    }

    const created = await tx.order.create({
      data: {
        number,
        orderDate: new Date(req.body.orderDate || new Date()),
        customerId: Number(req.body.customerId),
        subtotal: totals.subtotal,
        tax: totals.tax,
        total: totals.total,
        notes: req.body.notes || null,
        status,
        items: { create: items }
      },
      include: { items: true }
    });

    if (ORDER_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await applyOrderInventory(tx, created, req.user?.id);
    }

    return tx.order.findUnique({
      where: { id: created.id },
      include: { customer: true, items: { include: { product: true } } }
    });
  });

  return res.status(201).json(order);
}

async function updateOrder(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true }
  });

  if (!existing) {
    return res.status(404).json({ message: "Pedido no encontrado." });
  }

  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapOrderItem(item, settings.taxRate));
  const totals = calculateTotals(items);
  const status = req.body.status || existing.status;

  const order = await prisma.$transaction(async (tx) => {
    if (existing.inventoryApplied) {
      await revertOrderInventory(tx, existing, req.user?.id);
    }

    if (ORDER_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await ensureStockForOrderItems(tx, items);
    }

    await tx.orderItem.deleteMany({ where: { orderId: id } });
    const updated = await tx.order.update({
      where: { id },
      data: {
        orderDate: new Date(req.body.orderDate || existing.orderDate),
        customerId: Number(req.body.customerId),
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

    if (ORDER_STATUSES_THAT_APPLY_STOCK.includes(status)) {
      await applyOrderInventory(tx, updated, req.user?.id);
    }

    return tx.order.findUnique({
      where: { id },
      include: { customer: true, items: { include: { product: true } } }
    });
  });

  return res.json(order);
}

module.exports = { listOrders, getOrder, createOrder, updateOrder };
