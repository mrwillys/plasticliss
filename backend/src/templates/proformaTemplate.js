const fs = require("fs");
const path = require("path");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveLogoDataUri() {
  const logoPath = path.join(__dirname, "../../../frontend/public/logo.png");

  if (!fs.existsSync(logoPath)) {
    return null;
  }

  const extension = path.extname(logoPath).toLowerCase() === ".jpg" ? "jpeg" : path.extname(logoPath).replace(".", "") || "png";
  const base64 = fs.readFileSync(logoPath, "base64");
  return `data:image/${extension};base64,${base64}`;
}

function buildProformaHtml({ proforma, settings, helpers }) {
  const logoDataUri = resolveLogoDataUri();
  const companyName = settings.commercialName || settings.companyName || "Plasticliss";
  const issueDate = helpers.formatDate(proforma.issueDate);
  const itemsRows = proforma.items
    .map((item) => {
      const taxPerLine = Number(item.lineTax || 0);
      return `
        <tr>
          <td>${escapeHtml(item.product.name)}</td>
          <td class="text-center">${escapeHtml(item.quantity)}</td>
          <td class="text-right">${escapeHtml(helpers.formatCurrency(item.unitPriceWithoutTax))}</td>
          <td class="text-right">${escapeHtml(helpers.formatCurrency(taxPerLine))}</td>
          <td class="text-right">${escapeHtml(helpers.formatCurrency(item.lineTotal))}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Proforma ${escapeHtml(proforma.number)}</title>
        <style>
          @page {
            size: A4;
            margin: 18mm 14mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            font-size: 12px;
            line-height: 1.45;
          }

          .document {
            width: 100%;
          }

          .header {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            align-items: flex-start;
            padding-bottom: 20px;
            border-bottom: 2px solid #dbe4f0;
          }

          .brand-block {
            display: flex;
            gap: 14px;
            align-items: center;
            max-width: 58%;
          }

          .logo-box {
            width: 86px;
            height: 86px;
            border: 1px solid #dbe4f0;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background: #f8fafc;
            flex-shrink: 0;
          }

          .logo-box img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .company-name {
            margin: 0 0 6px;
            font-size: 28px;
            color: #123c69;
            letter-spacing: 0.2px;
          }

          .company-meta {
            margin: 2px 0;
            color: #475569;
          }

          .proforma-badge {
            min-width: 220px;
            border: 1px solid #cfe0f2;
            border-radius: 18px;
            padding: 16px 18px;
            background: linear-gradient(180deg, #f7fbff 0%, #eef5fb 100%);
          }

          .proforma-badge h2 {
            margin: 0 0 10px;
            font-size: 22px;
            color: #0f172a;
          }

          .badge-line {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            margin: 4px 0;
            color: #334155;
          }

          .section-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 18px;
            margin: 22px 0 18px;
          }

          .panel {
            border: 1px solid #dbe4f0;
            border-radius: 16px;
            padding: 16px;
            background: #ffffff;
          }

          .panel-title {
            margin: 0 0 10px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #64748b;
          }

          .panel strong {
            color: #0f172a;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
            overflow: hidden;
            border-radius: 14px;
          }

          thead th {
            background: #123c69;
            color: #ffffff;
            font-weight: 600;
            text-align: left;
            padding: 12px 10px;
            font-size: 11px;
          }

          tbody td {
            padding: 11px 10px;
            border-bottom: 1px solid #e5edf5;
            vertical-align: top;
          }

          tbody tr:nth-child(even) {
            background: #f8fbfe;
          }

          .text-right {
            text-align: right;
          }

          .text-center {
            text-align: center;
          }

          .bottom-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 18px;
            margin-top: 20px;
          }

          .notes-box, .totals-box {
            border: 1px solid #dbe4f0;
            border-radius: 16px;
            padding: 16px;
            min-height: 150px;
          }

          .notes-box {
            background: #fcfdff;
          }

          .notes-text {
            color: #334155;
            white-space: pre-wrap;
          }

          .totals-box {
            background: linear-gradient(180deg, #ffffff 0%, #f8fbfe 100%);
          }

          .total-line {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 8px 0;
            border-bottom: 1px solid #e5edf5;
          }

          .total-line:last-child {
            border-bottom: none;
          }

          .grand-total {
            margin-top: 10px;
            padding-top: 12px;
            border-top: 2px solid #123c69;
            font-size: 16px;
            font-weight: 700;
            color: #123c69;
          }

          .footer {
            margin-top: 18px;
            padding-top: 12px;
            border-top: 1px solid #dbe4f0;
            color: #64748b;
            font-size: 11px;
            display: flex;
            justify-content: space-between;
            gap: 12px;
          }
        </style>
      </head>
      <body>
        <div class="document">
          <header class="header">
            <div class="brand-block">
              <div class="logo-box">
                ${
                  logoDataUri
                    ? `<img src="${logoDataUri}" alt="Logo ${escapeHtml(companyName)}" />`
                    : `<div style="font-weight:700; color:#123c69; font-size:18px;">${escapeHtml(companyName)}</div>`
                }
              </div>
              <div>
                <h1 class="company-name">${escapeHtml(companyName)}</h1>
                <p class="company-meta"><strong>RUC:</strong> ${escapeHtml(settings.identification || "No configurado")}</p>
                <p class="company-meta"><strong>Telefono:</strong> ${escapeHtml(settings.phone || "No configurado")}</p>
                <p class="company-meta"><strong>Direccion:</strong> ${escapeHtml(settings.address || "No configurada")}</p>
                <p class="company-meta"><strong>Correo:</strong> ${escapeHtml(settings.email || "No configurado")}</p>
              </div>
            </div>

            <div class="proforma-badge">
              <h2>Proforma</h2>
              <div class="badge-line"><span><strong>Numero</strong></span><span>${escapeHtml(proforma.number)}</span></div>
              <div class="badge-line"><span><strong>Fecha</strong></span><span>${escapeHtml(issueDate)}</span></div>
              <div class="badge-line"><span><strong>Vigencia</strong></span><span>${escapeHtml(proforma.validityDays)} dias</span></div>
            </div>
          </header>

          <section class="section-grid">
            <div class="panel">
              <h3 class="panel-title">Cliente</h3>
              <p><strong>${escapeHtml(proforma.customer.name)}</strong></p>
              <p>Identificacion: ${escapeHtml(proforma.customer.identification || "-")}</p>
              <p>Telefono: ${escapeHtml(proforma.customer.phone || "-")}</p>
              <p>Correo: ${escapeHtml(proforma.customer.email || "-")}</p>
              <p>Direccion: ${escapeHtml(proforma.customer.address || "-")}</p>
            </div>

            <div class="panel">
              <h3 class="panel-title">Resumen comercial</h3>
              <p>Documento emitido por <strong>${escapeHtml(companyName)}</strong>.</p>
              <p>Moneda: <strong>${escapeHtml(settings.currency || "USD")}</strong></p>
              <p>IVA aplicado: <strong>${escapeHtml(settings.taxRate)}%</strong></p>
              <p>Validez de oferta: <strong>${escapeHtml(proforma.validityDays)} dias</strong></p>
            </div>
          </section>

          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th class="text-center">Cantidad</th>
                <th class="text-right">Precio unitario sin IVA</th>
                <th class="text-right">IVA</th>
                <th class="text-right">Total linea</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <section class="bottom-grid">
            <div class="notes-box">
              <h3 class="panel-title">Observaciones</h3>
              <div class="notes-text">${escapeHtml(proforma.notes || "Sin observaciones.")}</div>
            </div>

            <div class="totals-box">
              <h3 class="panel-title">Totales</h3>
              <div class="total-line"><span>Subtotal</span><strong>${escapeHtml(helpers.formatCurrency(proforma.subtotal))}</strong></div>
              <div class="total-line"><span>IVA (${escapeHtml(settings.taxRate)}%)</span><strong>${escapeHtml(helpers.formatCurrency(proforma.tax))}</strong></div>
              <div class="total-line grand-total"><span>Total final</span><span>${escapeHtml(helpers.formatCurrency(proforma.total))}</span></div>
            </div>
          </section>

          <footer class="footer">
            <span>Proforma valida por ${escapeHtml(proforma.validityDays)} dias desde su emision.</span>
            <span>${escapeHtml(companyName)} - Documento imprimible A4</span>
          </footer>
        </div>
      </body>
    </html>
  `;
}

module.exports = {
  buildProformaHtml
};
