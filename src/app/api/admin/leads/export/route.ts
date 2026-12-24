import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
const cell=(v:string)=>`"${v.replace(/"/g,'""').replace(/[\r\n]+/g," ")}"`;
export async function GET(){if(!(await getAdmin()))return new Response("Unauthorized",{status:401});const leads=await db.lead.findMany({orderBy:{createdAt:"desc"}});const rows=[["Created","Name","Email","Company","Phone","Product","Quantity","Status","Details"],...leads.map(l=>[l.createdAt.toISOString(),l.name,l.email,l.company||"",l.phone||"",l.productName,l.quantity||"",l.status,l.details])];return new Response(rows.map(r=>r.map(cell).join(",")).join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=stitchcraft-leads.csv","Cache-Control":"private, no-store"}})}
