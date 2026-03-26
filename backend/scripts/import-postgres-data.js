const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { PrismaClient } = require("@prisma/client");

dotenv.config({ path: path.join(__dirname, "../.env") });

const prisma = new PrismaClient();
const inputPath = path.resolve(__dirname, "../data/sqlite-export.json");

function loadData() {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`No se encontro el archivo exportado en ${inputPath}`);
  }

  return JSON.parse(fs.readFileSync(inputPath, "utf8"));
}

async function resetDatabase() {
  await prisma.inventoryMovement.deleteMany();
  await prisma.proformaItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.purchaseItem.deleteMany();
  await prisma.proforma.deleteMany();
  await prisma.order.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();
  await prisma.businessSettings.deleteMany();
}

async function importData(data) {
  await prisma.$transaction(async (tx) => {
    if (data.BusinessSettings?.length) {
      await tx.businessSettings.createMany({ data: data.BusinessSettings });
    }

    if (data.User?.length) {
      await tx.user.createMany({ data: data.User });
    }

    if (data.Supplier?.length) {
      await tx.supplier.createMany({ data: data.Supplier });
    }

    if (data.Product?.length) {
      await tx.product.createMany({ data: data.Product });
    }

    if (data.Customer?.length) {
      await tx.customer.createMany({ data: data.Customer });
    }

    if (data.Purchase?.length) {
      await tx.purchase.createMany({ data: data.Purchase });
    }

    if (data.PurchaseItem?.length) {
      await tx.purchaseItem.createMany({ data: data.PurchaseItem });
    }

    if (data.Order?.length) {
      await tx.order.createMany({ data: data.Order });
    }

    if (data.OrderItem?.length) {
      await tx.orderItem.createMany({ data: data.OrderItem });
    }

    if (data.Proforma?.length) {
      await tx.proforma.createMany({ data: data.Proforma });
    }

    if (data.ProformaItem?.length) {
      await tx.proformaItem.createMany({ data: data.ProformaItem });
    }

    if (data.InventoryMovement?.length) {
      await tx.inventoryMovement.createMany({ data: data.InventoryMovement });
    }
  });
}

async function main() {
  const data = loadData();
  const shouldReset = process.argv.includes("--reset");

  if (shouldReset) {
    await resetDatabase();
  }

  await importData(data);
  console.log("Importacion a PostgreSQL completada.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
