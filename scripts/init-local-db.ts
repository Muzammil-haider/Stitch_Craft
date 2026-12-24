import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
const migrationName="20261224180000_init";
const prisma=new PrismaClient();
async function main(){const sql=await readFile(path.join(process.cwd(),"prisma","migrations",migrationName,"migration.sql"),"utf8");for(const statement of sql.split(";").map(s=>s.trim()).filter(Boolean))await prisma.$executeRawUnsafe(statement);await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" ("id" VARCHAR(36) NOT NULL PRIMARY KEY,"checksum" VARCHAR(64) NOT NULL,"finished_at" DATETIME,"migration_name" VARCHAR(255) NOT NULL,"logs" TEXT,"rolled_back_at" DATETIME,"started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,"applied_steps_count" INTEGER NOT NULL DEFAULT 0)`);await prisma.$executeRawUnsafe(`INSERT OR IGNORE INTO "_prisma_migrations" ("id","checksum","finished_at","migration_name","applied_steps_count") VALUES ('${randomUUID()}','${createHash("sha256").update(sql).digest("hex")}',CURRENT_TIMESTAMP,'${migrationName}',1)`);console.log("Local SQLite schema initialized from the checked-in migration.")}
main().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>prisma.$disconnect());
