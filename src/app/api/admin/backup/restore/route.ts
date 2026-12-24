import { NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { restoreBackup } from "@/lib/backup";
export const runtime="nodejs";
const schema=z.object({confirmation:z.literal("RESTORE"),backup:z.string().min(1)});
export async function POST(request:NextRequest){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const data=schema.safeParse(await request.json().catch(()=>null));if(!data.success)return Response.json({error:"Type RESTORE to confirm and provide a backup identifier."},{status:400});try{return Response.json(await restoreBackup(data.data.backup))}catch(error){return Response.json({error:error instanceof Error?error.message:"Restore failed."},{status:500})}}
