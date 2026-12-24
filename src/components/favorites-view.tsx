"use client";
import Link from "next/link";
import { useFavoriteIds } from "@/lib/favorites-store";
import { ProductCard } from "@/components/product-card";
type Product = { id: string; name: string; slug: string; shortDescription: string; image: string; category: { name: string } };
export function FavoritesView({ products }: { products: Product[] }) { const ids=useFavoriteIds();const saved=products.filter(p=>ids.includes(p.id));return saved.length?<div className="product-grid">{saved.map(product=><ProductCard key={product.id} product={product}/>)}</div>:<div className="empty-state"><span className="eyebrow">Keep the good ones close</span><h2>Your list is waiting.</h2><p>Tap the heart on a product to save it here.</p><Link className="button button-dark" href="/products">Explore products</Link></div> }
