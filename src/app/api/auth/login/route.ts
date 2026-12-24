import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
const failures=new Map<string,{since:number;count:number}>();
export async function POST(request: NextRequest) {
  const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"local";const now=Date.now();const prior=failures.get(ip);if(prior&&now-prior.since<15*60*1000&&prior.count>=8)return Response.json({error:"Too many sign-in attempts. Try again later."},{status:429});
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid email and password." }, { status: 400 });
  const user = await db.adminUser.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) { failures.set(ip,{since:prior&&now-prior.since<15*60*1000?prior.since:now,count:(prior&&now-prior.since<15*60*1000?prior.count:0)+1});return Response.json({ error: "Email or password was not recognized." }, { status: 401 }); }
  failures.delete(ip);
  await createSession(user.id);
  return Response.json({ ok: true });
}
