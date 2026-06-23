"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { medicalRecordsTable, patientsTable } from "@/db/schema";
import { protectedWithClinicActionClient } from "@/lib/next-safe-action";

const schema = z.object({
  id: z.string().uuid().optional(),
  patientId: z.string().uuid(),
  doctorId: z.string().uuid().optional().nullable(),
  content: z.string().trim().min(1, { message: "A evolução é obrigatória" }),
  diagnosis: z.string().trim().optional(),
  prescription: z.string().trim().optional(),
});

export const upsertMedicalRecord = protectedWithClinicActionClient
  .schema(schema)
  .action(async ({ parsedInput, ctx }) => {
    const clinicId = ctx.user.clinic.id;

    // garante que o paciente pertence à clínica
    const patient = await db.query.patientsTable.findFirst({
      where: and(
        eq(patientsTable.id, parsedInput.patientId),
        eq(patientsTable.clinicId, clinicId),
      ),
    });
    if (!patient) throw new Error("Paciente não encontrado");

    if (parsedInput.id) {
      await db
        .update(medicalRecordsTable)
        .set({
          content: parsedInput.content,
          diagnosis: parsedInput.diagnosis,
          prescription: parsedInput.prescription,
          doctorId: parsedInput.doctorId ?? null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(medicalRecordsTable.id, parsedInput.id),
            eq(medicalRecordsTable.clinicId, clinicId),
          ),
        );
    } else {
      await db.insert(medicalRecordsTable).values({
        clinicId,
        patientId: parsedInput.patientId,
        doctorId: parsedInput.doctorId ?? null,
        content: parsedInput.content,
        diagnosis: parsedInput.diagnosis,
        prescription: parsedInput.prescription,
      });
    }

    revalidatePath(`/prontuario/${parsedInput.patientId}`);
  });

export const deleteMedicalRecord = protectedWithClinicActionClient
  .schema(z.object({ id: z.string().uuid(), patientId: z.string().uuid() }))
  .action(async ({ parsedInput, ctx }) => {
    await db
      .delete(medicalRecordsTable)
      .where(
        and(
          eq(medicalRecordsTable.id, parsedInput.id),
          eq(medicalRecordsTable.clinicId, ctx.user.clinic.id),
        ),
      );
    revalidatePath(`/prontuario/${parsedInput.patientId}`);
  });
