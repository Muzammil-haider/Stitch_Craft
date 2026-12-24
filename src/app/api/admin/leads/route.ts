import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
const updateSchema = z.object({ id: z.string().min(1), status: z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "QUOTED", "CLOSED"]), internalNotes: z.string().max(5000).optional() });
export async function GET() {
  if (!(await getAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(await db.lead.findMany({ orderBy: { createdAt: "desc" } }));
}
export async function PATCH(request: NextRequest) {
  if (!(await getAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid lead update." }, { status: 400 });
  const lead = await db.lead.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status, ...(parsed.data.internalNotes !== undefined ? { internalNotes: parsed.data.internalNotes } : {}) } });
  return Response.json(lead);
}
