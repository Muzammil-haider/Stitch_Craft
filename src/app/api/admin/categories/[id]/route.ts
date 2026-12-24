import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
const schema=z.object({name:z.string().trim().min(2).max(100),description:z.string().trim().min(10).max(500)});
export async function PATCH(request:NextRequest,context:{params:Promise<{id:string}>}){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Check category name and description."},{status:400});const {id}=await context.params;const slug=parsed.data.name.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");try{return Response.json(await db.category.update({where:{id},data:{...parsed.data,slug}}))}catch{return Response.json({error:"Could not update this category. Check its name."},{status:409})}}
export async function DELETE(_request:NextRequest,context:{params:Promise<{id:string}>}){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const {id}=await context.params;const count=await db.product.count({where:{categoryId:id}});if(count)return Response.json({error:"Move or remove the category’s products before deleting it."},{status:409});await db.category.delete({where:{id}});return Response.json({ok:true})}
