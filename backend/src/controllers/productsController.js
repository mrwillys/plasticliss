const prisma = require("../config/prisma");
const { getBusinessSettings } = require("../services/settingsService");
const { buildProductPayload } = require("../services/productPricingService");
const { buildInventoryWorkbook } = require("../services/inventoryExportService");

async function listProducts(req, res) {
  const { search = "", category, status } = req.query;

  const products = await prisma.product.findMany({
    where: {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search } },
                { sku: { contains: search } },
                { category: { contains: search } }
              ]
            }
          : {},
        category ? { category } : {},
        status ? { status } : {}
      ]
    },
    include: { principalSupplier: true },
    orderBy: [{ stock: "asc" }, { name: "asc" }]
  });

  return res.json(products);
}

async function getProduct(req, res) {
  const product = await prisma.product.findUnique({
    where: { id: Number(req.params.id) },
    include: { principalSupplier: true }
  });

  if (!product) {
    return res.status(404).json({ message: "Producto no encontrado." });
  }

  return res.json(product);
}

async function createProduct(req, res) {
  const settings = await getBusinessSettings();
  const data = buildProductPayload(req.body, settings.taxRate);
  const duplicate = await prisma.product.findUnique({ where: { sku: data.sku } });

  if (duplicate) {
    return res.status(400).json({ message: "Ya existe un producto con ese código." });
  }

  const product = await prisma.product.create({ data });
  return res.status(201).json(product);
}

async function updateProduct(req, res) {
  const id = Number(req.params.id);
  const settings = await getBusinessSettings();
  const data = buildProductPayload(req.body, settings.taxRate);
  const duplicate = await prisma.product.findFirst({
    where: {
      sku: data.sku,
      NOT: { id }
    }
  });

  if (duplicate) {
    return res.status(400).json({ message: "El código del producto ya está en uso." });
  }

  const product = await prisma.product.update({
    where: { id },
    data
  });

  return res.json(product);
}

async function deactivateProduct(req, res) {
  const product = await prisma.product.update({
    where: { id: Number(req.params.id) },
    data: { status: "INACTIVO" }
  });

  return res.json(product);
}

async function exportInventoryExcel(req, res) {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVO" },
    orderBy: [{ category: "asc" }, { name: "asc" }]
  });

  const workbook = await buildInventoryWorkbook(products);
  const fileName = `inventario-plasticliss-${new Date().toISOString().slice(0, 10)}.xlsx`;

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

  await workbook.xlsx.write(res);
  return res.end();
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deactivateProduct, exportInventoryExcel };
