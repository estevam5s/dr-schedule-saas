import { eq } from "drizzle-orm";
import { Stethoscope } from "lucide-react";
import { notFound } from "next/navigation";

import { db } from "@/db";
import { clinicsTable, doctorsTable } from "@/db/schema";

import { BookingForm } from "./_components/booking-form";

export const dynamic = "force-dynamic";

export default async function PublicBookingPage({
  params,
}: {
  params: Promise<{ clinicId: string }>;
}) {
  const { clinicId } = await params;

  const clinic = await db.query.clinicsTable.findFirst({
    where: eq(clinicsTable.id, clinicId),
  });
  if (!clinic) notFound();

  const doctors = await db
    .select()
    .from(doctorsTable)
    .where(eq(doctorsTable.clinicId, clinicId));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="bg-primary mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl text-white">
            <Stethoscope className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">{clinic.name}</h1>
          <p className="text-muted-foreground mt-1">
            Agende sua consulta online — rápido e sem cadastro.
          </p>
        </div>
        <BookingForm
          clinicId={clinicId}
          doctors={doctors.map((d) => ({
            id: d.id,
            name: d.name,
            specialty: d.specialty,
            priceInCents: d.appointmentPriceInCents,
          }))}
        />
        <p className="text-muted-foreground mt-6 text-center text-xs">
          Powered by Dr. Schedule
        </p>
      </div>
    </div>
  );
}
