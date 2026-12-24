import { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
export const runtime = "nodejs";
export async function GET(_request: NextRequest, context: { params: Promise<{id:string}> }) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const { id } = await context.params;
  const lead = await db.lead.findUnique({ where: { id }, select: { attachmentPath: true } });
  if (!lead?.attachmentPath) return new Response("Not found", { status: 404 });
  try { const bytes = await readFile(lead.attachmentPath); return new Response(bytes, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": "attachment; filename=customer-artwork", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } }); }
  catch { return new Response("Not found", { status: 404 }); }
}
