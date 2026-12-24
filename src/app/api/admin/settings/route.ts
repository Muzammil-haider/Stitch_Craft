import { NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
const safeUrl=z.union([z.literal(""),z.string().url().max(250).refine(value=>["https:","http:"].includes(new URL(value).protocol))]);
const schema=z.object({brandName:z.string().min(2).max(80),tagline:z.string().max(150),primary:z.string().regex(/^#[0-9a-fA-F]{6}$/),accent:z.string().regex(/^#[0-9a-fA-F]{6}$/),email:z.union([z.literal(""),z.string().email()]),phone:z.string().max(80),address:z.string().max(240),announcement:z.string().max(180),instagram:safeUrl,linkedin:safeUrl});
export async function GET(){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});return Response.json(await db.brandSetting.findUnique({where:{id:"default"}}))}
export async function PATCH(request:NextRequest){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Please check the brand fields."},{status:400});return Response.json(await db.brandSetting.upsert({where:{id:"default"},update:parsed.data,create:{id:"default",...parsed.data}}))}
