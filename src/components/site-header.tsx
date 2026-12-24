"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, X } from "lucide-react";
import { useFavoriteIds } from "@/lib/favorites-store";

type Category = { name: string; slug: string; image: string };
export function SiteHeader({ brandName, categories, announcement }: { brandName: string; categories: Category[]; announcement: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaClosing, setMegaClosing] = useState(false);
  const router = useRouter();
  const favoriteCount = useFavoriteIds().length;
  function navigateFromMegaMenu(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMegaClosing(true);
    window.setTimeout(() => router.push(href), 180);
  }
  return <>
    <div className="announce"><div className="container announce-inner"><span>{announcement}</span><Link href="/our-process">How we work <span>↗</span></Link></div></div>
    <header className="site-header"><div className="container header-inner">
      <Link className="brand" href="/" aria-label={`${brandName} home`}><span className="brand-mark"><i/><i/><i/><i/></span><span>{brandName}<small>MADE TO MEAN MORE</small></span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <div className={`nav-products${megaClosing ? " is-closing" : ""}`} onMouseLeave={() => setMegaClosing(false)}><Link href="/products">Products <span className="tiny-chevron">⌄</span></Link><div className="mega-menu"><div className="mega-intro"><span className="eyebrow">Our collection</span><h3>Good ideas,<br/>made tangible.</h3><Link href="/products" className="text-link" onClick={(event) => navigateFromMegaMenu(event, "/products")}>Explore all products ↗</Link></div><div className="mega-categories">{categories.map((c) => <Link key={c.slug} href={`/categories/${c.slug}`} onClick={(event) => navigateFromMegaMenu(event, `/categories/${c.slug}`)}><Image src={c.image} alt="" width={42} height={42}/><span className="mega-category-name">{c.name}</span><span>↗</span></Link>)}</div></div></div>
        <Link href="/industries">Industries</Link><Link href="/our-process">Our process</Link><Link href="/portfolio">Selected work</Link><Link href="/about">About</Link>
      </nav>
      <div className="header-actions"><Link className="icon-button" href="/products" aria-label="Search products"><Search size={18}/></Link><Link className="icon-button favorites-link" href="/favorites" aria-label={`Favorites, ${favoriteCount} items`}><Heart size={18}/><span>{favoriteCount}</span></Link><Link href="/contact" className="header-contact">Let’s talk <span>↗</span></Link><button className="mobile-menu-button" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button></div>
    </div></header>
    {mobileOpen && <div className="mobile-panel"><Link onClick={() => setMobileOpen(false)} href="/products">All products</Link>{categories.map((c) => <Link key={c.slug} onClick={() => setMobileOpen(false)} href={`/categories/${c.slug}`}>{c.name}</Link>)}<Link onClick={() => setMobileOpen(false)} href="/industries">Industries</Link><Link onClick={() => setMobileOpen(false)} href="/our-process">Our process</Link><Link onClick={() => setMobileOpen(false)} href="/about">About us</Link><Link onClick={() => setMobileOpen(false)} href="/contact">Contact</Link></div>}
  </>;
}
