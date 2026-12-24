import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { QuoteDialog } from "@/components/quote-dialog";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
export const dynamic="force-dynamic";
export async function generateStaticParams() { return (await db.product.findMany({ where: { published: true }, select: { slug: true } }).catch(() => [])).map((product) => ({ slug: product.slug })); }
export async function generateMetadata({ params }: {params:Promise<{slug:string}>}): Promise<Metadata> { const { slug } = await params; const product = await db.product.findUnique({ where: { slug }, include: { category: true } }).catch(() => null); return { title: product?.seoTitle || product?.name || "Product", description: product?.seoDescription }; }
export default async function ProductPage({ params }: {params:Promise<{slug:string}>}) {
  const { slug } = await params; const product = await db.product.findUnique({ where: { slug }, include: { category: true } }).catch(() => null); if (!product?.published) notFound();
  const specifications = JSON.parse(product.specifications) as [string, string][];
  const materials = JSON.parse(product.materials) as string[];
  const gallery = JSON.parse(product.gallery) as string[];
  const related = await db.product.findMany({ where: { published: true, categoryId: product.categoryId, id: { not: product.id } }, include: { category: true }, take: 3 }).catch(() => []);
  return <><div className="container"><div className="breadcrumbs"><Link href="/products"><ArrowLeft size={12} style={{ verticalAlign: "-2px" }}/> All products</Link> / <Link href={`/categories/${product.category.slug}`}>{product.category.name}</Link> / {product.name}</div><section className="product-detail"><div><ProductGallery images={gallery.length?gallery:[product.image]} alt={product.altText}/></div><div className="detail-copy"><span className="eyebrow">{product.category.name} / made to order</span><h1>{product.name}</h1><p>{product.shortDescription}</p><div className="detail-description">{product.description}</div><div className="spec-list">{specifications.slice(0,4).map(([label,value])=><div className="spec" key={label}><span>{label}</span><strong>{value}</strong></div>)}{specifications.length<4&&<div className="spec"><span>Materials</span><strong>{materials.slice(0, 2).join(" · ")}</strong></div>}</div><div className="detail-actions"><QuoteDialog product={product.name}/><Link className="button button-outline" href="/our-process">How it works <ArrowUpRight size={15}/></Link></div><p style={{ fontSize: 10, marginTop: 13 }}>No online checkout. Every project is quoted around your requirements.</p></div></section></div>{related.length > 0 && <section className="section" style={{ background: "#e4eeea" }}><div className="container"><div className="section-head"><div><span className="eyebrow">Keep exploring</span><h2>In the same family.</h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item}/>)}</div></div></section>}</>;
}

