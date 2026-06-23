"use server";

import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { appointmentsTable, remindersTable } from "@/db/schema";
import { protectedWithClinicActionClient } from "@/lib/next-safe-action";

import { getAvailableTimes } from "../get-available-times";
import { addAppointmentSchema } from "./schema";

dayjs.extend(utc);
dayjs.extend(timezone);

export const addAppointment = protectedWithClinicActionClient
  .schema(addAppointmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const availableTimes = await getAvailableTimes({
      doctorId: parsedInput.doctorId,
      date: dayjs(parsedInput.date).format("YYYY-MM-DD"),
    });
    if (!availableTimes?.data) {
      throw new Error("No available times");
    }
    const isTimeAvailable = availableTimes.data?.some(
      (time) => time.value === parsedInput.time && time.available,
    );
    if (!isTimeAvailable) {
      throw new Error("Time not available");
    }
    const appointmentDateTime = dayjs(parsedInput.date)
      .tz("America/Sao_Paulo")
      .set("hour", parseInt(parsedInput.time.split(":")[0]))
      .set("minute", parseInt(parsedInput.time.split(":")[1]))
      .set("second", 0)
      .utc()
      .toDate();

    const [appointment] = await db
      .insert(appointmentsTable)
      .values({
        ...parsedInput,
        clinicId: ctx.user.clinic.id,
        date: appointmentDateTime,
      })
      .returning();

    // agenda lembrete automático 24h antes da consulta
    await db
      .insert(remindersTable)
      .values({
        clinicId: ctx.user.clinic.id,
        appointmentId: appointment.id,
        channel: "whatsapp",
        scheduledFor: dayjs(appointmentDateTime).subtract(24, "hour").toDate(),
      })
      .onConflictDoNothing();

    revalidatePath("/appointments");
    revalidatePath("/dashboard");
    revalidatePath("/lembretes");
  });
