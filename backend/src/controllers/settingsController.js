const prisma = require("../config/prisma");
const { getBusinessSettings } = require("../services/settingsService");

async function readSettings(req, res) {
  const settings = await getBusinessSettings();
  return res.json(settings);
}

async function updateSettings(req, res) {
  const payload = {
    companyName: req.body.companyName,
    commercialName: req.body.commercialName,
    identification: req.body.identification || null,
    phone: req.body.phone || null,
    email: req.body.email || null,
    address: req.body.address || null,
    taxRate: Number(req.body.taxRate || 15),
    currency: req.body.currency || "USD"
  };

  const settings = await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: payload,
    create: { id: 1, ...payload }
  });

  return res.json(settings);
}

module.exports = { readSettings, updateSettings };
