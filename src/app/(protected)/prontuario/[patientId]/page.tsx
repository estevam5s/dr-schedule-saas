import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { doctorsTable, medicalRecordsTable, patientsTable } from "@/db/schema";
import WithAuthentication from "@/hocs/with-authentication";
import { auth } from "@/lib/auth";
import { getUserPlan } from "@/lib/plans";

import { MedicalRecordManager } from "./_components/record-manager";

const ProntuarioPage = async ({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) => {
  const { patientId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  const clinicId = session!.user.clinic!.id;

  const patient = await db.query.patientsTable.findFirst({
    where: and(eq(patientsTable.id, patientId), eq(patientsTable.clinicId, clinicId)),
  });
  if (!patient) notFound();

  const [records, doctors, { plan }] = await Promise.all([
    db
      .select()
      .from(medicalRecordsTable)
      .where(eq(medicalRecordsTable.patientId, patientId))
      .orderBy(desc(medicalRecordsTable.createdAt)),
    db.select().from(doctorsTable).where(eq(doctorsTable.clinicId, clinicId)),
    getUserPlan(session!.user.id, session!.user.email),
  ]);

  // EMR completo (prescrição/CID) só Pro+; básico (evolução) no Starter
  const emrLevel = plan?.limits?.emr ?? false;

  return (
    <WithAuthentication mustHaveClinic mustHavePlan>
      <PageContainer>
        <PageHeader>
          <PageHeaderContent>
            <PageTitle>Prontuário — {patient.name}</PageTitle>
            <PageDescription>
              Histórico clínico do paciente. {patient.email} · {patient.phoneNumber}
            </PageDescription>
          </PageHeaderContent>
        </PageHeader>
        <PageContent>
          <MedicalRecordManager
            patientId={patientId}
            records={records}
            doctors={doctors.map((d) => ({ id: d.id, name: d.name }))}
            emrLevel={emrLevel as false | "basic" | "full"}
          />
        </PageContent>
      </PageContainer>
    </WithAuthentication>
  );
};

export default ProntuarioPage;
