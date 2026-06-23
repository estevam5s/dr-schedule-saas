import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { computeAvailableTimes } from "@/data/available-times";
import { db } from "@/db";
import { appointmentsTable, doctorsTable, patientsTable, remindersTable } from "@/db/schema";

dayjs.extend(utc);
dayjs.extend(timezone);

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { clinicId, doctorId, date, time, name, email, phone, sex } = body;

  if (!clinicId || !doctorId || !date || !time || !name || !email || !phone) {
    return NextResponse.json({ error: "Preencha todos os campos." }, { status: 400 });
  }

  // valida médico na clínica
  const doctor = await db.query.doctorsTable.findFirst({
    where: and(eq(doctorsTable.id, doctorId), eq(doctorsTable.clinicId, clinicId)),
  });
  if (!doctor) return NextResponse.json({ error: "Médico não encontrado" }, { status: 404 });

  // valida horário disponível
  const times = await computeAvailableTimes(doctorId, date);
  if (!times.some((t) => t.value === time && t.available)) {
    return NextResponse.json({ error: "Horário indisponível. Escolha outro." }, { status: 409 });
  }

  // encontra ou cria paciente (por e-mail na clínica)
  let patient = await db.query.patientsTable.findFirst({
    where: and(eq(patientsTable.clinicId, clinicId), eq(patientsTable.email, email)),
  });
  if (!patient) {
    const [created] = await db
      .insert(patientsTable)
      .values({
        clinicId,
        name,
        email,
        phoneNumber: phone,
        sex: sex === "female" ? "female" : "male",
      })
      .returning();
    patient = created;
  }

  const appointmentDateTime = dayjs(date)
    .tz("America/Sao_Paulo")
    .set("hour", parseInt(time.split(":")[0]))
    .set("minute", parseInt(time.split(":")[1]))
    .set("second", 0)
    .utc()
    .toDate();

  const [appointment] = await db
    .insert(appointmentsTable)
    .values({
      clinicId,
      doctorId,
      patientId: patient.id,
      appointmentPriceInCents: doctor.appointmentPriceInCents,
      date: appointmentDateTime,
    })
    .returning();

  // agenda lembrete 24h antes
  await db
    .insert(remindersTable)
    .values({
      clinicId,
      appointmentId: appointment.id,
      channel: "whatsapp",
      scheduledFor: dayjs(appointmentDateTime).subtract(24, "hour").toDate(),
    })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true, appointmentId: appointment.id });
}
