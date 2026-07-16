import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/plans";
import { getBrandSettings } from "@/lib/brand-settings";
import { BrandSettingsForm } from "@/components/brand-settings-form";

export const metadata = { title: "Marca e identidade — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminMarcaPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/authentication");
  if (!isAdminEmail(session.user.email)) redirect("/dashboard");

  const settings = await getBrandSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Marca e identidade visual</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Personalize o tamanho das logos (site, login, dashboard, admin, produtos Stripe e favicon) e edite as
        informações institucionais exibidas no site.
      </p>
      <div className="mt-8">
        <BrandSettingsForm settings={settings} />
      </div>
    </div>
  );
}
