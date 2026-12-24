import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminDashboard } from "@/components/admin-dashboard";
export default async function AdminPage(){if(!(await getAdmin()))redirect("/admin/login");const [categories,products]=await Promise.all([db.category.findMany({orderBy:{name:"asc"}}),db.product.findMany({orderBy:{name:"asc"}})]);return <AdminDashboard categories={categories} products={products}/>}
