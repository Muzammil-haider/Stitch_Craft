import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
const productSchema = z.object({ name: z.string().min(2).max(180), categoryId: z.string().min(1), shortDescription: z.string().min(5).max(300), description: z.string().min(10).max(5000), image: z.string().startsWith("/"), published: z.boolean().default(true) });
export async function POST(request: NextRequest) {
  if (!(await getAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check the product fields." }, { status: 400 });
  const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const product = await db.product.create({ data: { ...parsed.data, slug, sku: `SC-ADM-${Date.now()}`, seoTitle: `${parsed.data.name} | StitchCraft`, seoDescription: parsed.data.shortDescription, altText: parsed.data.name } });
  return Response.json(product, { status: 201 });
}
