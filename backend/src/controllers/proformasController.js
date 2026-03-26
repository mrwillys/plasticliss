const path = require("path");
const prisma = require("../config/prisma");
const { getBusinessSettings } = require("../services/settingsService");
const { nextNumber } = require("../services/documentNumbers");
const { withTax, roundCurrency, calculateTotals } = require("../utils/numbers");
const { generateProformaPdf } = require("../services/pdfService");

function mapProformaItem(item, taxRate) {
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

async function listProformas(req, res) {
  const { search = "" } = req.query;
  const proformas = await prisma.proforma.findMany({
    where: search
      ? {
          OR: [
            { number: { contains: search } },
            { customer: { name: { contains: search } } }
          ]
        }
      : {},
    include: { customer: true, items: { include: { product: true } } },
    orderBy: { issueDate: "desc" }
  });

  return res.json(proformas);
}

async function getProforma(req, res) {
  const proforma = await prisma.proforma.findUnique({
    where: { id: Number(req.params.id) },
    include: { customer: true, items: { include: { product: true } } }
  });

  if (!proforma) {
    return res.status(404).json({ message: "Proforma no encontrada." });
  }

  return res.json(proforma);
}

async function createProforma(req, res) {
  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapProformaItem(item, settings.taxRate));
  const totals = calculateTotals(items);
  const number = req.body.number || (await nextNumber("PRO", "proforma", "number"));

  const proforma = await prisma.proforma.create({
    data: {
      number,
      issueDate: new Date(req.body.issueDate || new Date()),
      validityDays: Number(req.body.validityDays || 15),
      customerId: Number(req.body.customerId),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      notes: req.body.notes || null,
      items: { create: items }
    },
    include: { customer: true, items: { include: { product: true } } }
  });

  return res.status(201).json(proforma);
}

async function updateProforma(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.proforma.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ message: "Proforma no encontrada." });
  }
  const settings = await getBusinessSettings();
  const items = (req.body.items || []).map((item) => mapProformaItem(item, settings.taxRate));
  const totals = calculateTotals(items);

  await prisma.proformaItem.deleteMany({ where: { proformaId: id } });
  const proforma = await prisma.proforma.update({
    where: { id },
    data: {
      issueDate: new Date(req.body.issueDate || new Date()),
      validityDays: Number(req.body.validityDays || 15),
      customerId: Number(req.body.customerId),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      notes: req.body.notes || null,
      items: { create: items }
    },
    include: { customer: true, items: { include: { product: true } } }
  });

  return res.json(proforma);
}

async function exportProformaPdf(req, res) {
  const [proforma, settings] = await Promise.all([
    prisma.proforma.findUnique({
      where: { id: Number(req.params.id) },
      include: { customer: true, items: { include: { product: true } } }
    }),
    getBusinessSettings()
  ]);

  if (!proforma) {
    return res.status(404).json({ message: "Proforma no encontrada." });
  }

  const outputPath = path.join(__dirname, "../../data", `proforma-${proforma.number}.pdf`);
  const filePath = await generateProformaPdf({ proforma, settings, outputPath });
  return res.download(filePath, `proforma-${proforma.number}.pdf`);
}

module.exports = { listProformas, getProforma, createProforma, updateProforma, exportProformaPdf };
