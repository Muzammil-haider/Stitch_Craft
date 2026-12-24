import { getAdmin } from "@/lib/auth";
import { createBackup } from "@/lib/backup";
import { readdir,readFile } from "node:fs/promises";
import path from "node:path";
export const runtime="nodejs";
export async function GET(){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const root=path.join(process.cwd(),"storage","backups");try{const entries=await readdir(root,{withFileTypes:true});const backups=await Promise.all(entries.filter(e=>e.isDirectory()).map(async e=>{const manifest=JSON.parse(await readFile(path.join(root,e.name,"manifest.json"),"utf8"));return{folder:e.name,createdAt:manifest.createdAt}}));return Response.json(backups.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)))}catch{return Response.json([])}}
export async function POST(){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});try{return Response.json(await createBackup())}catch(error){return Response.json({error:error instanceof Error?error.message:"Could not create backup."},{status:500})}}
