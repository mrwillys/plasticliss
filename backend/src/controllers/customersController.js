const prisma = require("../config/prisma");

async function listCustomers(req, res) {
  const { search = "" } = req.query;
  const customers = await prisma.customer.findMany({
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

  return res.json(customers);
}

async function createCustomer(req, res) {
  const customer = await prisma.customer.create({
    data: {
      name: req.body.name,
      identification: req.body.identification || null,
      phone: req.body.phone || null,
      email: req.body.email || null,
      address: req.body.address || null,
      notes: req.body.notes || null
    }
  });

  return res.status(201).json(customer);
}

async function updateCustomer(req, res) {
  const customer = await prisma.customer.update({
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

  return res.json(customer);
}

module.exports = { listCustomers, createCustomer, updateCustomer };
