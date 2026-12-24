"use client";

import Link from "next/link";
import Image from "next/image";
import { useFavoriteIds, toggleFavoriteId } from "@/lib/favorites-store";
import { Heart, ArrowUpRight } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
import { QuickView } from "@/components/quick-view";

type Product = { id: string; name: string; slug: string; shortDescription: string; image: string; category: { name: string } };
export function ProductCard({ product }: { product: Product }) {
  const favorite = useFavoriteIds().includes(product.id);
  function toggleFavorite() { toggleFavoriteId(product.id); }
  return <article className="product-card" data-reveal>
    <div className="product-image"><Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}><Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 25vw"/></Link><button className={`favorite-toggle ${favorite ? "is-favorite" : ""}`} aria-label={favorite ? "Remove from favorites" : "Add to favorites"} onClick={toggleFavorite}><Heart size={17} fill={favorite ? "currentColor" : "none"}/></button><span className="product-index">SC / {product.slug.slice(0, 3).toUpperCase()}</span></div>
    <div className="product-card-info"><div className="product-kicker"><span>{product.category.name}</span><span>Made to order</span></div><Link href={`/products/${product.slug}`} className="product-title">{product.name}<ArrowUpRight size={18}/></Link><p>{product.shortDescription}</p><div className="product-card-actions"><QuickView product={product}/><QuoteDialog product={product.name}/></div></div>
  </article>;
}
