const prisma = require("../config/prisma");
const { DEFAULT_TAX_RATE } = require("../utils/constants");

async function getBusinessSettings() {
  const existing = await prisma.businessSettings.findUnique({ where: { id: 1 } });
  if (existing) {
    return existing;
  }

  return prisma.businessSettings.create({
    data: {
      id: 1,
      companyName: "Plasticliss",
      commercialName: "Plasticliss",
      taxRate: DEFAULT_TAX_RATE,
      currency: "USD"
    }
  });
}

module.exports = { getBusinessSettings };
