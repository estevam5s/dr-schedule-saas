"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { loadTurnstile, ensureHuman, TURNSTILE_SITE_KEY } from "@/lib/turnstile-client";
import {
  ArrowLeft,
  Stethoscope,
  Calendar,
  HeartPulse,
  FileText,
  Pill,
  Activity,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  AnimatedAuthLayout,
  AnimatedAuthForm,
  type AuthField,
  type OrbitIcon,
} from "@/components/ui/animated-auth";

const ACCENT = "#2563eb";

const ORBIT: OrbitIcon[] = [
  { icon: Stethoscope, radius: 90, size: 42, duration: 22, delay: 0 },
  { icon: Calendar, radius: 90, size: 34, duration: 22, delay: 11 },
  { icon: HeartPulse, radius: 160, size: 46, duration: 26, delay: 0 },
  { icon: FileText, radius: 160, size: 34, duration: 26, delay: 13, reverse: true },
  { icon: Pill, radius: 230, size: 40, duration: 30, delay: 6, reverse: true },
  { icon: Activity, radius: 230, size: 46, duration: 30, delay: 20 },
];

export default function AnimatedAuthClient({ defaultTab }: { defaultTab: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const isDemo = params.get("demo") === "true";
  const [mode, setMode] = useState<"login" | "register">(defaultTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isSignup = mode === "register";

  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  useEffect(() => { loadTurnstile(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || password.length < 8 || (isSignup && !name)) {
      setError("Preencha os campos (senha com no mínimo 8 caracteres).");
      return;
    }
    // anti-bot (Turnstile) — valida no servidor antes de autenticar
    const human = await ensureHuman();
    if (!human.ok) { setError(human.reason ?? "Verificação anti-robô falhou."); return; }
    setLoading(true);
    if (isSignup && isDemo) localStorage.setItem("isDemoUser", "true");

    let lastStatus = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = isSignup
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });
      if (!error) {
        if (isSignup) { router.push("/dashboard"); return; }
        const isAdmin = adminEmails.includes(email.trim().toLowerCase());
        router.push(isAdmin ? "/admin" : "/dashboard");
        return;
      }
      if (error.code === "USER_ALREADY_EXISTS") { setLoading(false); setError("E-mail já cadastrado."); return; }
      lastStatus = error.status ?? 0;
      if (lastStatus && lastStatus < 500 && lastStatus !== 0) break;
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
    setLoading(false);
    setError(
      lastStatus >= 500
        ? "Instabilidade momentânea. Tente novamente em instantes."
        : isSignup ? "Erro ao criar conta." : "E-mail ou senha inválidos.",
    );
  }

  async function handleGoogle() {
    setError("");
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
        scopes: ["email", "profile"],
      });
      if (error) toast.error("Não foi possível iniciar o login com Google agora. Use e-mail e senha.");
    } catch {
      toast.error("Falha ao conectar com o Google. Verifique sua conexão.");
    }
  }

  const fields: AuthField[] = [
    ...(isSignup
      ? [{
          label: "Nome", type: "text" as const, value: name,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value),
          placeholder: "Digite seu nome", required: true,
        }]
      : []),
    {
      label: "E-mail", type: "email", value: email,
      onChange: (e) => setEmail(e.target.value),
      placeholder: "Digite seu e-mail", autoComplete: "email", required: true,
    },
    {
      label: "Senha", type: "password", value: password,
      onChange: (e) => setPassword(e.target.value),
      placeholder: "Digite sua senha", autoComplete: isSignup ? "new-password" : "current-password", required: true,
    },
  ];

  const tabs = (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1">
      {(["login", "register"] as const).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => { setMode(m); setError(""); }}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === m ? "bg-white/10 text-white shadow-sm" : "text-white/50 hover:text-white/80"
          }`}
        >
          {m === "login" ? "Entrar" : "Criar conta"}
        </button>
      ))}
    </div>
  );

  return (
    <AnimatedAuthLayout accent={ACCENT} panelText="A sua clínica, organizada." orbitIcons={ORBIT}>
      <AnimatedAuthForm
        accent={ACCENT}
        title={isSignup ? "Criar conta" : "Bem-vindo"}
        subtitle={
          isSignup
            ? "Crie sua conta — 7 dias de teste grátis, sem cartão."
            : "Entre para gerenciar a sua clínica."
        }
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
        onGoogle={handleGoogle}
        submitLabel={isSignup ? (isDemo ? "Começar teste grátis" : "Criar conta") : "Entrar"}
        beforeForm={tabs}
        fields={fields}
        afterFields={
          TURNSTILE_SITE_KEY ? (
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-language="pt-br" data-size="flexible" />
          ) : undefined
        }
        footer={
          <p>
            <Link href="/" className="inline-flex items-center gap-1.5 text-white/40 hover:text-white/70">
              <ArrowLeft className="h-4 w-4" /> Voltar ao site
            </Link>
          </p>
        }
      />
    </AnimatedAuthLayout>
  );
}
