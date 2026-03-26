const prisma = require("../config/prisma");

async function listSuppliers(req, res) {
  const { search = "" } = req.query;
  const suppliers = await prisma.supplier.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { identification: { contains: search } },
            { email: { contains: search } }
          ]
        }
      : {},
    orderBy: { name: "asc" }
  });

  return res.json(suppliers);
}

async function createSupplier(req, res) {
  const supplier = await prisma.supplier.create({
    data: {
      name: req.body.name,
      identification: req.body.identification || null,
      phone: req.body.phone || null,
      email: req.body.email || null,
      address: req.body.address || null,
      notes: req.body.notes || null
    }
  });

  return res.status(201).json(supplier);
}

async function updateSupplier(req, res) {
  const supplier = await prisma.supplier.update({
    where: { id: Number(req.params.id) },
    data: {
      name: req.body.name,
      identification: req.body.identification || null,
      phone: req.body.phone || null,
      email: req.body.email || null,
      address: req.body.address || null,
      notes: req.body.notes || null
    }
  });

  return res.json(supplier);
}

module.exports = { listSuppliers, createSupplier, updateSupplier };
