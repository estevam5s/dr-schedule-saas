import { eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";

import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { remindersTable } from "@/db/schema";
import WithAuthentication from "@/hocs/with-authentication";
import { auth } from "@/lib/auth";

import { RemindersList } from "./_components/reminders-list";

const LembretesPage = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  const clinicId = session!.user.clinic!.id;

  const rows = await db.query.remindersTable.findMany({
    where: eq(remindersTable.clinicId, clinicId),
    orderBy: (r, { desc }) => [desc(r.scheduledFor)],
    limit: 100,
  });

  const apptIds = rows.map((r) => r.appointmentId);
  const appts = apptIds.length
    ? await db.query.appointmentsTable.findMany({
        where: (a) => inArray(a.id, apptIds),
        with: { patient: true, doctor: true },
      })
    : [];
  const apptMap = Object.fromEntries(appts.map((a) => [a.id, a]));

  const items = rows.map((r) => {
    const a = apptMap[r.appointmentId];
    return {
      id: r.id,
      status: r.status,
      channel: r.channel,
      scheduledFor: r.scheduledFor,
      sentAt: r.sentAt,
      patientName: a?.patient?.name ?? "—",
      doctorName: a?.doctor?.name ?? "—",
      appointmentDate: a?.date ?? null,
    };
  });

  return (
    <WithAuthentication mustHaveClinic mustHavePlan>
      <PageContainer>
        <PageHeader>
          <PageHeaderContent>
            <PageTitle>Lembretes</PageTitle>
            <PageDescription>
              Lembretes automáticos de consulta (enviados ~24h antes). Reduza faltas (no-show).
            </PageDescription>
          </PageHeaderContent>
        </PageHeader>
        <PageContent>
          <RemindersList items={items} />
        </PageContent>
      </PageContainer>
    </WithAuthentication>
  );
};

export default LembretesPage;
