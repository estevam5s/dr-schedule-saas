import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/plans";

export const metadata = { title: "Feedbacks — Admin" };
export const dynamic = "force-dynamic";

type Feedback = {
  id: number;
  name: string | null;
  email: string | null;
  type: string;
  message: string;
  page: string | null;
  status: string;
  created_at: string;
};

const TYPE_STYLE: Record<string, string> = {
  sugestao: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  elogio: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  critica: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  bug: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  outro: "bg-gray-100 text-gray-700 dark:bg-gray-500/15 dark:text-gray-300",
};
const TYPE_LABEL: Record<string, string> = {
  sugestao: "Sugestão", elogio: "Elogio", critica: "Crítica", bug: "Problema", outro: "Outro",
};

export default async function AdminFeedbackPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/authentication");
  if (!isAdminEmail(session.user.email)) redirect("/dashboard");

  const supa = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE ?? process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { data } = await supa
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  const items = (data ?? []) as Feedback[];

  const counts = items.reduce<Record<string, number>>((acc, f) => {
    acc[f.type] = (acc[f.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Feedbacks dos usuários</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {items.length} mensagem(ns) recebida(s) pela landing page.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {(["sugestao", "elogio", "critica", "bug"] as const).map((t) => (
          <span key={t} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${TYPE_STYLE[t]}`}>
            {TYPE_LABEL[t]} · {counts[t] ?? 0}
          </span>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center text-gray-500 dark:border-gray-700">
          Nenhum feedback recebido ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((f) => (
            <div key={f.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TYPE_STYLE[f.type] ?? TYPE_STYLE.outro}`}>
                  {TYPE_LABEL[f.type] ?? f.type}
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{f.name || "Anônimo"}</span>
                {f.email && <span className="text-xs text-gray-400">· {f.email}</span>}
                <span className="ml-auto text-xs text-gray-400">
                  {new Date(f.created_at).toLocaleString("pt-BR")}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{f.message}</p>
              {f.page && <p className="mt-2 text-[11px] text-gray-400">Origem: {f.page}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
