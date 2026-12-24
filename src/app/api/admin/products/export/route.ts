import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
const cell=(value:string)=>`"${value.replace(/"/g,'""').replace(/[\r\n]+/g," ")}"`;
export async function GET(){if(!(await getAdmin()))return new Response("Unauthorized",{status:401});const products=await db.product.findMany({include:{category:true},orderBy:{name:"asc"}});const rows=[["name","slug","sku","category","shortDescription","description","image","published"],...products.map(p=>[p.name,p.slug,p.sku,p.category.name,p.shortDescription,p.description,p.image,String(p.published)])];return new Response(rows.map(row=>row.map(cell).join(",")).join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=stitchcraft-products.csv","Cache-Control":"private, no-store"}})}
