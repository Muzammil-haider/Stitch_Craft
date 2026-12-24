"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
type Product={name:string;slug:string;shortDescription:string;image:string;category:{name:string}};
export function QuickView({product}:{product:Product}){const [open,setOpen]=useState(false);return <><button className="quick-view-trigger" onClick={()=>setOpen(true)}>Quick view</button>{open&&<div className="dialog-backdrop quick-view-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><section className="quick-view-panel" role="dialog" aria-modal="true" aria-labelledby={`quick-${product.slug}`}><button className="dialog-close" aria-label="Close quick view" onClick={()=>setOpen(false)}><X size={19}/></button><div className="quick-view-image"><Image src={product.image} alt={product.name} fill sizes="(max-width: 760px) 90vw, 45vw"/></div><div className="quick-view-copy"><span className="eyebrow">{product.category.name} / made to order</span><h2 id={`quick-${product.slug}`}>{product.name}</h2><p>{product.shortDescription}</p><Link className="text-cta" href={`/products/${product.slug}`} onClick={()=>setOpen(false)}>Full product details ↗</Link><div style={{marginTop:20}}><QuoteDialog product={product.name}/></div></div></section></div>}</>}
