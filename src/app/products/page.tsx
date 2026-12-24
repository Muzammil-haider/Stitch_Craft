import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/site-data";
import { ProductCard } from "@/components/product-card";
import { SearchFilter } from "@/components/search-filter";
export const metadata: Metadata = { title: "Custom product collection", description: "Explore custom patches, apparel, headwear and embroidery digitizing." };
export default async function ProductsPage({ searchParams }: {searchParams:Promise<{q?:string|string[];sort?:string;page?:string}>}) {
  const params = await searchParams; const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : ""; const sort=params.sort==="name"||params.sort==="newest"?params.sort:"featured";
  const [categories, allProducts] = await Promise.all([getCategories(), getProducts({ query, sort })]);
  const perPage=12;const pages=Math.max(1,Math.ceil(allProducts.length/perPage));const page=Math.min(pages,Math.max(1,Number.parseInt(params.page||"1",10)||1));const products=allProducts.slice((page-1)*perPage,page*perPage);
  const pageHref=(target:number)=>`/products?${new URLSearchParams({...(query?{q:query}:{}),sort,page:String(target)})}`;
  return <><section className="page-hero"><div className="container"><span className="eyebrow">The collection / made around you</span><h1>Find your<br/>starting point.</h1><p>Explore considered options for patches, apparel, headwear and more. Every piece is made to order around your brief.</p></div></section><section className="catalog-section container"><SearchFilter categories={categories} query={query} sort={sort}/><div className="results-line"><span>{allProducts.length} {allProducts.length === 1 ? "direction" : "directions"}{query ? ` for “${query}”` : " to explore"}</span><span>Page {page} of {pages} · Made to order</span></div>{products.length ? <><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div>{pages>1&&<nav className="catalog-pagination" aria-label="Product pages">{page>1&&<Link href={pageHref(page-1)}>← Previous</Link>}<span>{page} / {pages}</span>{page<pages&&<Link href={pageHref(page+1)}>Next →</Link>}</nav>}</> : <div className="empty-state"><span className="eyebrow">Nothing just yet</span><h2>We didn’t find a match.</h2><p>Try a different search or browse every direction.</p><Link className="button button-dark" href="/products">Show all products</Link></div>}</section></>;
}
