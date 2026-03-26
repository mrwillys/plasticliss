const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || "admin@plasticliss.com";
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "Admin6102";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Plasticliss",
      commercialName: "Plasticliss",
      taxRate: 15,
      currency: "USD"
    }
  });

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrador",
      email: adminEmail,
      passwordHash,
      role: "ADMIN"
    }
  });

  console.log("Seed completado.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
