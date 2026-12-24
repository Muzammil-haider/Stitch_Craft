import Link from "next/link";
import { Search } from "lucide-react";
export function SearchFilter({ categories, query = "", active = "", sort="featured" }: { categories: { name: string; slug: string }[]; query?: string; active?: string; sort?:string }) {
  return <div className="catalog-controls"><form action="/products" className="catalog-search"><Search size={18}/><input type="search" name="q" defaultValue={query} aria-label="Search products" placeholder="Search patches, apparel, headwear…"/><select aria-label="Sort products" name="sort" defaultValue={sort}><option value="featured">Featured</option><option value="newest">Newest</option><option value="name">Name A–Z</option></select><button>Search</button></form><div className="filter-chips"><Link className={!active ? "active" : ""} href="/products">All work</Link>{categories.map((c) => <Link className={active === c.slug ? "active" : ""} key={c.slug} href={`/categories/${c.slug}`}>{c.name}</Link>)}</div></div>;
}
