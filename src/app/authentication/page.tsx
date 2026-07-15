import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/lib/auth";

import AnimatedAuthClient from "./components/animated-auth-client";

const AuthenticationPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string; mode?: string }>;
}) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session?.user) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = await searchParams;
  const defaultTab = resolvedSearchParams.mode === "signup" ? "register" : "login";

  return (
    <Suspense fallback={null}>
      <AnimatedAuthClient defaultTab={defaultTab} />
    </Suspense>
  );
};

export default AuthenticationPage;
