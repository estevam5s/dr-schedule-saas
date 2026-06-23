import { and, eq, lte } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { remindersTable } from "@/db/schema";

export const dynamic = "force-dynamic";

/**
 * Processa lembretes vencidos (scheduled_for <= agora, status pending).
 * Protegido por CRON_SECRET (Vercel Cron envia Authorization: Bearer $CRON_SECRET).
 * Envio real: se WHATSAPP_WEBHOOK_URL/EMAIL_WEBHOOK_URL estiver configurado, faz POST;
 * caso contrário marca como enviado (simulado) — provider plugável.
 */
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const due = await db
    .select()
    .from(remindersTable)
    .where(and(eq(remindersTable.status, "pending"), lte(remindersTable.scheduledFor, new Date())))
    .limit(100);

  const webhook = process.env.WHATSAPP_WEBHOOK_URL || process.env.EMAIL_WEBHOOK_URL;
  let sent = 0;
  let failed = 0;

  for (const r of due) {
    try {
      if (webhook) {
        const res = await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reminderId: r.id, appointmentId: r.appointmentId, channel: r.channel }),
        });
        if (!res.ok) throw new Error(`provider ${res.status}`);
      }
      await db
        .update(remindersTable)
        .set({
          status: "sent",
          sentAt: new Date(),
          error: webhook ? null : "simulado (provider não configurado)",
        })
        .where(eq(remindersTable.id, r.id));
      sent++;
    } catch (e) {
      await db
        .update(remindersTable)
        .set({ status: "failed", error: String(e).slice(0, 200) })
        .where(eq(remindersTable.id, r.id));
      failed++;
    }
  }

  return NextResponse.json({ processed: due.length, sent, failed });
}

export const GET = handle;
export const POST = handle;
