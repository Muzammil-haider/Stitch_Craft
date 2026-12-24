import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCategories, getProducts } from "@/lib/site-data";
import { ProductCard } from "@/components/product-card";
import { SearchFilter } from "@/components/search-filter";
export const dynamic="force-dynamic";
export async function generateStaticParams() { return (await getCategories()).map((category) => ({ slug: category.slug })); }
export default async function CategoryPage({ params }: {params:Promise<{slug:string}>}) {
  const { slug } = await params; const [category, categories, products] = await Promise.all([db.category.findUnique({ where: { slug } }).catch(() => null), getCategories(), getProducts({ category: slug })]);
  if (!category) notFound();
  return <><section className="page-hero"><div className="container"><div className="breadcrumbs"><Link href="/products">Products</Link> / {category.name}</div><span className="eyebrow">A considered collection / {products.length} directions</span><h1>{category.name}.</h1><p>{category.description}</p></div></section><section className="catalog-section container"><SearchFilter categories={categories} active={slug}/>{products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state">More directions are on the way.</div>}</section><section className="container" style={{ paddingBottom: 70 }}><div className="contact-card"><span className="eyebrow">Something specific in mind?</span><h2>We can start with<br/>your idea, too.</h2><p>Tell us what you’re looking to make and we’ll help you find the right direction.</p><Link className="text-cta" href="/contact">Talk through your project ↗</Link></div><Image src={category.image} alt="" width={1} height={1} style={{ display: "none" }}/></section></>;
}

