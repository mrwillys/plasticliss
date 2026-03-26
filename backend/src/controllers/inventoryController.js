const prisma = require("../config/prisma");
const { applyStockChange } = require("../services/inventoryService");

async function listMovements(req, res) {
  const { productId, type, startDate, endDate } = req.query;

  const movements = await prisma.inventoryMovement.findMany({
    where: {
      AND: [
        productId ? { productId: Number(productId) } : {},
        type ? { type } : {},
        startDate || endDate
          ? {
              createdAt: {
                gte: startDate ? new Date(startDate) : undefined,
                lte: endDate ? new Date(endDate) : undefined
              }
            }
          : {}
      ]
    },
    include: { product: true, user: true },
    orderBy: { createdAt: "desc" }
  });

  return res.json(movements);
}

async function adjustInventory(req, res) {
  const delta = Number(req.body.quantity || 0);
  if (!delta) {
    return res.status(400).json({ message: "La cantidad de ajuste no puede ser cero." });
  }

  await prisma.$transaction(async (tx) => {
    await applyStockChange({
      tx,
      productId: Number(req.body.productId),
      delta,
      type: "AJUSTE_MANUAL",
      userId: req.user?.id,
      observation: req.body.observation || "Ajuste manual de inventario"
    });
  });

  return res.json({ message: "Inventario ajustado correctamente." });
}

module.exports = { listMovements, adjustInventory };
