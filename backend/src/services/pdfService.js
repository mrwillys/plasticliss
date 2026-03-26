const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const { formatCurrency, formatDate } = require("../utils/formatters");
const { buildProformaHtml } = require("../templates/proformaTemplate");

async function generateProformaPdf({ proforma, settings, outputPath }) {
  await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });

  const html = buildProformaHtml({
    proforma,
    settings,
    helpers: {
      formatCurrency,
      formatDate
    }
  });

  const browser = await puppeteer.launch({
    headless: true
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: {
        top: "10mm",
        right: "8mm",
        bottom: "10mm",
        left: "8mm"
      }
    });

    return outputPath;
  } finally {
    await browser.close();
  }
}

module.exports = {
  generateProformaPdf
};
