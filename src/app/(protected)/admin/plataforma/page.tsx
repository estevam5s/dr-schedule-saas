import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/plans";
import AdminPortableClient from "@/components/admin/AdminPortableClient";

export const metadata = { title: "Plataforma · Admin", robots: { index: false } };

const AdminPlataformaPage = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/authentication");
  if (!isAdminEmail(session.user.email)) redirect("/dashboard");
  return <AdminPortableClient />;
};

export default AdminPlataformaPage;
