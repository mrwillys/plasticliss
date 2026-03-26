const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const { validatePassword, validateUserPayload } = require("../utils/userValidation");

async function listUsers(req, res) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true
    },
    orderBy: { createdAt: "desc" }
  });

  return res.json(users);
}

async function createUser(req, res) {
  const payload = validateUserPayload(req.body);
  const existing = await prisma.user.findUnique({ where: { email: payload.email } });

  if (existing) {
    return res.status(400).json({ message: "Ya existe un usuario con ese correo." });
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      role: payload.role,
      passwordHash,
      isActive: payload.isActive
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  return res.status(201).json(user);
}

async function updateUser(req, res) {
  const id = Number(req.params.id);
  const data = validateUserPayload(req.body, { requirePassword: false });
  const existing = await prisma.user.findUnique({ where: { id } });

  if (!existing) {
    return res.status(404).json({ message: "Usuario no encontrado." });
  }

  const duplicate = await prisma.user.findFirst({
    where: {
      email: data.email,
      NOT: { id }
    }
  });

  if (duplicate) {
    return res.status(400).json({ message: "Ese correo ya esta en uso." });
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      isActive: data.isActive
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  return res.json(user);
}

async function resetPassword(req, res) {
  const id = Number(req.params.id);
  const newPassword = validatePassword(req.body.newPassword);
  const existing = await prisma.user.findUnique({ where: { id } });

  if (!existing) {
    return res.status(404).json({ message: "Usuario no encontrado." });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id },
    data: { passwordHash }
  });

  return res.json({ message: "Contraseña reseteada correctamente." });
}

module.exports = {
  listUsers,
  createUser,
  updateUser,
  resetPassword
};
