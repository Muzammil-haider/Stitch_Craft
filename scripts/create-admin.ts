import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 14) {
  console.error("Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 14 characters in .env.local, then run npm run admin:create.");
  process.exit(1);
}
const safeEmail=email as string;
const safePassword=password as string;
const db = new PrismaClient();
async function main(){const passwordHash=await bcrypt.hash(safePassword,12);await db.adminUser.upsert({where:{email:safeEmail},update:{passwordHash},create:{email:safeEmail,passwordHash}});console.log(`Administrator ready for ${safeEmail}. Remove ADMIN_PASSWORD from your environment file after setup.`)}
main().finally(()=>db.$disconnect());
