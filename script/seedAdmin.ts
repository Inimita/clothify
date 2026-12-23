import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = (
    process.env.ADMIN_EMAIL || "admin@clothify.store"
  ).toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("ADMIN_PASSWORD must be set before seeding an admin.");
  }
  const name = process.env.ADMIN_NAME || "Clothify Admin";

  const hashedPassword = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      name,
    },
    create: {
      name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      phone: "081100000000",
      address: "Jl. Kemang Raya No. 1",
      city: "Jakarta Selatan",
      postalCode: "12730",
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  console.log("Admin user ensured:", admin.email, admin.role);
}

main()
  .catch((err) => {
    console.error("Seed admin failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
