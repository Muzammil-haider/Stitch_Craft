import "dotenv/config";
import { createBackup } from "../src/lib/backup";
import { db } from "../src/lib/db";
createBackup().then(result=>console.log(`Backup created: ${result.folder}`)).finally(()=>db.$disconnect());
