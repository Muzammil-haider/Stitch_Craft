import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth";
export const runtime="nodejs";
export async function POST(request:NextRequest){if(!(await getAdmin()))return Response.json({error:"Unauthorized"},{status:401});const form=await request.formData();const file=form.get("file");if(!(file instanceof File)||!file.size)return Response.json({error:"Choose an image."},{status:400});if(file.size>12*1024*1024)return Response.json({error:"Images must be under 12 MB."},{status:400});const input=Buffer.from(await file.arrayBuffer());const type=await sharp(input).metadata().then(m=>m.format).catch(()=>null);if(!type||!["jpeg","png","webp"].includes(type))return Response.json({error:"Use a valid JPG, PNG or WebP image."},{status:400});const filename=`${randomUUID()}.webp`;const directory=path.join(process.cwd(),"public","uploads");await mkdir(directory,{recursive:true});await sharp(input).rotate().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:84}).toFile(path.join(directory,filename));return Response.json({url:`/uploads/${filename}`},{status:201})}
