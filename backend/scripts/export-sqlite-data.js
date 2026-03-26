const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const Database = require("better-sqlite3");

dotenv.config({ path: path.join(__dirname, "../.env") });

const sqlitePath = path.resolve(__dirname, "../", process.env.LEGACY_SQLITE_PATH || "./prisma/inventario.db");
const outputPath = path.resolve(__dirname, "../data/sqlite-export.json");

const tables = [
  "BusinessSettings",
  "User",
  "Supplier",
  "Product",
  "Customer",
  "Purchase",
  "PurchaseItem",
  "Order",
  "OrderItem",
  "Proforma",
  "ProformaItem",
  "InventoryMovement"
];

function main() {
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`No se encontro la base SQLite en: ${sqlitePath}`);
  }

  const db = new Database(sqlitePath, { readonly: true });
  const payload = {};

  for (const table of tables) {
    payload[table] = db.prepare(`SELECT * FROM "${table}"`).all();
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2), "utf8");
  db.close();

  console.log(`Exportacion completada en ${outputPath}`);
}

main();
