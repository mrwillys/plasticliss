const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

async function ensureInitialAdmin() {
  const totalUsers = await prisma.user.count();
  if (totalUsers > 0) {
    return;
  }

  const email = process.env.DEFAULT_ADMIN_EMAIL || "admin@plasticliss.com";
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "Admin6102";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name: "Administrador",
      email,
      passwordHash,
      role: "ADMIN",
      isActive: true
    }
  });

  console.log(`Administrador inicial creado: ${email}`);
}

module.exports = {
  ensureInitialAdmin
};
