import { NextRequest } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";

export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(2).max(120), email: z.string().trim().email().max(254), company: z.string().max(150).optional(), phone: z.string().max(80).optional(), productName: z.string().trim().min(2).max(180), quantity: z.string().max(80).optional(), size: z.string().max(120).optional(), colors: z.string().max(160).optional(), timeline: z.string().max(120).optional(), details: z.string().trim().min(10).max(5000) });
const attempts = new Map<string, { count: number; since: number }>();
export async function POST(request: NextRequest) {
  const contentLength=Number(request.headers.get("content-length")||0);
  if(contentLength>11*1024*1024)return Response.json({error:"The request is too large. Artwork must be under 10 MB."},{status:413});
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now(); const old = attempts.get(ip);
  if (old && now - old.since < 60 * 60 * 1000 && old.count >= 5) return Response.json({ error: "Please wait before sending another request." }, { status: 429 });
  const form = await request.formData();
  if (String(form.get("website") || "").trim()) return Response.json({ ok: true });
  const parsed = schema.safeParse(Object.fromEntries(["name", "email", "company", "phone", "productName", "quantity", "size", "colors", "timeline", "details"].map((key) => [key, form.get(key) || undefined])));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message || "Please check the fields and try again." }, { status: 400 });
  let attachmentPath: string | undefined;
  const file = form.get("artwork");
  if (file instanceof File && file.size) {
    const ext = path.extname(file.name).toLowerCase();
    if (file.size > 10 * 1024 * 1024 || ![".pdf", ".png", ".jpg", ".jpeg", ".webp", ".ai", ".eps"].includes(ext)) return Response.json({ error: "Use a supported file type under 10 MB." }, { status: 400 });
    const directory = path.join(process.cwd(), "storage", "artwork");
    await mkdir(directory, { recursive: true });
    const bytes=Buffer.from(await file.arrayBuffer());
    const valid=ext===".png"?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):ext===".jpg"||ext===".jpeg"?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:ext===".webp"?bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP":ext===".pdf"?bytes.toString("ascii",0,5)==="%PDF-":bytes.toString("ascii",0,10).startsWith("%!PS-Adobe");
    if(!valid)return Response.json({error:"The artwork file does not match its file type."},{status:400});
    const name = `${randomUUID()}${ext}`;
    await writeFile(path.join(directory, name), bytes, { flag: "wx" });
    attachmentPath = path.join(directory, name);
  }
  const {size,colors,timeline,...leadFields}=parsed.data;
  const details=[leadFields.details,size?`Size or shape: ${size}`:"",colors?`Colors: ${colors}`:"",timeline?`Timing: ${timeline}`:""].filter(Boolean).join("\n\n");
  const lead = await db.lead.create({ data: { ...leadFields, details, attachmentPath } });
  attempts.set(ip, { count: (old && now - old.since < 60 * 60 * 1000 ? old.count : 0) + 1, since: old?.since && now - old.since < 60 * 60 * 1000 ? old.since : now });
  if (process.env.SMTP_HOST && process.env.SMTP_FROM && process.env.QUOTE_TO_EMAIL) {
    try {
      const nodemailer = await import("nodemailer");
      const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined });
      await transport.sendMail({ from: process.env.SMTP_FROM, to: process.env.QUOTE_TO_EMAIL, replyTo: lead.email, subject: `New project request: ${lead.productName}`, text: `${lead.name} (${lead.email})\n${lead.company || ""}\n${lead.productName} · ${lead.quantity || "quantity not specified"}\n\n${lead.details}` });
    } catch (error) { console.error("Quote email notification failed", error instanceof Error ? error.message : "unknown error"); }
  }
  return Response.json({ ok: true, id: lead.id });
}
