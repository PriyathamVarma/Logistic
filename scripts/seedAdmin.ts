import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { mongoDB } from "@/shared/lib/db/mongo";
import UserModel from "@/shared/models/mongodb/users/user";

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local");
    process.exit(1);
  }

  await mongoDB();

  const existingAdmin = await UserModel.findOne({ role: "Admin" });
  if (existingAdmin) {
    console.log(`An Admin already exists (${existingAdmin.email}). Skipping seed.`);
    process.exit(0);
  }

  const existingEmail = await UserModel.findOne({ email });
  if (existingEmail) {
    console.error(`A user with email ${email} already exists.`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS || 12));

  const admin = await UserModel.create({
    name,
    email,
    passwordHash,
    role: "Admin",
    active: true,
  });

  console.log(`Admin account created: ${admin.email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to seed admin:", err);
  process.exit(1);
});
