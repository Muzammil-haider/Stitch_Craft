import { db } from "@/lib/db";
import { FavoritesView } from "@/components/favorites-view";
export default async function FavoritesPage(){const products=await db.product.findMany({where:{published:true},include:{category:true}}).catch(()=>[]);return <><section className="page-hero"><div className="container"><span className="eyebrow">A little list of good ideas</span><h1>Keep close<br/>what you like.</h1><p>Save the product directions you want to come back to.</p></div></section><section className="section container"><FavoritesView products={products}/></section></>}
