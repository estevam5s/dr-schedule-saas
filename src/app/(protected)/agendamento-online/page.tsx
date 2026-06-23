import { headers } from "next/headers";

import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import WithAuthentication from "@/hocs/with-authentication";
import { auth } from "@/lib/auth";
import { getUserPlan } from "@/lib/plans";

import { ShareLink } from "./_components/share-link";

const AgendamentoOnlinePage = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  const clinicId = session!.user.clinic!.id;
  const { plan } = await getUserPlan(session!.user.id, session!.user.email);
  const enabled = !!plan?.limits?.online_booking;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const link = `${appUrl}/agendar/${clinicId}`;

  return (
    <WithAuthentication mustHaveClinic mustHavePlan>
      <PageContainer>
        <PageHeader>
          <PageHeaderContent>
            <PageTitle>Agendamento online</PageTitle>
            <PageDescription>
              Compartilhe um link para seus pacientes marcarem consultas sozinhos.
            </PageDescription>
          </PageHeaderContent>
        </PageHeader>
        <PageContent>
          <ShareLink link={link} enabled={enabled} />
        </PageContent>
      </PageContainer>
    </WithAuthentication>
  );
};

export default AgendamentoOnlinePage;
