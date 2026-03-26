const prisma = require("../config/prisma");

async function nextNumber(prefix, model, field) {
  const latest = await prisma[model].findFirst({
    orderBy: { id: "desc" },
    select: { [field]: true }
  });

  if (!latest?.[field]) {
    return `${prefix}-0001`;
  }

  const lastNumber = Number(String(latest[field]).split("-").pop()) || 0;
  return `${prefix}-${String(lastNumber + 1).padStart(4, "0")}`;
}

module.exports = { nextNumber };
