import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
const schema=z.object({name:z.string().trim().min(2).max(100),description:z.string().trim().min(10).max(500)});
export async function POST(request:NextRequest){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Check category name and description."},{status:400});const slug=parsed.data.name.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");try{return Response.json(await db.category.create({data:{...parsed.data,slug,image:"/images/stock/tshirt-flatlay.jpg"}}),{status:201})}catch{return Response.json({error:"That category name already exists."},{status:409})}}
