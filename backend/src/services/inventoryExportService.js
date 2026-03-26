const ExcelJS = require("exceljs");

function toNumber(value) {
  return Number(value || 0);
}

function calculateProductInventoryValue(product, pricingField = "priceWithTax") {
  return toNumber(product.stock) * toNumber(product[pricingField]);
}

async function buildInventoryWorkbook(products) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Plasticliss";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Inventario");
  sheet.columns = [
    { header: "Codigo", key: "sku", width: 18 },
    { header: "Producto", key: "name", width: 34 },
    { header: "Categoria", key: "category", width: 20 },
    { header: "Unidad", key: "unit", width: 14 },
    { header: "Stock actual", key: "stock", width: 14 },
    { header: "Precio unitario sin IVA", key: "priceWithoutTax", width: 22 },
    { header: "Precio unitario con IVA", key: "priceWithTax", width: 22 },
    { header: "Valor total por producto", key: "inventoryValue", width: 24 }
  ];

  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "123C69" }
  };
  sheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };

  let totalInventoryValue = 0;

  products.forEach((product) => {
    const inventoryValue = calculateProductInventoryValue(product);
    totalInventoryValue += inventoryValue;

    sheet.addRow({
      sku: product.sku,
      name: product.name,
      category: product.category || "-",
      unit: product.unit,
      stock: toNumber(product.stock),
      priceWithoutTax: toNumber(product.priceWithoutTax),
      priceWithTax: toNumber(product.priceWithTax),
      inventoryValue
    });
  });

  sheet.eachRow((row, rowNumber) => {
    row.border = {
      bottom: { style: "thin", color: { argb: "D7E3F0" } }
    };

    if (rowNumber > 1) {
      row.alignment = { vertical: "middle" };
    }
  });

  const currencyColumns = ["F", "G", "H"];
  currencyColumns.forEach((column) => {
    sheet.getColumn(column).numFmt = '"$"#,##0.00';
  });

  sheet.getColumn("E").numFmt = "#,##0";

  const totalRow = sheet.addRow({
    name: "Valor total del inventario",
    inventoryValue: totalInventoryValue
  });

  totalRow.font = { bold: true, color: { argb: "123C69" } };
  totalRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "E8F1FA" }
  };
  totalRow.getCell(2).alignment = { horizontal: "left" };
  totalRow.getCell(8).numFmt = '"$"#,##0.00';

  sheet.mergeCells(`B${totalRow.number}:G${totalRow.number}`);
  sheet.getCell(`B${totalRow.number}`).value = "Valor total del inventario";
  sheet.getCell(`B${totalRow.number}`).alignment = { horizontal: "right" };

  sheet.views = [{ state: "frozen", ySplit: 1 }];

  return workbook;
}

module.exports = {
  buildInventoryWorkbook,
  calculateProductInventoryValue
};
