import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin-login-form";
export default async function AdminLoginPage(){if(await getAdmin())redirect("/admin");return <div className="login-wrap"><section className="login-card"><span className="eyebrow">StitchCraft / private access</span><h1>Welcome back.</h1><p>Sign in to manage project requests, products and your public details.</p><AdminLoginForm/></section></div>}
