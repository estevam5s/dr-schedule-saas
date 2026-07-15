import { headers } from "next/headers";

import { DemoUserHandler } from "@/components/demo-user-handler";
import { TfaGuard } from "@/components/TfaGuard";
import { TrialExpiredBanner } from "@/components/trial-expired-banner";
import { TrialNotification } from "@/components/trial-notification";
import { auth } from "@/lib/auth";

import { AppSidebar } from "./_components/app-sidebar";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex min-h-svh w-full bg-background">
      <TfaGuard email={session?.user?.email} />
      <DemoUserHandler />
      <AppSidebar />
      <main className="min-w-0 flex-1">
        {session?.user && (
          <>
            <TrialExpiredBanner
              isDemoUser={session.user.isDemoUser}
              demoTrialEndsAt={session.user.demoTrialEndsAt || null}
              plan={session.user.plan || null}
            />
            <TrialNotification
              isDemoUser={session.user.isDemoUser}
              demoTrialEndsAt={session.user.demoTrialEndsAt || null}
              plan={session.user.plan || null}
            />
          </>
        )}
        {children}
      </main>
    </div>
  );
}
