import { db } from "@/lib/db";

export async function getBrand() {
  return db.brandSetting.findUnique({ where: { id: "default" } }).catch(() => null);
}
export async function getCategories() {
  return db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { published: true } } } } } }).catch(() => []);
}
export async function getProducts(options: { category?: string; query?: string; featured?: boolean; take?: number; sort?: "name"|"newest"|"featured" } = {}) {
  return db.product.findMany({
    where: { published: true, ...(options.featured ? { featured: true } : {}), ...(options.category ? { category: { slug: options.category } } : {}),
      ...(options.query ? { OR: [{ name: { contains: options.query } }, { shortDescription: { contains: options.query } }, { category: { name: { contains: options.query } } }] } : {}) },
    include: { category: true }, orderBy: options.sort === "name" ? [{name:"asc"}] : options.sort === "newest" ? [{createdAt:"desc"}] : [{ featured: "desc" }, { createdAt: "desc" }], take: options.take,
    }).catch(() => []);
}
