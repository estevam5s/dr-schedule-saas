import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { computeAvailableTimes } from "@/data/available-times";
import { db } from "@/db";
import { doctorsTable } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { clinicId, doctorId, date } = await req.json().catch(() => ({}));
  if (!clinicId || !doctorId || !date) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }
  // valida que o médico pertence à clínica (evita enumerar médicos de outras clínicas)
  const doctor = await db.query.doctorsTable.findFirst({
    where: and(eq(doctorsTable.id, doctorId), eq(doctorsTable.clinicId, clinicId)),
  });
  if (!doctor) {
    return NextResponse.json({ error: "Médico não encontrado" }, { status: 404 });
  }
  const times = await computeAvailableTimes(doctorId, date);
  return NextResponse.json({ times });
}
