const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { jwtSecret } = require("../config/env");
const { validateEmail, validatePassword } = require("../utils/userValidation");

async function login(req, res) {
  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Credenciales invalidas." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "Credenciales invalidas." });
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: "10h" });

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
}

async function me(req, res) {
  return res.json({ user: req.user });
}

async function changePassword(req, res) {
  const currentPassword = validatePassword(req.body.currentPassword);
  const newPassword = validatePassword(req.body.newPassword);
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });

  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado." });
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    return res.status(400).json({ message: "La contraseña actual no es correcta." });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash }
  });

  return res.json({ message: "Contraseña actualizada correctamente." });
}

module.exports = {
  login,
  me,
  changePassword
};
