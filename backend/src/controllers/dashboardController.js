const prisma = require("../config/prisma");

async function getDashboard(req, res) {
  const [totalProducts, activeProducts, outOfStockProducts, pendingOrders, recentPurchases, recentProformas, recentMovements] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.findMany({
        where: { status: "ACTIVO" },
        select: { stock: true, minimumStock: true }
      }),
      prisma.product.count({ where: { status: "ACTIVO", stock: 0 } }),
      prisma.order.count({ where: { status: "PENDIENTE" } }),
      prisma.purchase.findMany({
        include: { supplier: true },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      prisma.proforma.findMany({
        include: { customer: true },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      prisma.inventoryMovement.findMany({
        include: { product: true, user: true },
        orderBy: { createdAt: "desc" },
        take: 10
      })
    ]);

  const lowStockProducts = activeProducts.filter((item) => item.minimumStock > 0 && item.stock <= item.minimumStock).length;

  res.json({
    totals: {
      totalProducts,
      lowStockProducts,
      outOfStockProducts,
      pendingOrders
    },
    recentPurchases,
    recentProformas,
    recentMovements
  });
}

module.exports = { getDashboard };
