import { db } from "@/lib/db";

export async function GET() {
  const products = await db.product.findMany({
    where: { published: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return Response.json(products, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
