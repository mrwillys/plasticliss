const prisma = require("../config/prisma");

async function registerMovement({
  tx = prisma,
  productId,
  quantity,
  previousStock,
  newStock,
  type,
  userId,
  referenceType,
  referenceId,
  observation
}) {
  return tx.inventoryMovement.create({
    data: {
      productId,
      quantity,
      previousStock,
      newStock,
      type,
      userId,
      referenceType,
      referenceId,
      observation
    }
  });
}

async function applyStockChange({
  tx = prisma,
  productId,
  delta,
  type,
  userId,
  referenceType,
  referenceId,
  observation
}) {
  const product = await tx.product.findUnique({ where: { id: productId } });
  if (!product) {
    const error = new Error("Producto no encontrado.");
    error.status = 404;
    throw error;
  }

  const previousStock = product.stock;
  const newStock = previousStock + delta;

  if (newStock < 0) {
    const error = new Error(`Stock insuficiente para ${product.name}.`);
    error.status = 400;
    throw error;
  }

  await tx.product.update({
    where: { id: productId },
    data: { stock: newStock }
  });

  await registerMovement({
    tx,
    productId,
    quantity: Math.abs(delta),
    previousStock,
    newStock,
    type,
    userId,
    referenceType,
    referenceId,
    observation
  });
}

module.exports = { registerMovement, applyStockChange };
